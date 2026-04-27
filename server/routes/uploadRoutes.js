import express from 'express';
import multer from 'multer';
import { cloudinary } from '../config/cloudinary.js';

const router = express.Router();

// Configure multer to use RAM/Memory Storage
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image uploaded' });
  }

  const uploadStream = cloudinary.uploader.upload_stream(
    { folder: 'kgnshop_products' },
    (error, result) => {
      if (error) {
        console.error('Cloudinary upload error:', error);
        return res.status(500).json({ message: 'Image upload failed' });
      }
      res.json({
        message: 'Image uploaded successfully',
        imageUrl: result.secure_url,
      });
    }
  );

  // Pipe the buffer to Cloudinary
  uploadStream.end(req.file.buffer);
});

export default router;
