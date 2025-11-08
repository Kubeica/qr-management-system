/**
 * Scans Database API Wrapper
 * Replaces IndexedDB with API calls
 */

import { api } from '../services/api';

// Helper function to convert camelCase to snake_case
const toSnakeCase = (obj) => {
  const snakeObj = {};
  for (const key in obj) {
    const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    snakeObj[snakeKey] = obj[key];
  }
  return snakeObj;
};

export const scansDB = {
  async add(entry) {
    const apiEntry = toSnakeCase(entry);
    const response = await api.scans.create(apiEntry);
    return response.scan;
  },

  async getAll() {
    return await api.scans.getAll();
  },

  async getById(id) {
    // API doesn't have this endpoint, would need to get all and filter
    const scans = await this.getAll();
    return scans.find(s => s.id === id);
  },

  async getByItemNumber(itemNumber) {
    return await api.scans.getByItemNumber(itemNumber);
  },

  async getByDateRange(startDate, endDate) {
    return await api.scans.getAll({
      from: startDate,
      to: endDate,
    });
  },

  async getToday() {
    return await api.scans.getToday();
  },

  async getByUser(username) {
    const scans = await this.getAll();
    return scans.filter(s => s.submitted_by === username);
  },

  async delete(id) {
    await api.scans.delete(id);
    return true;
  },

  async count() {
    const scans = await this.getAll();
    return scans.length;
  },

  async clear() {
    console.warn('clear() not supported with API backend');
    return false;
  },

  async exportToJSON() {
    const scans = await this.getAll();
    return JSON.stringify(scans, null, 2);
  },

  async importFromJSON() {
    return { success: false, message: 'Not supported' };
  },
};

export default scansDB;
