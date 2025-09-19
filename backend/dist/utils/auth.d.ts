import { z } from 'zod';
export declare const passwordSchema: z.ZodString;
export declare const emailSchema: z.ZodString;
export declare const phoneSchema: z.ZodString;
export declare class AuthUtils {
    static hashPassword(password: string): Promise<string>;
    static verifyPassword(password: string, hash: string): Promise<boolean>;
    static validatePassword(password: string): boolean;
    static validateEmail(email: string): boolean;
    static validatePhone(phone: string): boolean;
    static validateEmailOrPhone(email?: string, phone?: string): boolean;
}
