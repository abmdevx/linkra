import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { createShortLink, enrichLink, getMyLinks, setLinkAlias } from "../api/links";
import { getApiUrl } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { LinkraContext } from "./linkra-context";

export function LinkraProvider({ children }) {
  const { token } = useAuth();
  const [links, setLinks] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState([]);
  const apiUrl = getApiUrl();

  const replaceLink = useCallback((updated) => {
    setLinks((current) => current.map((link) => (link._id === updated._id ? updated : link)));
    setResult((current) => (current?._id === updated._id ? updated : current));
  }, []);

  const enrich = useCallback(async (link) => {
    setPending((current) => [...current, link._id]);
    try {
      const { data } = await enrichLink(link._id, token);
      replaceLink(data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Couldn't get AI details.");
    } finally {
      setPending((current) => current.filter((id) => id !== link._id));
    }
  }, [token, replaceLink]);

  const saveAlias = useCallback(async (link, alias) => {
    try {
      const { data } = await setLinkAlias(link._id, alias, token);
      replaceLink(data.data);
      toast.success("Link name saved.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Couldn't save that name.");
    }
  }, [token, replaceLink]);

  const loadLinks = useCallback(async () => {
    if (!token) return;
    try {
      const { data } = await getMyLinks(token);
      setLinks(data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load your links.");
    }
  }, [token]);

  const shorten = useCallback(async (url) => {
    if (!url.trim()) {
      toast.error("Paste a URL to create your short link.");
      return false;
    }
    setLoading(true);
    try {
      const { data } = await createShortLink(url.trim(), token);
      setResult(data.data);
      if (token) {
        setLinks((current) => [data.data, ...current]);
        enrich(data.data); // runs in the background so shortening stays fast
      }
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "We couldn't shorten that URL.");
      return false;
    } finally {
      setLoading(false);
    }
  }, [token, enrich]);

  const copyLink = useCallback(async (shortUrl) => {
    try {
      await navigator.clipboard.writeText(`${apiUrl}/u/${shortUrl}`);
      toast.success("Copied to clipboard.");
    } catch {
      toast.error("Copy failed. Please copy the link manually.");
    }
  }, [apiUrl]);

  const value = useMemo(() => ({
    apiUrl,
    token,
    links,
    result,
    loading,
    setResult,
    loadLinks,
    shorten,
    copyLink,
    pending,
    enrich,
    saveAlias,
  }), [apiUrl, token, links, result, loading, loadLinks, shorten, copyLink, pending, enrich, saveAlias]);

  return <LinkraContext.Provider value={value}>{children}</LinkraContext.Provider>;
}
