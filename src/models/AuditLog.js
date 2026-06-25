const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: [
      'USER_REGISTER',
      'USER_LOGIN',
      'USER_LOGOUT',
      'FILE_UPLOAD',
      'FILE_DOWNLOAD',
      'FILE_DELETE',
      'FILE_SHARE',
      'FILE_ACCESS_DENIED',
      'SIGNATURE_VERIFIED',
      'SIGNATURE_FAILED',
    ],
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  targetFile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File',
    default: null,
  },
  ipAddress: {
    type: String,
    default: null,
  },
  userAgent: {
    type: String,
    default: null,
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILURE'],
    required: true,
  },
  details: {
    type: String,
    default: null,
  },
}, { timestamps: true });

module.exports = mongoose.model('AuditLog', auditLogSchema);