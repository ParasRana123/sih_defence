"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthUtils = exports.phoneSchema = exports.emailSchema = exports.passwordSchema = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const zod_1 = require("zod");
const SALT_ROUNDS = 12;
// Password validation schema
exports.passwordSchema = zod_1.z
    .string()
    .min(12, 'Password must be at least 12 characters long')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');
// Email validation schema
exports.emailSchema = zod_1.z
    .string()
    .email('Invalid email address')
    .min(5, 'Email must be at least 5 characters long')
    .max(255, 'Email must not exceed 255 characters');
// Phone validation schema
exports.phoneSchema = zod_1.z
    .string()
    .regex(/^\+?[1-9]\d{9,14}$/, 'Invalid phone number format');
class AuthUtils {
    // Hash password using bcrypt
    static async hashPassword(password) {
        return bcrypt_1.default.hash(password, SALT_ROUNDS);
    }
    // Verify password against hash
    static async verifyPassword(password, hash) {
        return bcrypt_1.default.compare(password, hash);
    }
    // Validate password strength
    static validatePassword(password) {
        const result = exports.passwordSchema.safeParse(password);
        return result.success;
    }
    // Validate email format
    static validateEmail(email) {
        const result = exports.emailSchema.safeParse(email);
        return result.success;
    }
    // Validate phone number format
    static validatePhone(phone) {
        const result = exports.phoneSchema.safeParse(phone);
        return result.success;
    }
    // Validate that either email or phone is provided
    static validateEmailOrPhone(email, phone) {
        return Boolean(email) || Boolean(phone);
    }
}
exports.AuthUtils = AuthUtils;
//# sourceMappingURL=auth.js.map