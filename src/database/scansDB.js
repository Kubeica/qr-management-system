/**
 * SCANS DATABASE
 * Tracks all QR code scans including who scanned what item and when
 */

import { openDB } from 'idb';

const DB_NAME = 'qr-scans-db';
const DB_VERSION = 1;
const STORE_NAME = 'scans';

// Initialize the scans database
const initScansDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });

        // Create indexes for fast queries
        store.createIndex('timestamp', 'timestamp');
        store.createIndex('itemId', 'itemId');
        store.createIndex('itemNumber', 'itemNumber');
        store.createIndex('scannedBy', 'scannedBy');
        store.createIndex('action', 'action');
        store.createIndex('type', 'type');
      }
    },
  });
};

// Scans database operations
export const scansDB = {
  /**
   * Add a new scan record
   * @param {Object} scan - Scan data
   * @returns {Object} The created scan with ID
   */
  async add(scan) {
    const db = await initScansDB();
    const id = await db.add(STORE_NAME, {
      ...scan,
      timestamp: scan.timestamp || new Date().toISOString(),
    });
    return { ...scan, id };
  },

  /**
   * Get all scans
   * @returns {Array} All scan records
   */
  async getAll() {
    const db = await initScansDB();
    return await db.getAll(STORE_NAME);
  },

  /**
   * Get scan by ID
   * @param {number} id - Scan ID
   * @returns {Object|undefined} Scan record
   */
  async getById(id) {
    const db = await initScansDB();
    return await db.get(STORE_NAME, id);
  },

  /**
   * Get all scans for a specific item
   * @param {number} itemId - Item ID
   * @returns {Array} Scans for the item
   */
  async getByItemId(itemId) {
    const db = await initScansDB();
    return await db.getAllFromIndex(STORE_NAME, 'itemId', itemId);
  },

  /**
   * Get all scans for a specific item number
   * @param {string} itemNumber - Item number (e.g., "MCH001")
   * @returns {Array} Scans for the item
   */
  async getByItemNumber(itemNumber) {
    const db = await initScansDB();
    return await db.getAllFromIndex(STORE_NAME, 'itemNumber', itemNumber);
  },

  /**
   * Get all scans by a specific user
   * @param {string} username - Username who performed the scan
   * @returns {Array} Scans by the user
   */
  async getByUser(username) {
    const db = await initScansDB();
    return await db.getAllFromIndex(STORE_NAME, 'scannedBy', username);
  },

  /**
   * Get scans by action type
   * @param {string} action - Action type ('check-in', 'check-out')
   * @returns {Array} Scans with specific action
   */
  async getByAction(action) {
    const db = await initScansDB();
    return await db.getAllFromIndex(STORE_NAME, 'action', action);
  },

  /**
   * Get scans by item type
   * @param {string} type - Item type ('machine', 'employee', 'tool', 'tipper')
   * @returns {Array} Scans for items of that type
   */
  async getByType(type) {
    const db = await initScansDB();
    return await db.getAllFromIndex(STORE_NAME, 'type', type);
  },

  /**
   * Get recent scans (sorted by timestamp, newest first)
   * @param {number} limit - Maximum number of scans to return
   * @returns {Array} Recent scans
   */
  async getRecent(limit = 100) {
    const scans = await this.getAll();
    return scans
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, limit);
  },

  /**
   * Get scans within a date range
   * @param {Date|string} startDate - Start date
   * @param {Date|string} endDate - End date
   * @returns {Array} Scans within the date range
   */
  async getByDateRange(startDate, endDate) {
    const scans = await this.getAll();
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    return scans.filter(scan => {
      const scanTime = new Date(scan.timestamp).getTime();
      return scanTime >= start && scanTime <= end;
    });
  },

  /**
   * Get today's scans
   * @returns {Array} Scans from today
   */
  async getToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await this.getByDateRange(today, tomorrow);
  },

  /**
   * Get scan statistics
   * @returns {Object} Statistics about scans
   */
  async getStatistics() {
    const scans = await this.getAll();
    const today = await this.getToday();

    // Count by action
    const checkIns = scans.filter(s => s.action === 'check-in').length;
    const checkOuts = scans.filter(s => s.action === 'check-out').length;

    // Count by type
    const machineScans = scans.filter(s => s.type === 'machine').length;
    const employeeScans = scans.filter(s => s.type === 'employee').length;
    const toolScans = scans.filter(s => s.type === 'tool').length;
    const tipperScans = scans.filter(s => s.type === 'tipper').length;

    // Get unique users
    const uniqueUsers = [...new Set(scans.map(s => s.scannedBy))];

    return {
      total: scans.length,
      today: today.length,
      checkIns,
      checkOuts,
      byType: {
        machine: machineScans,
        employee: employeeScans,
        tool: toolScans,
        tipper: tipperScans,
      },
      uniqueUsers: uniqueUsers.length,
      usersList: uniqueUsers,
    };
  },

  /**
   * Delete a scan
   * @param {number} id - Scan ID
   * @returns {boolean} Success status
   */
  async delete(id) {
    const db = await initScansDB();
    await db.delete(STORE_NAME, id);
    return true;
  },

  /**
   * Delete all scans (use with caution!)
   * @returns {boolean} Success status
   */
  async clear() {
    const db = await initScansDB();
    await db.clear(STORE_NAME);
    return true;
  },

  /**
   * Count total scans
   * @returns {number} Total number of scans
   */
  async count() {
    const db = await initScansDB();
    return await db.count(STORE_NAME);
  },

  /**
   * Export all scans to JSON
   * @returns {string} JSON string of all scans
   */
  async exportToJSON() {
    const scans = await this.getAll();
    return JSON.stringify(scans, null, 2);
  },

  /**
   * Import scans from JSON
   * @param {string} jsonString - JSON string of scans
   * @returns {Object} Result with success status and message
   */
  async importFromJSON(jsonString) {
    try {
      const scans = JSON.parse(jsonString);
      const db = await initScansDB();

      // Clear existing data
      await this.clear();

      // Add all scans
      for (const scan of scans) {
        await db.add(STORE_NAME, scan);
      }

      return { success: true, message: `Imported ${scans.length} scans` };
    } catch (error) {
      return { success: false, message: `Import failed: ${error.message}` };
    }
  },
};

export default scansDB;
