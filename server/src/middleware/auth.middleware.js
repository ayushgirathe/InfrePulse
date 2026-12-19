import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            throw new AppError("Authentication required", 401);
        }

        const parts = authHeader.trim().split(/\s+/);

        if (
            parts.length !== 2 ||
            parts[0].toLowerCase() !== "bearer"
        ) {
            throw new AppError("Invalid authorization header", 401);
        }

        const token = parts[1];

        let decoded;

        try {
            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET,
                { algorithms: ["HS256"] }
            );
        } catch {
            throw new AppError("Invalid or expired token", 401);
        }

        if (!mongoose.isValidObjectId(decoded.userId)) {
            throw new AppError("Invalid authentication token", 401);
        }

        const user = await User.findById(decoded.userId);

        if (!user) {
            throw new AppError("User no longer exists", 401);
        }

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};

export default protect;