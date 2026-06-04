// server/controllers/authController.js
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import generateTokens from '../utils/generateToken.js';
import sendEmail from '../utils/sendEmail.js';

// @desc    Register a new user & send OTP
// @route   POST /api/auth/signup
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes

  const user = await User.create({
    name,
    email,
    password,
    phone,
    otp,
    otpExpiry,
  });

  if (user) {
    // Mock sending email
    await sendEmail({
      email: user.email,
      subject: 'Verify your KGN Agriculture Account',
      message: `Your OTP for KGN Agriculture is: ${otp}. It is valid for 10 minutes.`,
    });
    console.log(`[MOCK EMAIL] OTP for ${email} is ${otp}`);

    res.status(201).json({
      message: 'User registered successfully. Please verify your email with the OTP sent.',
      userId: user._id, 
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data');
  }
});

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user.isVerified) {
    res.status(400);
    throw new Error('User already verified');
  }

  if (user.otp !== otp || user.otpExpiry < Date.now()) {
    res.status(400);
    throw new Error('Invalid or expired OTP');
  }

  user.isVerified = true;
  user.otp = undefined;
  user.otpExpiry = undefined;
  await user.save();

  // Generate tokens immediately upon verification
  const { accessToken: token } = generateTokens(res, user._id);

  res.status(200).json({
    message: 'Email verified successfully',
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token,
  });
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user || user.isVerified === false) {
    res.status(401);
    throw new Error('Invalid email or password, or email not verified');
  }

  if (await user.matchPassword(password)) {
    const { accessToken: token } = generateTokens(res, user._id);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Google login
// @route   POST /api/auth/google
// @access  Public
const googleLogin = asyncHandler(async (req, res) => {
  const { name, email, googleId, photo } = req.body;

  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      name,
      email,
      password: googleId + process.env.JWT_SECRET, // Create robust mock password
      avatar: photo || 'https://via.placeholder.com/150',
      isVerified: true,
    });
  } else if (!user.isVerified) {
    user.isVerified = true;
    await user.save();
  }

  const { accessToken: token } = generateTokens(res, user._id);

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token,
  });
});

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = asyncHandler(async (req, res) => {
  res.cookie('refreshToken', '', {
    httpOnly: true,
    expires: new Date(0),
  });

  res.status(200).json({ message: 'Logged out successfully' });
});

// @desc    Refresh token
// @route   POST /api/auth/refresh-token
// @access  Public
const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no refresh token');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const { accessToken: newToken } = generateTokens(res, decoded.id);
    res.json({ token: newToken });
  } catch (error) {
    res.status(401);
    throw new Error('Not authorized, invalid refresh token');
  }
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Generate 6-digit reset token/OTP for simplicity
  const resetToken = Math.floor(100000 + Math.random() * 900000).toString();
  user.otp = resetToken;
  user.otpExpiry = Date.now() + 15 * 60 * 1000;
  await user.save();

  console.log(`[MOCK EMAIL] Reset link/OTP for ${email} is ${resetToken}`);
  
  res.status(200).json({ message: 'Reset token sent to email (logged to console)' });
});

// @desc    Reset password
// @route   PUT /api/auth/reset-password
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
  const { email, resetToken, newPassword } = req.body;
  
  const user = await User.findOne({ email });

  if (!user || user.otp !== resetToken || user.otpExpiry < Date.now()) {
    res.status(400);
    throw new Error('Invalid or expired reset token');
  }

  user.password = newPassword;
  user.otp = undefined;
  user.otpExpiry = undefined;
  await user.save();

  res.status(200).json({ message: 'Password reset successfully' });
});

export {
  registerUser,
  verifyOTP,
  loginUser,
  googleLogin,
  logoutUser,
  refreshToken,
  forgotPassword,
  resetPassword,
};
