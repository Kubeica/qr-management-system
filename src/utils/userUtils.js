/**
 * Validate user form data
 */
export const validateUserForm = (user) => {
  if (!user.username || !user.password || !user.name) {
    return { valid: false, message: 'Please fill all required fields (username, password, name)' };
  }
  return { valid: true };
};

/**
 * Create a new user
 */
export const createNewUser = (users, newUser) => {
  const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
  return [...users, { ...newUser, id: newId }];
};

/**
 * Update an existing user
 */
export const updateExistingUser = (users, userId, updatedUser) => {
  return users.map(user => user.id === userId ? { ...updatedUser, id: user.id } : user);
};

/**
 * Delete a user
 */
export const deleteUserById = (users, userId) => {
  return users.filter(user => user.id !== userId);
};

/**
 * Get default user permissions
 */
export const getDefaultPermissions = () => ({
  canScanMachines: true,
  canScanEmployees: true,
  canScanTools: true,
  canScanTippers: true,
  canGenerateQR: false,
  canManageItems: false,
  canViewHistory: true,
  canLogWorkHours: true,
  canManageUsers: false,
  canExportData: false,
  canManageTippers: false,
  canLogTipperLoads: true
});

/**
 * Get empty user form
 */
export const getEmptyUserForm = () => ({
  username: '',
  password: '',
  name: '',
  email: '',
  role: 'user',
  permissions: getDefaultPermissions()
});

/**
 * Check if user has any scan permissions
 */
export const hasAnyScanPermission = (permissions) => {
  return permissions.canScanMachines ||
         permissions.canScanEmployees ||
         permissions.canScanTools ||
         permissions.canScanTippers;
};

/**
 * Get permissions based on user role
 */
export const getPermissionsByRole = (role) => {
  switch (role) {
    case 'admin':
      return {
        canScanMachines: true,
        canScanEmployees: true,
        canScanTools: true,
        canScanTippers: true,
        canGenerateQR: true,
        canManageItems: true,
        canViewHistory: true,
        canLogWorkHours: true,
        canManageUsers: true,
        canExportData: true,
        canManageTippers: true,
        canLogTipperLoads: true
      };
    case 'manager':
      return {
        canScanMachines: true,
        canScanEmployees: true,
        canScanTools: true,
        canScanTippers: true,
        canGenerateQR: true,
        canManageItems: false,
        canViewHistory: true,
        canLogWorkHours: true,
        canManageUsers: false,
        canExportData: false,
        canManageTippers: false,
        canLogTipperLoads: true
      };
    case 'viewer':
    default:
      return getDefaultPermissions();
  }
};
