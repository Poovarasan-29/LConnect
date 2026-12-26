import AdminAuditLog from '../models/AdminAuditLog.js';

/**
 * Records essential high-impact administrative events (logins, account blocks/suspensions,
 * deletions, report decisions, and Guest identity reveals). Never fails the caller on non-critical
 * write errors during failed-login tracking, while throwing when required for sensitive reveals.
 */
export const recordAuditLog = async (
  { adminId = null, action, targetType, targetId = null, reason = '', metadata = {} },
  { strict = false } = {}
) => {
  try {
    return await AdminAuditLog.create({
      admin: adminId,
      action,
      targetType,
      targetId: targetId ? String(targetId) : null,
      reason,
      metadata,
    });
  } catch (error) {
    console.error(`[AuditLog] Failed to persist ${action}: ${error.message}`);
    if (strict) {
      throw error;
    }
    return null;
  }
};
