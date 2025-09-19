import bcrypt from 'bcrypt';
import { z } from 'zod';

const SALT_ROUNDS = 12;

// Password validation schema
export const passwordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters long')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

// Email validation schema
export const emailSchema = z
  .string()
  .email('Invalid email address')
  .min(5, 'Email must be at least 5 characters long')
  .max(255, 'Email must not exceed 255 characters');

// Phone validation schema
export const phoneSchema = z
  .string()
  .regex(/^\+?[1-9]\d{9,14}$/, 'Invalid phone number format');

export class AuthUtils {
  // Hash password using bcrypt
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  // Verify password against hash
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  // Validate password strength
  static validatePassword(password: string): boolean {
    const result = passwordSchema.safeParse(password);
    return result.success;
  }

  // Validate email format
  static validateEmail(email: string): boolean {
    const result = emailSchema.safeParse(email);
    return result.success;
  }

  // Validate phone number format
  static validatePhone(phone: string): boolean {
    const result = phoneSchema.safeParse(phone);
    return result.success;
  }

  // Validate that either email or phone is provided
  static validateEmailOrPhone(email?: string, phone?: string): boolean {
    return Boolean(email) || Boolean(phone);
  }
}