import { Request, Response } from 'express-serve-static-core';
import type { RequestHandler } from 'express-serve-static-core';
import { PrismaClient } from '@prisma/client';
import { AuthUtils } from '../utils/auth.js';
import * as jwt from 'jsonwebtoken';
import type { JwtPayload } from 'jsonwebtoken';
import { apiError } from '../utils/apiError.js';
import { apiResponse } from '../utils/apiResponse.js';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000; // 15 minutes in milliseconds

export class AuthController {
  static register: RequestHandler = async (req: Request, res: Response) => {
    const { email, phone, password, name } = req.body;

    if (!AuthUtils.validateEmailOrPhone(email, phone)) {
      throw apiError.badRequest('Either email or phone is required');
    }

    if (email && !AuthUtils.validateEmail(email)) {
      throw apiError.badRequest('Invalid email format');
    }

    if (phone && !AuthUtils.validatePhone(phone)) {
      throw apiError.badRequest('Invalid phone format');
    }

    if (!AuthUtils.validatePassword(password)) {
      throw apiError.badRequest(
        'Password must be at least 12 characters long and contain uppercase, lowercase, number, and special character'
      );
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
      throw apiError.conflict('User already exists');
    }

    const passwordHash = await AuthUtils.hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        phone,
        passwordHash,
        name
      }
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });

    const response = apiResponse.created({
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

  static login: RequestHandler = async (req: Request, res: Response) => {
    const { email, phone, password } = req.body;

    if (!email && !phone) {
      throw apiError.badRequest('Either email or phone is required');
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
      throw apiError.unauthorized('Invalid credentials');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingTime = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 1000 / 60);
      throw new apiError(423, `Account is locked. Try again in ${remainingTime} minutes`);
    }

    const isValidPassword = await AuthUtils.verifyPassword(password, user.passwordHash);

    if (!isValidPassword) {
      const failedAttempts = user.failedAttempts + 1;
      const updates: any = { failedAttempts };

      if (failedAttempts >= MAX_LOGIN_ATTEMPTS) {
        updates.lockedUntil = new Date(Date.now() + LOCK_TIME);
      }

      await prisma.user.update({
        where: { id: user.id },
        data: updates
      });

      throw apiError.unauthorized('Invalid credentials');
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

    const response = apiResponse.ok({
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
}