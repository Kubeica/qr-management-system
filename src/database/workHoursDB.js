/**
 * WORK HOURS DATABASE
 * Tracks work hours logged for employees, machines, and tools
 */

import { openDB } from 'idb';

const DB_NAME = 'qr-work-hours-db';
const DB_VERSION = 1;
const STORE_NAME = 'workHours';

// Initialize the work hours database
const initWorkHoursDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });

        // Create indexes for fast queries
        store.createIndex('number', 'number');
        store.createIndex('date', 'date');
        store.createIndex('submittedBy', 'submittedBy');
      }
    },
  });
};

// Work hours database operations
export const workHoursDB = {
  /**
   * Add a new work hours entry
   * @param {Object} entry - Work hours data
   * @returns {Object} The created entry with ID
   */
  async add(entry) {
    const db = await initWorkHoursDB();
    const id = await db.add(STORE_NAME, {
      ...entry,
      createdAt: new Date().toISOString(),
    });
    return { ...entry, id };
  },

  /**
   * Get all work hours entries
   * @returns {Array} All work hours records
   */
  async getAll() {
    const db = await initWorkHoursDB();
    return await db.getAll(STORE_NAME);
  },

  /**
   * Get work hours entry by ID
   * @param {number} id - Entry ID
   * @returns {Object|undefined} Work hours record
   */
  async getById(id) {
    const db = await initWorkHoursDB();
    return await db.get(STORE_NAME, id);
  },

  /**
   * Get work hours by item number
   * @param {string} number - Item number
   * @returns {Array} Work hours for that item
   */
  async getByNumber(number) {
    const db = await initWorkHoursDB();
    return await db.getAllFromIndex(STORE_NAME, 'number', number);
  },

  /**
   * Get work hours by date range
   * @param {Date|string} startDate - Start date
   * @param {Date|string} endDate - End date
   * @returns {Array} Work hours within the date range
   */
  async getByDateRange(startDate, endDate) {
    const entries = await this.getAll();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    return entries.filter(entry => {
      const entryTime = new Date(entry.date).getTime();
      return entryTime >= start && entryTime <= end;
    });
  },

  /**
   * Get today's work hours
   * @returns {Array} Work hours from today
   */
  async getToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await this.getByDateRange(today, tomorrow);
  },

  /**
   * Get work hours by user
   * @param {string} username - Username who submitted
   * @returns {Array} Work hours submitted by that user
   */
  async getByUser(username) {
    const db = await initWorkHoursDB();
    return await db.getAllFromIndex(STORE_NAME, 'submittedBy', username);
  },

  /**
   * Update work hours entry
   * @param {Object} entry - Entry object with updated data (must include id)
   * @returns {Object} Updated entry
   */
  async update(entry) {
    if (!entry.id) {
      throw new Error('Entry ID is required for update');
    }

    const db = await initWorkHoursDB();
    await db.put(STORE_NAME, {
      ...entry,
      updatedAt: new Date().toISOString(),
    });
    return entry;
  },

  /**
   * Delete a work hours entry
   * @param {number} id - Entry ID
   * @returns {boolean} Success status
   */
  async delete(id) {
    const db = await initWorkHoursDB();
    await db.delete(STORE_NAME, id);
    return true;
  },

  /**
   * Get statistics
   * @returns {Object} Statistics about work hours
   */
  async getStatistics() {
    const entries = await this.getAll();
    const today = await this.getToday();

    const totalHours = entries.reduce((sum, entry) => sum + entry.hours, 0);
    const totalPay = entries.reduce((sum, entry) => sum + entry.totalPay, 0);
    const todayHours = today.reduce((sum, entry) => sum + entry.hours, 0);
    const uniqueWorkers = [...new Set(entries.map(e => e.number))];

    return {
      total: entries.length,
      today: today.length,
      totalHours,
      totalPay,
      todayHours,
      uniqueWorkers: uniqueWorkers.length,
      workersList: uniqueWorkers,
    };
  },

  /**
   * Clear all work hours (use with caution!)
   * @returns {boolean} Success status
   */
  async clear() {
    const db = await initWorkHoursDB();
    await db.clear(STORE_NAME);
    return true;
  },

  /**
   * Count total entries
   * @returns {number} Total number of entries
   */
  async count() {
    const db = await initWorkHoursDB();
    return await db.count(STORE_NAME);
  },

  /**
   * Export all work hours to JSON
   * @returns {string} JSON string of all entries
   */
  async exportToJSON() {
    const entries = await this.getAll();
    return JSON.stringify(entries, null, 2);
  },

  /**
   * Import work hours from JSON
   * @param {string} jsonString - JSON string of entries
   * @param {boolean} clearExisting - Clear existing entries before import
   * @returns {Object} Result with success status and message
   */
  async importFromJSON(jsonString, clearExisting = false) {
    try {
      const entries = JSON.parse(jsonString);
      const db = await initWorkHoursDB();

      if (clearExisting) {
        await this.clear();
      }

      let imported = 0;
      for (const entry of entries) {
        await db.add(STORE_NAME, entry);
        imported++;
      }

      return {
        success: true,
        message: `Imported ${imported} work hours entries`,
      };
    } catch (error) {
      return { success: false, message: `Import failed: ${error.message}` };
    }
  },
};

export default workHoursDB;
