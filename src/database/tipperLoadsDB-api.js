/**
 * Tipper Loads Database API Wrapper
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

export const tipperLoadsDB = {
  async add(entry) {
    // Convert camelCase to snake_case for API
    const apiEntry = toSnakeCase(entry);
    const response = await api.tipperLoads.create(apiEntry);
    return response.tipper_load;
  },

  async getAll() {
    return await api.tipperLoads.getAll();
  },

  async getById(id) {
    const loads = await this.getAll();
    return loads.find(l => l.id === id);
  },

  async getByTipperNumber(tipperNumber) {
    return await api.tipperLoads.getByTipperNumber(tipperNumber);
  },

  async getByLoadType(loadType) {
    const loads = await this.getAll();
    return loads.filter(l => l.load_type === loadType);
  },

  async getByOrigin(origin) {
    const loads = await this.getAll();
    return loads.filter(l => l.origin === origin);
  },

  async getByDestination(destination) {
    const loads = await this.getAll();
    return loads.filter(l => l.destination === destination);
  },

  async getByDateRange(startDate, endDate) {
    return await api.tipperLoads.getAll({
      from: startDate,
      to: endDate,
    });
  },

  async getToday() {
    return await api.tipperLoads.getToday();
  },

  async getByUser(username) {
    const loads = await this.getAll();
    return loads.filter(l => l.submitted_by === username);
  },

  async update(entry) {
    // Convert camelCase to snake_case for API
    const apiEntry = toSnakeCase(entry);
    const response = await api.tipperLoads.update(entry.id, apiEntry);
    return response.tipper_load;
  },

  async delete(id) {
    await api.tipperLoads.delete(id);
    return true;
  },

  async getStatistics() {
    return await api.tipperLoads.getStatistics();
  },

  async count() {
    const loads = await this.getAll();
    return loads.length;
  },

  async clear() {
    console.warn('clear() not supported with API backend');
    return false;
  },

  async exportToJSON() {
    const loads = await this.getAll();
    return JSON.stringify(loads, null, 2);
  },

  async importFromJSON() {
    return { success: false, message: 'Not supported' };
  },
};

export default tipperLoadsDB;
