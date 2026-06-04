// server/middleware/authMiddleware.js

import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

const protect = asyncHandler(async (req, res, next) => {
  let token;

  // =========================================
  // GET TOKEN FROM AUTH HEADER
  // =========================================
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // =========================================
  // NO TOKEN FOUND
  // =========================================
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token',
    });
  }

  try {
    // =========================================
    // VERIFY JWT TOKEN
    // =========================================
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // =========================================
    // FIND USER FROM DATABASE
    // =========================================
    req.user = await User.findById(
      decoded.id
    ).select('-password');

    // =========================================
    // USER NOT FOUND
    // =========================================
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not found',
      });
    }

    // =========================================
    // ADMIN EMAIL CHECK
    // =========================================
    const ADMIN_EMAIL =
      'pfaizkhan95@gmail.com';

    const isAdmin =
      req.user.email
        ?.toLowerCase()
        .trim() ===
      ADMIN_EMAIL.toLowerCase().trim();

    // =========================================
    // ASSIGN ADMIN ROLE
    // =========================================
    if (isAdmin) {
      req.user.role = 'admin';
    }

    // =========================================
    // CONTINUE
    // =========================================
    next();
  } catch (error) {
    console.error(
      'AUTH MIDDLEWARE ERROR:',
      error.message
    );

    return res.status(401).json({
      success: false,
      message: 'Not authorized, token failed',
    });
  }
});

export { protect };