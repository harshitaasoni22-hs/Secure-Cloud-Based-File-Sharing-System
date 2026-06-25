const auditLogger = require('../utils/auditLogger');

const ROLE_PERMISSIONS = {
  admin: ['upload', 'download', 'delete', 'share', 'view', 'manage_users'],
  user: ['upload', 'download', 'share', 'view'],
  viewer: ['view'],
};

const authorize = (...requiredPermissions) => {
  return async (req, res, next) => {
    try {
      const userRole = req.user.role;
      const userPermissions = ROLE_PERMISSIONS[userRole] || [];

      const hasPermission = requiredPermissions.every((perm) =>
        userPermissions.includes(perm)
      );

      if (!hasPermission) {
        await auditLogger({
          action: 'FILE_ACCESS_DENIED',
          performedBy: req.user._id,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          status: 'FAILURE',
          details: `Role '${userRole}' tried to perform: ${requiredPermissions.join(', ')}`,
        });

        return res.status(403).json({
          success: false,
          message: `Access denied. Required permissions: ${requiredPermissions.join(', ')}`,
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Authorization error.',
      });
    }
  };
};

module.exports = { authorize };