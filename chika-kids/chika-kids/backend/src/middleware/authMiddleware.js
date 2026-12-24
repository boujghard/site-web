
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

const authMiddleware = async (req, res, next) => {
    try {
        // التحقق من وجود المفتاح السري
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is missing in .env");
            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error."
            });
        }

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided."
            });
        }

        const token = authHeader.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Token is missing."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const admin = typeof Admin.findById === "function"
            ? await Admin.findById(decoded.id)
            : await Admin.findByUsername(decoded.username);

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Admin account not found."
            });
        }

        if (
            typeof decoded.tokenVersion === "number" &&
            typeof admin.token_version === "number" &&
            decoded.tokenVersion !== admin.token_version
        ) {
            return res.status(401).json({
                success: false,
                message: "Session invalidated. Please login again."
            });
        }

        req.admin = {
            id: admin.id,
            username: admin.username,
            role: admin.role || "admin",
            tokenVersion: admin.token_version
        };

        next();

    } catch (error) {

        console.error("JWT Authentication Error:", error.name, error.message);

        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token expired. Please login again."
            });
        }

        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token."
            });
        }

        return res.status(401).json({
            success: false,
            message: "Authentication failed."
        });
    }
};

module.exports = authMiddleware;