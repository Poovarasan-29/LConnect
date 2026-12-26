import mongoose from 'mongoose';
import { AUDIT_ACTIONS } from '../constants/index.js';

const adminAuditLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    action: {
      type: String,
      enum: Object.values(AUDIT_ACTIONS),
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ['user', 'post', 'comment', 'group', 'report', 'auth'],
      required: true,
    },
    targetId: {
      type: String,
      default: null,
      index: true,
    },
    reason: {
      type: String,
      trim: true,
      maxlength: [500, 'Audit reason cannot exceed 500 characters.'],
      default: '',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    // Audit logs are append-only immutable records.
    timestamps: { createdAt: true, updatedAt: false },
  }
);

adminAuditLogSchema.index({ createdAt: -1 });
adminAuditLogSchema.index({ action: 1, createdAt: -1 });

const AdminAuditLog = mongoose.model('AdminAuditLog', adminAuditLogSchema);

export default AdminAuditLog;
