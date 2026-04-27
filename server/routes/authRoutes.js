// server/routes/authRoutes.js
import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  registerUser,
  verifyOTP,
  loginUser,
  googleLogin,
  logoutUser,
  refreshToken,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';

const router = express.Router();

// Apply rate limiter to auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes',
});

router.post('/signup', authLimiter, registerUser);
router.post('/verify-otp', authLimiter, verifyOTP);
router.post('/login', authLimiter, loginUser);
router.post('/google', authLimiter, googleLogin);
router.post('/logout', logoutUser);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', authLimiter, forgotPassword);
router.put('/reset-password', authLimiter, resetPassword);

export default router;
