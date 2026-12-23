import Url from "../models/url.model.js";
import { nanoid } from "nanoid";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const receiveUrl = asyncHandler(async (req, res) => {
    const { url } = req.body;
    const id = nanoid(5);

    if (!url) {
        throw new ApiError(400, "Please enter an url to continue");
    }

    const modifiedUrl = url.trim();

    if (modifiedUrl.includes(" ")) {
        throw new ApiError(400, "URL cannot contain spaces");
    }

    if (!["http:", "https:"].includes(URL.parse(modifiedUrl)?.protocol)) {
        throw new ApiError(400, "Invalid URL format");
    }

    const shortedURL = await Url.create({
        originalUrl: modifiedUrl,
        shortUrl: id,
        user: req.user?._id || null,
    });

    return res.status(200).json(
        new ApiResponse(200, shortedURL, "URL received successfully")
    );
});

export const getMyUrls = asyncHandler(async (req, res) => {
    const urls = await Url.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    return res.json(new ApiResponse(200, urls));
});

export const getUrl = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const findUrl = (await Url.findOne({ shortUrl: id })) ?? (await Url.findOne({ alias: id.toLowerCase() }));

    if (!findUrl) {
        throw new ApiError(400, "url not founded or not existed!");
    }

    return res.redirect(findUrl.originalUrl);
});