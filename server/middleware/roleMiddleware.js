// server/middleware/roleMiddleware.js
const admin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.email === 'pfaizkhan95@gmail.com')) {
    next();
  } else {
    res.status(403);
    throw new Error('Not authorized as an admin');
  }
};

export { admin };
