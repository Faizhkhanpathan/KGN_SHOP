// server/routes/adminRoutes.js
import express from 'express';
import { getAnalytics, getChartData } from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { admin } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/analytics', protect, admin, getAnalytics);
router.get('/analytics/chart', protect, admin, getChartData);

export default router;
