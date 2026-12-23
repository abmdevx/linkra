// Fetches a user-supplied page without letting it reach private or internal addresses (SSRF).
import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";

const MAX_BYTES = 300_000;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 8000;

const blocked = new net.BlockList();
for (const [address, prefix] of [
    ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
    ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16],
    ["198.18.0.0", 15], ["224.0.0.0", 4], ["240.0.0.0", 4],
]) blocked.addSubnet(address, prefix, "ipv4");
blocked.addSubnet("2001::", 32, "ipv6"); // Teredo
blocked.addSubnet("2002::", 16, "ipv6"); // 6to4

const globalV6 = new net.BlockList();
globalV6.addSubnet("2000::", 3, "ipv6");

export function isPublicAddress(address) {
    const family = net.isIP(address);
    if (family === 4) return !blocked.check(address, "ipv4");
    if (family === 6) return globalV6.check(address, "ipv6") && !blocked.check(address, "ipv6");
    return false;
}

// Runs at connect time, so the checked address is the one actually used.
function safeLookup(hostname, options, callback) {
    dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
        if (error) return callback(error);
        if (!addresses.length || !addresses.every((a) => isPublicAddress(a.address))) {
            return callback(new Error("Address is not public"));
        }
        if (options.all) return callback(null, addresses);
        return callback(null, addresses[0].address, addresses[0].family);
    });
}

function requestOnce(url, signal) {
    return new Promise((resolve, reject) => {
        const host = url.hostname.replace(/^\[|\]$/g, "");
        if (!["http:", "https:"].includes(url.protocol) || url.port || url.username || url.password) {
            return reject(new Error("URL is not allowed"));
        }
        if (net.isIP(host) && !isPublicAddress(host)) return reject(new Error("Address is not public"));

        const client = url.protocol === "https:" ? https : http;
        const request = client.get(url, {
            lookup: safeLookup,
            signal,
            headers: { "User-Agent": "LinkraBot/1.0", Accept: "text/html", "Accept-Encoding": "identity" },
        }, (response) => {
            const { statusCode, headers } = response;
            if (statusCode >= 300 && statusCode < 400 && headers.location) {
                response.destroy();
                return resolve({ redirect: headers.location });
            }
            if (statusCode !== 200 || !headers["content-type"]?.includes("text/html")) {
                response.destroy();
                return reject(new Error("Page is not readable HTML"));
            }
            const chunks = [];
            let size = 0;
            const done = () => resolve({ html: Buffer.concat(chunks).toString("utf8") });
            response.on("data", (chunk) => {
                chunks.push(chunk);
                size += chunk.length;
                if (size >= MAX_BYTES) {
                    done();
                    response.destroy();
                }
            });
            response.on("end", done);
            response.on("error", reject);
        });
        request.on("error", reject);
    });
}

function toText(html) {
    const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "";
    const description = html.match(/<meta[^>]+(?:name|property)=["'](?:og:)?description["'][^>]*>/i)?.[0]
        ?.match(/content=(["'])(.*?)\1/i)?.[2] ?? "";
    const body = html
        .replace(/<(script|style|noscript|svg|head)\b[\s\S]*?<\/\1>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    return { title: title.trim(), description, body: body.slice(0, 4000) };
}

export async function fetchPage(address) {
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    let url = new URL(address);
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
        const result = await requestOnce(url, signal);
        if (!result.redirect) return toText(result.html);
        url = new URL(result.redirect, url);
    }
    throw new Error("Too many redirects");
}
