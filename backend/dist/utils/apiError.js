"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiError = void 0;
class apiError extends Error {
    constructor(statusCode, message, details, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        this.details = details;
        Object.setPrototypeOf(this, apiError.prototype);
        this.name = 'apiError';
        Error.captureStackTrace?.(this, this.constructor);
    }
    static badRequest(message = 'Bad Request', details) {
        return new apiError(400, message, details);
    }
    static unauthorized(message = 'Unauthorized', details) {
        return new apiError(401, message, details);
    }
    static forbidden(message = 'Forbidden', details) {
        return new apiError(403, message, details);
    }
    static notFound(message = 'Not Found', details) {
        return new apiError(404, message, details);
    }
    static conflict(message = 'Conflict', details) {
        return new apiError(409, message, details);
    }
    static tooManyRequests(message = 'Too Many Requests', details) {
        return new apiError(429, message, details);
    }
    static internal(message = 'Internal Server Error', details) {
        return new apiError(500, message, details, false);
    }
}
exports.apiError = apiError;
//# sourceMappingURL=apiError.js.map