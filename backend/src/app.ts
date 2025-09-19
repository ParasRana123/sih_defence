/// <reference path="./types/shims.d.ts" />
import express from 'express';
import type { Request, Response, NextFunction } from 'express-serve-static-core';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.routes';
import { apiError } from './utils/apiError';
import { apiResponse } from './utils/apiResponse';

const app = express();

// Core middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req: Request, res: Response) => {
  const response = apiResponse.ok({ uptime: process.uptime() }, 'Healthy');
  return res.status(response.statusCode).json(response);
});

// Global basic rate limiter (can be tuned)
const globalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300
});
app.use(globalLimiter);

// Routes
app.use('/api/auth', authRoutes);

// 404 handler (must be after all routes)
app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(apiError.notFound('Route not found'));
});

// Centralized error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof apiError) {
    const response = new apiResponse(err.statusCode, err.message, undefined, err.details as any);
    return res.status(err.statusCode).json(response);
  }

  const fallback = apiError.internal('Something went wrong');
  const response = new apiResponse(fallback.statusCode, fallback.message);
  return res.status(fallback.statusCode).json(response);
});

export default app;


