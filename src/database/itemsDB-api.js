/**
 * Items Database API Wrapper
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

export const itemsDB = {
  async add(item) {
    const apiItem = toSnakeCase(item);
    const response = await api.items.create(apiItem);
    return response.item;
  },

  async getAll() {
    return await api.items.getAll();
  },

  async getById(id) {
    return await api.items.getById(id);
  },

  async getByNumber(number) {
    return await api.items.getByNumber(number);
  },

  async getByType(type) {
    return await api.items.getByType(type);
  },

  async getByStatus(status) {
    const items = await api.items.getAll({ status });
    return items;
  },

  async getMachines() {
    return await api.items.getByType('machine');
  },

  async getEmployees() {
    return await api.items.getByType('employee');
  },

  async getTools() {
    return await api.items.getByType('tool');
  },

  async getTippers() {
    return await api.items.getByType('tipper');
  },

  async getActive() {
    return await api.items.getAll({ status: 'active' });
  },

  async getInactive() {
    return await api.items.getAll({ status: 'inactive' });
  },

  async getInMaintenance() {
    return await api.items.getAll({ status: 'maintenance' });
  },

  async searchByName(searchTerm) {
    const items = await api.items.getAll({ search: searchTerm });
    return items;
  },

  async update(item) {
    const apiItem = toSnakeCase(item);
    const response = await api.items.update(item.id, apiItem);
    return response.item;
  },

  async updateStatus(itemId, newStatus) {
    const item = await this.getById(itemId);
    return await this.update({ ...item, status: newStatus });
  },

  async updateLocation(itemId, newLocation) {
    const item = await this.getById(itemId);
    return await this.update({ ...item, location: newLocation });
  },

  async updateRates(itemId, rates) {
    const item = await this.getById(itemId);
    return await this.update({ ...item, ...rates });
  },

  async delete(id) {
    await api.items.delete(id);
    return true;
  },

  async numberExists(number) {
    try {
      await this.getByNumber(number);
      return true;
    } catch {
      return false;
    }
  },

  async getStatistics() {
    return await api.items.getStatistics();
  },

  async count() {
    const items = await this.getAll();
    return items.length;
  },

  // Not applicable for API
  async clear() {
    console.warn('clear() not supported with API backend');
    return false;
  },

  async exportToJSON() {
    const items = await this.getAll();
    return JSON.stringify(items, null, 2);
  },

  async importFromJSON() {
    console.warn('importFromJSON() not supported with API backend');
    return { success: false, message: 'Not supported' };
  },

  async initializeWithDefaults() {
    return false;
  },
};

export default itemsDB;
