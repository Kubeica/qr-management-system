/**
 * TIPPER LOADS DATABASE
 * Tracks tipper load records with quantity, origin, destination, and pricing
 */

import { openDB } from 'idb';

const DB_NAME = 'qr-tipper-loads-db';
const DB_VERSION = 1;
const STORE_NAME = 'tipperLoads';

// Initialize the tipper loads database
const initTipperLoadsDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });

        // Create indexes for fast queries
        store.createIndex('tipperNumber', 'tipperNumber');
        store.createIndex('date', 'date');
        store.createIndex('submittedBy', 'submittedBy');
        store.createIndex('loadType', 'loadType');
        store.createIndex('origin', 'origin');
        store.createIndex('destination', 'destination');
      }
    },
  });
};

// Tipper loads database operations
export const tipperLoadsDB = {
  /**
   * Add a new tipper load entry
   * @param {Object} entry - Tipper load data
   * @returns {Object} The created entry with ID
   */
  async add(entry) {
    const db = await initTipperLoadsDB();
    const id = await db.add(STORE_NAME, {
      ...entry,
      createdAt: new Date().toISOString(),
    });
    return { ...entry, id };
  },

  /**
   * Get all tipper loads
   * @returns {Array} All tipper load records
   */
  async getAll() {
    const db = await initTipperLoadsDB();
    return await db.getAll(STORE_NAME);
  },

  /**
   * Get tipper load entry by ID
   * @param {number} id - Entry ID
   * @returns {Object|undefined} Tipper load record
   */
  async getById(id) {
    const db = await initTipperLoadsDB();
    return await db.get(STORE_NAME, id);
  },

  /**
   * Get tipper loads by tipper number
   * @param {string} tipperNumber - Tipper number
   * @returns {Array} Loads for that tipper
   */
  async getByTipperNumber(tipperNumber) {
    const db = await initTipperLoadsDB();
    return await db.getAllFromIndex(STORE_NAME, 'tipperNumber', tipperNumber);
  },

  /**
   * Get tipper loads by load type
   * @param {string} loadType - Load type
   * @returns {Array} Loads of that type
   */
  async getByLoadType(loadType) {
    const db = await initTipperLoadsDB();
    return await db.getAllFromIndex(STORE_NAME, 'loadType', loadType);
  },

  /**
   * Get tipper loads by origin
   * @param {string} origin - Origin location
   * @returns {Array} Loads from that origin
   */
  async getByOrigin(origin) {
    const db = await initTipperLoadsDB();
    return await db.getAllFromIndex(STORE_NAME, 'origin', origin);
  },

  /**
   * Get tipper loads by destination
   * @param {string} destination - Destination location
   * @returns {Array} Loads to that destination
   */
  async getByDestination(destination) {
    const db = await initTipperLoadsDB();
    return await db.getAllFromIndex(STORE_NAME, 'destination', destination);
  },

  /**
   * Get tipper loads by date range
   * @param {Date|string} startDate - Start date
   * @param {Date|string} endDate - End date
   * @returns {Array} Loads within the date range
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
   * Get today's tipper loads
   * @returns {Array} Loads from today
   */
  async getToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await this.getByDateRange(today, tomorrow);
  },

  /**
   * Get tipper loads by user
   * @param {string} username - Username who submitted
   * @returns {Array} Loads submitted by that user
   */
  async getByUser(username) {
    const db = await initTipperLoadsDB();
    return await db.getAllFromIndex(STORE_NAME, 'submittedBy', username);
  },

  /**
   * Update tipper load entry
   * @param {Object} entry - Entry object with updated data (must include id)
   * @returns {Object} Updated entry
   */
  async update(entry) {
    if (!entry.id) {
      throw new Error('Entry ID is required for update');
    }

    const db = await initTipperLoadsDB();
    await db.put(STORE_NAME, {
      ...entry,
      updatedAt: new Date().toISOString(),
    });
    return entry;
  },

  /**
   * Delete a tipper load entry
   * @param {number} id - Entry ID
   * @returns {boolean} Success status
   */
  async delete(id) {
    const db = await initTipperLoadsDB();
    await db.delete(STORE_NAME, id);
    return true;
  },

  /**
   * Get statistics
   * @returns {Object} Statistics about tipper loads
   */
  async getStatistics() {
    const entries = await this.getAll();
    const today = await this.getToday();

    const totalQuantity = entries.reduce((sum, entry) => sum + entry.quantity, 0);
    const totalCost = entries.reduce((sum, entry) => sum + entry.totalCost, 0);
    const todayQuantity = today.reduce((sum, entry) => sum + entry.quantity, 0);
    const uniqueTippers = [...new Set(entries.map(e => e.tipperNumber))];

    // Count by load type
    const byLoadType = {};
    entries.forEach(entry => {
      byLoadType[entry.loadType] = (byLoadType[entry.loadType] || 0) + 1;
    });

    // Count by destination
    const byDestination = {};
    entries.forEach(entry => {
      byDestination[entry.destination] = (byDestination[entry.destination] || 0) + 1;
    });

    return {
      total: entries.length,
      today: today.length,
      totalQuantity,
      totalCost,
      todayQuantity,
      uniqueTippers: uniqueTippers.length,
      tippersList: uniqueTippers,
      byLoadType,
      byDestination,
    };
  },

  /**
   * Clear all tipper loads (use with caution!)
   * @returns {boolean} Success status
   */
  async clear() {
    const db = await initTipperLoadsDB();
    await db.clear(STORE_NAME);
    return true;
  },

  /**
   * Count total entries
   * @returns {number} Total number of entries
   */
  async count() {
    const db = await initTipperLoadsDB();
    return await db.count(STORE_NAME);
  },

  /**
   * Export all tipper loads to JSON
   * @returns {string} JSON string of all entries
   */
  async exportToJSON() {
    const entries = await this.getAll();
    return JSON.stringify(entries, null, 2);
  },

  /**
   * Import tipper loads from JSON
   * @param {string} jsonString - JSON string of entries
   * @param {boolean} clearExisting - Clear existing entries before import
   * @returns {Object} Result with success status and message
   */
  async importFromJSON(jsonString, clearExisting = false) {
    try {
      const entries = JSON.parse(jsonString);
      const db = await initTipperLoadsDB();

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
        message: `Imported ${imported} tipper loads`,
      };
    } catch (error) {
      return { success: false, message: `Import failed: ${error.message}` };
    }
  },
};

export default tipperLoadsDB;
