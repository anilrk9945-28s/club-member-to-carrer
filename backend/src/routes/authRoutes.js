import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  demoLogin,
  forgotPassword,
  getMe,
  login,
  register,
} from '../controllers/authController.js';
import { env } from '../config/env.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  skip: () => env.nodeEnv === 'test',
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: 'Too many authentication attempts. Please try again later.' },
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/demo', demoLogin);
router.post('/forgot-password', authLimiter, forgotPassword);
router.get('/me', authenticate, getMe);

export default router;
