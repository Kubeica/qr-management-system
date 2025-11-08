/**
 * Work Hours Database API Wrapper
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

export const workHoursDB = {
  async add(entry) {
    const apiEntry = toSnakeCase(entry);
    const response = await api.workHours.create(apiEntry);
    return response.work_hour;
  },

  async getAll() {
    return await api.workHours.getAll();
  },

  async getById(id) {
    const workHours = await this.getAll();
    return workHours.find(wh => wh.id === id);
  },

  async getByNumber(number) {
    return await api.workHours.getByItemNumber(number);
  },

  async getByDateRange(startDate, endDate) {
    return await api.workHours.getAll({
      from: startDate,
      to: endDate,
    });
  },

  async getToday() {
    return await api.workHours.getToday();
  },

  async getByUser(username) {
    const workHours = await this.getAll();
    return workHours.filter(wh => wh.submitted_by === username);
  },

  async update(entry) {
    const apiEntry = toSnakeCase(entry);
    const response = await api.workHours.update(entry.id, apiEntry);
    return response.work_hour;
  },

  async delete(id) {
    await api.workHours.delete(id);
    return true;
  },

  async getStatistics() {
    return await api.workHours.getStatistics();
  },

  async count() {
    const workHours = await this.getAll();
    return workHours.length;
  },

  async clear() {
    console.warn('clear() not supported with API backend');
    return false;
  },

  async exportToJSON() {
    const workHours = await this.getAll();
    return JSON.stringify(workHours, null, 2);
  },

  async importFromJSON() {
    return { success: false, message: 'Not supported' };
  },
};

export default workHoursDB;
