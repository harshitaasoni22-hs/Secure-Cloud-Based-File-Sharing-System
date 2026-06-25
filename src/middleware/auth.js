const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auditLogger = require('../utils/auditLogger');

const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('+privateKey');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Token invalid.',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated.',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    await auditLogger({
      action: 'FILE_ACCESS_DENIED',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      status: 'FAILURE',
      details: `Invalid token: ${error.message}`,
    });

    return res.status(401).json({
      success: false,
      message: 'Token is invalid or expired.',
    });
  }
};

module.exports = { protect };