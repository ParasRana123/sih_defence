"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_controller_js_1 = require("../controllers/auth.controller.js");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const asyncHandler_js_1 = require("../utils/asyncHandler.js");
const router = express_1.default.Router();
// Rate limiting middleware
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 requests per windowMs
    message: 'Too many login attempts from this IP, please try again after 15 minutes'
});
// Routes
router.post('/register', (0, asyncHandler_js_1.asyncHandler)(auth_controller_js_1.AuthController.register));
router.post('/login', authLimiter, (0, asyncHandler_js_1.asyncHandler)(auth_controller_js_1.AuthController.login));
exports.default = router;
//# sourceMappingURL=auth.routes.js.map