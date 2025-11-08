/**
 * USERS DATABASE
 * Stores user accounts and their information
 */

import { openDB } from 'idb';

const DB_NAME = 'qr-users-db';
const DB_VERSION = 1;
const STORE_NAME = 'users';

// Initialize the users database
const initUsersDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });

        // Create indexes for fast queries
        store.createIndex('username', 'username', { unique: true });
        store.createIndex('email', 'email');
        store.createIndex('role', 'role');
      }
    },
  });
};

// Users database operations
export const usersDB = {
  /**
   * Add a new user
   * @param {Object} user - User data
   * @returns {Object} The created user with ID
   */
  async add(user) {
    const db = await initUsersDB();

    // Check if username already exists
    const existing = await this.getByUsername(user.username);
    if (existing) {
      throw new Error(`Username "${user.username}" already exists`);
    }

    const id = await db.add(STORE_NAME, {
      ...user,
      createdAt: new Date().toISOString(),
    });
    return { ...user, id };
  },

  /**
   * Get all users
   * @returns {Array} All user records
   */
  async getAll() {
    const db = await initUsersDB();
    return await db.getAll(STORE_NAME);
  },

  /**
   * Get user by ID
   * @param {number} id - User ID
   * @returns {Object|undefined} User record
   */
  async getById(id) {
    const db = await initUsersDB();
    return await db.get(STORE_NAME, id);
  },

  /**
   * Get user by username
   * @param {string} username - Username
   * @returns {Object|undefined} User record
   */
  async getByUsername(username) {
    const db = await initUsersDB();
    const users = await db.getAllFromIndex(STORE_NAME, 'username', username);
    return users[0];
  },

  /**
   * Get user by email
   * @param {string} email - Email address
   * @returns {Array} Users with that email
   */
  async getByEmail(email) {
    const db = await initUsersDB();
    return await db.getAllFromIndex(STORE_NAME, 'email', email);
  },

  /**
   * Get users by role
   * @param {string} role - Role ('admin', 'user', etc.)
   * @returns {Array} Users with that role
   */
  async getByRole(role) {
    const db = await initUsersDB();
    return await db.getAllFromIndex(STORE_NAME, 'role', role);
  },

  /**
   * Get all admins
   * @returns {Array} Admin users
   */
  async getAdmins() {
    return await this.getByRole('admin');
  },

  /**
   * Get all regular users (non-admins)
   * @returns {Array} Regular users
   */
  async getRegularUsers() {
    return await this.getByRole('user');
  },

  /**
   * Authenticate user (login)
   * @param {string} username - Username
   * @param {string} password - Password
   * @returns {Object|null} User object if authenticated, null otherwise
   */
  async authenticate(username, password) {
    const user = await this.getByUsername(username);
    if (user && user.password === password) {
      return user;
    }
    return null;
  },

  /**
   * Update user information
   * @param {Object} user - User object with updated data (must include id)
   * @returns {Object} Updated user
   */
  async update(user) {
    if (!user.id) {
      throw new Error('User ID is required for update');
    }

    const db = await initUsersDB();

    // Check if username is being changed and if it's available
    const existing = await this.getById(user.id);
    if (existing && existing.username !== user.username) {
      const usernameCheck = await this.getByUsername(user.username);
      if (usernameCheck && usernameCheck.id !== user.id) {
        throw new Error(`Username "${user.username}" is already taken`);
      }
    }

    await db.put(STORE_NAME, {
      ...user,
      updatedAt: new Date().toISOString(),
    });
    return user;
  },

  /**
   * Update user password
   * @param {number} userId - User ID
   * @param {string} newPassword - New password
   * @returns {boolean} Success status
   */
  async updatePassword(userId, newPassword) {
    const user = await this.getById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    await this.update({
      ...user,
      password: newPassword,
    });
    return true;
  },

  /**
   * Update user permissions
   * @param {number} userId - User ID
   * @param {Object} permissions - New permissions object
   * @returns {Object} Updated user
   */
  async updatePermissions(userId, permissions) {
    const user = await this.getById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    return await this.update({
      ...user,
      permissions: permissions,
    });
  },

  /**
   * Delete a user
   * @param {number} id - User ID
   * @returns {boolean} Success status
   */
  async delete(id) {
    const db = await initUsersDB();
    await db.delete(STORE_NAME, id);
    return true;
  },

  /**
   * Check if username exists
   * @param {string} username - Username to check
   * @returns {boolean} True if exists, false otherwise
   */
  async usernameExists(username) {
    const user = await this.getByUsername(username);
    return !!user;
  },

  /**
   * Check if email exists
   * @param {string} email - Email to check
   * @returns {boolean} True if exists, false otherwise
   */
  async emailExists(email) {
    const users = await this.getByEmail(email);
    return users.length > 0;
  },

  /**
   * Get user statistics
   * @returns {Object} Statistics about users
   */
  async getStatistics() {
    const users = await this.getAll();
    const admins = users.filter(u => u.role === 'admin');
    const regularUsers = users.filter(u => u.role === 'user');

    return {
      total: users.length,
      admins: admins.length,
      regularUsers: regularUsers.length,
      byRole: {
        admin: admins.length,
        user: regularUsers.length,
      },
    };
  },

  /**
   * Clear all users (use with caution!)
   * @returns {boolean} Success status
   */
  async clear() {
    const db = await initUsersDB();
    await db.clear(STORE_NAME);
    return true;
  },

  /**
   * Count total users
   * @returns {number} Total number of users
   */
  async count() {
    const db = await initUsersDB();
    return await db.count(STORE_NAME);
  },

  /**
   * Export all users to JSON (excluding passwords)
   * @param {boolean} includePasswords - Whether to include passwords in export
   * @returns {string} JSON string of all users
   */
  async exportToJSON(includePasswords = false) {
    const users = await this.getAll();
    const exportData = includePasswords
      ? users
      : users.map(({ password, ...user }) => user);
    return JSON.stringify(exportData, null, 2);
  },

  /**
   * Import users from JSON
   * @param {string} jsonString - JSON string of users
   * @param {boolean} clearExisting - Clear existing users before import
   * @returns {Object} Result with success status and message
   */
  async importFromJSON(jsonString, clearExisting = false) {
    try {
      const users = JSON.parse(jsonString);
      const db = await initUsersDB();

      if (clearExisting) {
        await this.clear();
      }

      // Add all users
      let imported = 0;
      let skipped = 0;

      for (const user of users) {
        try {
          await db.add(STORE_NAME, user);
          imported++;
        } catch (error) {
          // Skip if username already exists
          skipped++;
        }
      }

      return {
        success: true,
        message: `Imported ${imported} users, skipped ${skipped} duplicates`,
      };
    } catch (error) {
      return { success: false, message: `Import failed: ${error.message}` };
    }
  },

  /**
   * Initialize with default users
   * @param {Array} defaultUsers - Array of default users
   * @returns {boolean} Success status
   */
  async initializeWithDefaults(defaultUsers) {
    const count = await this.count();

    if (count === 0 && defaultUsers && defaultUsers.length > 0) {
      const db = await initUsersDB();
      for (const user of defaultUsers) {
        await db.add(STORE_NAME, user);
      }
      return true;
    }

    return false;
  },
};

export default usersDB;
