import { isValidObjectId } from "mongoose";
import Url from "../models/url.model.js";
import { fetchPage } from "../services/pageFetcher.js";
import { describeLink, isAiConfigured } from "../services/ai.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const DAILY_LIMIT = 30;
const RETRY_AFTER_MS = 60_000;
const DAY_MS = 24 * 60 * 60 * 1000;

const findOwned = (req) => (isValidObjectId(req.params.id)
    ? Url.findOne({ _id: req.params.id, user: req.user._id })
    : null);

export const enrichLink = asyncHandler(async (req, res) => {
    try {
        const link = await findOwned(req);
        if (!link) throw new ApiError(404, "Link not found.");
        if (link.title) return res.json(new ApiResponse(200, link));
        if (!isAiConfigured()) throw new ApiError(503, "AI is not set up on this server yet.");

        const used = await Url.countDocuments({
            user: req.user._id,
            aiAttemptedAt: { $gte: new Date(Date.now() - DAY_MS) },
        });
        if (used >= DAILY_LIMIT) {
            throw new ApiError(429, "Daily AI limit reached. Try again tomorrow.");
        }

        // Claim the link first so repeated clicks can't start parallel AI calls.
        const claimed = await Url.findOneAndUpdate(
            {
                _id: link._id,
                $or: [{ aiAttemptedAt: null }, { aiAttemptedAt: { $lt: new Date(Date.now() - RETRY_AFTER_MS) } }],
            },
            { aiAttemptedAt: new Date() },
            { returnDocument: "after" },
        );
        if (!claimed) throw new ApiError(429, "Please wait a minute before trying this link again.");

        // Query strings and fragments can hold private tokens, so the AI never sees them.
        const { origin, pathname } = new URL(claimed.originalUrl);
        const page = await fetchPage(claimed.originalUrl).catch(() => null);
        claimed.set(await describeLink(origin + pathname, page));
        await claimed.save();
        return res.json(new ApiResponse(200, claimed));
    } catch (error) {
        if (error instanceof ApiError) throw error;
        console.error("AI enrich error:", error.message);
        throw new ApiError(502, "Couldn't get AI details. Your short link still works.");
    }
});

export const setAlias = asyncHandler(async (req, res) => {
    try {
        const alias = typeof req.body?.alias === "string" ? req.body.alias.trim().toLowerCase() : "";
        // At least 6 characters, so an alias never collides with a 5-character generated ID.
        if (alias.length < 6 || alias.length > 40 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(alias)) {
            throw new ApiError(400, "Use 6-40 letters, numbers, or single hyphens.");
        }
        const link = await findOwned(req);
        if (!link) throw new ApiError(404, "Link not found.");
        // Changing an alias would break copies already shared.
        if (link.alias) throw new ApiError(409, "This link already has a readable name.");

        link.alias = alias;
        await link.save();
        return res.json(new ApiResponse(200, link));
    } catch (error) {
        if (error instanceof ApiError) throw error;
        if (error.code === 11000) throw new ApiError(409, "That name is taken. Try another.");
        console.error("Set alias error:", error.message);
        throw new ApiError(500, "Couldn't save that name.");
    }
});
