"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const client_1 = require("@prisma/client");
const auth_js_1 = require("../utils/auth.js");
const jwt = __importStar(require("jsonwebtoken"));
const apiError_js_1 = require("../utils/apiError.js");
const apiResponse_js_1 = require("../utils/apiResponse.js");
const prisma = new client_1.PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 minutes in milliseconds
class AuthController {
}
exports.AuthController = AuthController;
_a = AuthController;
AuthController.register = async (req, res) => {
    const { email, phone, password, name } = req.body;
    if (!auth_js_1.AuthUtils.validateEmailOrPhone(email, phone)) {
        throw apiError_js_1.apiError.badRequest('Either email or phone is required');
    }
    if (email && !auth_js_1.AuthUtils.validateEmail(email)) {
        throw apiError_js_1.apiError.badRequest('Invalid email format');
    }
    if (phone && !auth_js_1.AuthUtils.validatePhone(phone)) {
        throw apiError_js_1.apiError.badRequest('Invalid phone format');
    }
    if (!auth_js_1.AuthUtils.validatePassword(password)) {
        throw apiError_js_1.apiError.badRequest('Password must be at least 12 characters long and contain uppercase, lowercase, number, and special character');
    }
    const existingUser = await prisma.user.findFirst({
        where: {
            OR: [
                { email: email || undefined },
                { phone: phone || undefined }
            ]
        }
    });
    if (existingUser) {
        throw apiError_js_1.apiError.conflict('User already exists');
    }
    const passwordHash = await auth_js_1.AuthUtils.hashPassword(password);
    const user = await prisma.user.create({
        data: {
            email,
            phone,
            passwordHash,
            name
        }
    });
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
    const response = apiResponse_js_1.apiResponse.created({
        token,
        user: {
            id: user.id,
            email: user.email,
            phone: user.phone,
            name: user.name
        }
    }, 'User registered successfully');
    return res.status(response.statusCode).json(response);
};
AuthController.login = async (req, res) => {
    const { email, phone, password } = req.body;
    if (!email && !phone) {
        throw apiError_js_1.apiError.badRequest('Either email or phone is required');
    }
    const user = await prisma.user.findFirst({
        where: {
            OR: [
                { email: email || undefined },
                { phone: phone || undefined }
            ]
        }
    });
    if (!user) {
        throw apiError_js_1.apiError.unauthorized('Invalid credentials');
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
        const remainingTime = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 1000 / 60);
        throw new apiError_js_1.apiError(423, `Account is locked. Try again in ${remainingTime} minutes`);
    }
    const isValidPassword = await auth_js_1.AuthUtils.verifyPassword(password, user.passwordHash);
    if (!isValidPassword) {
        const failedAttempts = user.failedAttempts + 1;
        const updates = { failedAttempts };
        if (failedAttempts >= MAX_LOGIN_ATTEMPTS) {
            updates.lockedUntil = new Date(Date.now() + LOCK_TIME);
        }
        await prisma.user.update({
            where: { id: user.id },
            data: updates
        });
        throw apiError_js_1.apiError.unauthorized('Invalid credentials');
    }
    await prisma.user.update({
        where: { id: user.id },
        data: {
            failedAttempts: 0,
            lockedUntil: null,
            lastLogin: new Date()
        }
    });
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
    const response = apiResponse_js_1.apiResponse.ok({
        token,
        user: {
            id: user.id,
            email: user.email,
            phone: user.phone,
            name: user.name
        }
    }, 'Login successful');
    return res.status(response.statusCode).json(response);
};
//# sourceMappingURL=auth.controller.js.map