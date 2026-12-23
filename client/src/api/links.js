import axios from "axios";
import { authConfig } from "./client";

export const createShortLink = (url, token) => axios.post(
  "/api/v1/short/receive-url",
  { url },
  authConfig(token),
);

export const getMyLinks = (token) => axios.get("/api/v1/short/my-links", authConfig(token));

export const enrichLink = (id, token) => axios.post(`/api/v1/short/${id}/enrich`, {}, authConfig(token));

export const setLinkAlias = (id, alias, token) => axios.patch(
  `/api/v1/short/${id}/alias`,
  { alias },
  authConfig(token),
);
