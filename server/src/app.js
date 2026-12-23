import express from "express";
import { getUrl } from "./controllers/url.controller.js";
import cors from "cors";
import ApiError from "./utils/apiError.js";
import ApiResponse from "./utils/apiResponse.js";

const app = express();

app.use(express.json());
app.use(cors({ origin: process.env.FRONT_END_ORIGIN?.replace(/\/+$/, "") || true }));

// importing routes here

import urlRouter from "./routes/url.route.js";
import userRouter from "./routes/user.route.js";

app.use("/api/v1/short", urlRouter);
app.use("/api/v1/auth", userRouter);

app.get("/u/:id", getUrl); // currently using this route for short link

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);

    const statusCode = error instanceof ApiError ? error.statusCode : 500;
    if (statusCode >= 500) console.error("API error:", error);

    const message = error instanceof ApiError ? error.message : "Internal Server Error";
    return res.status(statusCode).json(new ApiResponse(statusCode, undefined, message));
});

export default app;