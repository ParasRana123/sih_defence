"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/// <reference path="./types/shims.d.ts" />
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const apiError_1 = require("./utils/apiError");
const apiResponse_1 = require("./utils/apiResponse");
const app = (0, express_1.default)();
// Core middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Health check
app.get('/health', (_req, res) => {
    const response = apiResponse_1.apiResponse.ok({ uptime: process.uptime() }, 'Healthy');
    return res.status(response.statusCode).json(response);
});
// Global basic rate limiter (can be tuned)
const globalLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000,
    max: 300
});
app.use(globalLimiter);
// Routes
app.use('/api/auth', auth_routes_1.default);
// 404 handler (must be after all routes)
app.use((_req, _res, next) => {
    next(apiError_1.apiError.notFound('Route not found'));
});
// Centralized error handler
app.use((err, _req, res, _next) => {
    if (err instanceof apiError_1.apiError) {
        const response = new apiResponse_1.apiResponse(err.statusCode, err.message, undefined, err.details);
        return res.status(err.statusCode).json(response);
    }
    const fallback = apiError_1.apiError.internal('Something went wrong');
    const response = new apiResponse_1.apiResponse(fallback.statusCode, fallback.message);
    return res.status(fallback.statusCode).json(response);
});
exports.default = app;
//# sourceMappingURL=app.js.map