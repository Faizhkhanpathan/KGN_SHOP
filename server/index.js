// server/index.js

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// ✅ FIX: load .env from server folder
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import mongoose from 'mongoose';

import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { cloudinary, connectCloudinary } from './config/cloudinary.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

import uploadRoutes from './routes/uploadRoutes.js';

// 🔥 DEBUG (must show real URI, NOT undefined)
console.log("MONGO_URI:", process.env.MONGO_URI);

// Connect DB
connectDB();

// Connect Cloudinary
connectCloudinary();

const app = express();

// Middleware
app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);

// Health Check Route
app.get('/', async (req, res) => {
  let dbStatus = 'Not Connected';
  let cloudinaryStatus = 'Not Connected';

  if (mongoose.connection.readyState === 1) {
    dbStatus = 'Connected';
  }

  try {
    const result = await cloudinary.api.ping();
    if (result.status === 'ok') {
      cloudinaryStatus = 'Connected';
    }
  } catch (err) {
    cloudinaryStatus = 'Error';
  }

  res.json({
    message: 'KGN Agriculture API is running...',
    mongodb: dbStatus,
    cloudinary: cloudinaryStatus,
  });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});