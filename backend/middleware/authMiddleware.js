const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verifies the JWT sent as "Authorization: Bearer <token>" and attaches
// the authenticated user to req.user. Rejects the request with 401 if the
// token is missing, malformed, expired, or refers to a user that no
// longer exists.
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';

    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token provided' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Not authorized, invalid or expired token' });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'Not authorized, user no longer exists' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({ message: 'Server error during authentication' });
  }
};

module.exports = { protect };
