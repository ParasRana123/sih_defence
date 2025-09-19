import express from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = express.Router();

// Rate limiting middleware
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: 'Too many login attempts from this IP, please try again after 15 minutes'
});

// Routes
router.post('/register', asyncHandler(AuthController.register));
router.post('/login', authLimiter, asyncHandler(AuthController.login));

export default router;