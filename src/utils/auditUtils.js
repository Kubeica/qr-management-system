/**
 * Audit log utilities
 */

export const AuditActions = {
  // User actions
  USER_LOGIN: 'user_login',
  USER_LOGOUT: 'user_logout',
  USER_CREATED: 'user_created',
  USER_UPDATED: 'user_updated',
  USER_DELETED: 'user_deleted',

  // Item actions
  ITEM_CREATED: 'item_created',
  ITEM_UPDATED: 'item_updated',
  ITEM_DELETED: 'item_deleted',
  ITEM_SCANNED: 'item_scanned',

  // QR actions
  QR_GENERATED: 'qr_generated',
  QR_DOWNLOADED: 'qr_downloaded',

  // Work hours actions
  WORK_HOURS_LOGGED: 'work_hours_logged',
  WORK_HOURS_UPDATED: 'work_hours_updated',
  WORK_HOURS_DELETED: 'work_hours_deleted',

  // Tipper actions
  TIPPER_LOAD_LOGGED: 'tipper_load_logged',
  TIPPER_LOAD_UPDATED: 'tipper_load_updated',
  TIPPER_LOAD_DELETED: 'tipper_load_deleted',

  // Data actions
  DATA_EXPORTED: 'data_exported',
  DATA_IMPORTED: 'data_imported',
  BACKUP_CREATED: 'backup_created',
  BACKUP_RESTORED: 'backup_restored',

  // Settings actions
  SETTINGS_UPDATED: 'settings_updated',
  PERMISSIONS_CHANGED: 'permissions_changed'
};

/**
 * Create an audit log entry
 */
export const createAuditLog = (action, user, details = {}, metadata = {}) => {
  return {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    action,
    userId: user.id,
    username: user.username,
    userRole: user.role,
    details,
    metadata,
    ipAddress: 'N/A', // Would need backend for real IP
    userAgent: navigator.userAgent
  };
};

/**
 * Add audit log to logs array
 */
export const addAuditLog = (logs, action, user, details, metadata) => {
  const newLog = createAuditLog(action, user, details, metadata);
  return [newLog, ...logs];
};

/**
 * Filter audit logs
 */
export const filterAuditLogs = (logs, filters) => {
  return logs.filter(log => {
    // Date range filter
    if (filters.dateFrom && new Date(log.timestamp) < new Date(filters.dateFrom)) {
      return false;
    }
    if (filters.dateTo && new Date(log.timestamp) > new Date(filters.dateTo + 'T23:59:59')) {
      return false;
    }

    // User filter
    if (filters.userId && log.userId !== filters.userId) {
      return false;
    }

    // Action filter
    if (filters.action && filters.action !== 'all' && log.action !== filters.action) {
      return false;
    }

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesUsername = log.username.toLowerCase().includes(searchLower);
      const matchesAction = log.action.toLowerCase().includes(searchLower);
      const matchesDetails = JSON.stringify(log.details).toLowerCase().includes(searchLower);
      if (!matchesUsername && !matchesAction && !matchesDetails) return false;
    }

    return true;
  });
};

/**
 * Get action display name
 */
export const getActionDisplayName = (action) => {
  return action.split('_').map(word =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  ).join(' ');
};

/**
 * Get action color
 */
export const getActionColor = (action) => {
  if (action.includes('delete')) return 'bg-red-100 text-red-800';
  if (action.includes('create')) return 'bg-green-100 text-green-800';
  if (action.includes('update')) return 'bg-blue-100 text-blue-800';
  if (action.includes('login')) return 'bg-purple-100 text-purple-800';
  if (action.includes('export')) return 'bg-yellow-100 text-yellow-800';
  return 'bg-gray-100 text-gray-800';
};

/**
 * Export audit logs with filters
 */
export const exportAuditLogs = (logs, format = 'csv') => {
  const exportData = logs.map(log => ({
    Timestamp: new Date(log.timestamp).toLocaleString(),
    Action: getActionDisplayName(log.action),
    User: log.username,
    Role: log.userRole,
    Details: JSON.stringify(log.details),
    'IP Address': log.ipAddress
  }));

  return exportData;
};
