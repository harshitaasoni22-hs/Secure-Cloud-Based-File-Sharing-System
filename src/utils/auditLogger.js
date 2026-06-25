const AuditLog = require('../models/AuditLog');

const auditLogger = async ({
  action,
  performedBy = null,
  targetFile = null,
  ipAddress = null,
  userAgent = null,
  status,
  details = null,
}) => {
  try {
    await AuditLog.create({
      action,
      performedBy,
      targetFile,
      ipAddress,
      userAgent,
      status,
      details,
    });
  } catch (error) {
    console.error('❌ Audit log error:', error.message);
  }
};

module.exports = auditLogger;