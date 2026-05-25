const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  adminId: {
    type: String,
    required: true
  },
  adminName: {
    type: String,
    required: true
  },
  action: {
    type: String,
    enum: ['LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'ENABLE', 'DISABLE', 'RESET_PASSWORD', 'GROUP_ADD', 'GROUP_REMOVE', 'VIEW'],
    required: true
  },
  resourceType: {
    type: String,
    enum: ['USER', 'GROUP', 'OU'],
    required: true
  },
  resourceId: {
    type: String,
    required: true
  },
  resourceName: {
    type: String
  },
  changes: {
    before: mongoose.Schema.Types.Mixed,
    after: mongoose.Schema.Types.Mixed
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILED'],
    default: 'SUCCESS'
  },
  errorMessage: String,
  ipAddress: String,
  userAgent: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

auditLogSchema.index({ timestamp: -1 });
auditLogSchema.index({ adminId: 1 });
auditLogSchema.index({ resourceType: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
