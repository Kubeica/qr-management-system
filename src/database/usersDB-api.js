/**
 * Users Database API Wrapper
 * Replaces IndexedDB with API calls
 */

import { api } from '../services/api';

export const usersDB = {
  async authenticate(username, password) {
    try {
      const response = await api.auth.login(username, password);
      return response.user;
    } catch (error) {
      console.error('Authentication failed:', error);
      // Throw error with helpful message instead of returning null
      // This allows the UI to display the actual error to the user
      const errorMsg = error.message || '';

      // Network/fetch errors (CORS, network unreachable, etc.)
      if (error instanceof TypeError || errorMsg.includes('Failed to fetch') || errorMsg.includes('NetworkError') || errorMsg.includes('fetch')) {
        throw new Error('Cannot connect to server. Please check your network connection and ensure the backend is running.');
      } else if (errorMsg.includes('CORS')) {
        throw new Error('Server configuration error (CORS). Please contact administrator.');
      } else if (errorMsg.includes('Invalid credentials')) {
        // For actual authentication failures, return null (invalid credentials)
        return null;
      } else {
        // Unknown error - return null to show generic invalid credentials message
        return null;
      }
    }
  },

  async logout() {
    try {
      await api.auth.logout();
      return true;
    } catch (error) {
      console.error('Logout error:', error);
      return false;
    }
  },

  async add(user) {
    const response = await api.auth.register(user);
    return response.user;
  },

  async getAll() {
    return await api.users.getAll();
  },

  async getById(id) {
    return await api.users.getById(id);
  },

  async getByUsername(username) {
    // Can only get current user
    try {
      const currentUser = await api.auth.getCurrentUser();
      if (currentUser.username === username) {
        return currentUser;
      }
    } catch {
      return null;
    }
    return null;
  },

  async update(user) {
    const response = await api.users.update(user.id, user);
    return response.user;
  },

  async delete(id) {
    await api.users.delete(id);
    return true;
  },

  async usernameExists(username) {
    const users = await this.getAll();
    return users.some(u => u.username === username);
  },

  async count() {
    const users = await this.getAll();
    return users.length;
  },

  async clear() {
    return false;
  },

  async exportToJSON() {
    return JSON.stringify([], null, 2);
  },

  async importFromJSON() {
    return { success: false, message: 'Not supported' };
  },

  async initializeWithDefaults() {
    return false;
  },
};

export default usersDB;
