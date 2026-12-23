import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

function createToken(user) {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is not configured");
    return jwt.sign({ id: user._id.toString(), username: user.username }, secret, { expiresIn: "7d" });
}

export const register = asyncHandler(async (req, res) => {
    const username = req.body.username?.trim().toLowerCase();
    const password = req.body.password;

    if (!username || !password) {
        throw new ApiError(400, "Username and password are required.");
    }
    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
        throw new ApiError(400, "Username must be 3-30 characters using letters, numbers, or underscores.");
    }
    if (password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters.");
    }
    try {
        if (await User.exists({ username })) {
            throw new ApiError(409, "That username is already taken.");
        }

        const user = await User.create({ username, password });
        const data = {
            user: { id: user._id, username: user.username },
            token: createToken(user),
        };
        return res.status(201).json(new ApiResponse(201, data));
    } catch (error) {
        if (error instanceof ApiError) throw error;
        console.error("Register error:", error);
        throw new ApiError(500, "Unable to create your account.");
    }
});

export const login = asyncHandler(async (req, res) => {
    const username = req.body.username?.trim().toLowerCase();
    const password = req.body.password;

    try {
        const user = await User.findOne({ username });
        if (!user || !password || !(await user.comparePassword(password))) {
            throw new ApiError(401, "Invalid username or password.");
        }

        const data = {
            user: { id: user._id, username: user.username },
            token: createToken(user),
        };
        return res.json(new ApiResponse(200, data));
    } catch (error) {
        if (error instanceof ApiError) throw error;
        console.error("Login error:", error);
        throw new ApiError(500, "Unable to sign you in.");
    }
});

export function logout(req, res) {
    return res.json(new ApiResponse(200, undefined, "Signed out successfully."));
}

export function me(req, res) {
    const data = { user: { id: req.user._id, username: req.user.username } };
    return res.json(new ApiResponse(200, data));
}