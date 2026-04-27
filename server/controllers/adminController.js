// server/controllers/adminController.js
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

// @desc    Get admin analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalProducts = await Product.countDocuments();
  const totalOrders = await Order.countDocuments();

  const orders = await Order.find({ isPaid: true });
  const totalRevenue = orders.reduce((acc, order) => acc + order.totalPrice, 0);

  const recentOrders = await Order.find({})
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'name email');

  res.json({
    totalUsers,
    totalProducts,
    totalOrders,
    totalRevenue,
    recentOrders,
  });
});

// @desc    Get monthly revenue chart data
// @route   GET /api/admin/analytics/chart
// @access  Private/Admin
const getChartData = asyncHandler(async (req, res) => {
  // Aggregate sales for last 12 months
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11); // Last 12 months including current

  const data = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: twelveMonthsAgo },
        isPaid: true
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        revenue: { $sum: "$totalPrice" },
        orders: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);

  // Transform _id to month name
  const formattedData = data.map(item => {
    const [year, month] = item._id.split('-');
    const date = new Date(year, month - 1);
    return {
      month: date.toLocaleString('default', { month: 'short' }),
      revenue: item.revenue,
      orders: item.orders
    };
  });

  res.json(formattedData);
});

export { getAnalytics, getChartData };
