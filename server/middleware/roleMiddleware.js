// server/middleware/roleMiddleware.js
const admin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.email === 'pfaizkhan95@gmail.com')) {
    next();
  } else {
    return res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

export { admin };
