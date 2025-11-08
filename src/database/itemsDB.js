/**
 * ITEMS DATABASE
 * Stores all items: machines, employees, tools, and tippers
 */

import { openDB } from 'idb';

const DB_NAME = 'qr-items-db';
const DB_VERSION = 1;
const STORE_NAME = 'items';

// Initialize the items database
const initItemsDB = async () => {
  return await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });

        // Create indexes for fast queries
        store.createIndex('number', 'number', { unique: true });
        store.createIndex('type', 'type');
        store.createIndex('status', 'status');
        store.createIndex('name', 'name');
      }
    },
  });
};

// Items database operations
export const itemsDB = {
  /**
   * Add a new item
   * @param {Object} item - Item data
   * @returns {Object} The created item with ID
   */
  async add(item) {
    const db = await initItemsDB();

    // Check if item number already exists
    const existing = await this.getByNumber(item.number);
    if (existing) {
      throw new Error(`Item number "${item.number}" already exists`);
    }

    const id = await db.add(STORE_NAME, {
      ...item,
      createdAt: new Date().toISOString(),
    });
    return { ...item, id };
  },

  /**
   * Get all items
   * @returns {Array} All item records
   */
  async getAll() {
    const db = await initItemsDB();
    return await db.getAll(STORE_NAME);
  },

  /**
   * Get item by ID
   * @param {number} id - Item ID
   * @returns {Object|undefined} Item record
   */
  async getById(id) {
    const db = await initItemsDB();
    return await db.get(STORE_NAME, id);
  },

  /**
   * Get item by item number (e.g., "MCH001", "EMP001")
   * @param {string} number - Item number
   * @returns {Object|undefined} Item record
   */
  async getByNumber(number) {
    const db = await initItemsDB();
    const items = await db.getAllFromIndex(STORE_NAME, 'number', number);
    return items[0];
  },

  /**
   * Get items by type
   * @param {string} type - Item type ('machine', 'employee', 'tool', 'tipper')
   * @returns {Array} Items of that type
   */
  async getByType(type) {
    const db = await initItemsDB();
    return await db.getAllFromIndex(STORE_NAME, 'type', type);
  },

  /**
   * Get items by status
   * @param {string} status - Item status ('active', 'inactive', 'maintenance')
   * @returns {Array} Items with that status
   */
  async getByStatus(status) {
    const db = await initItemsDB();
    return await db.getAllFromIndex(STORE_NAME, 'status', status);
  },

  /**
   * Get all machines
   * @returns {Array} Machine items
   */
  async getMachines() {
    return await this.getByType('machine');
  },

  /**
   * Get all employees
   * @returns {Array} Employee items
   */
  async getEmployees() {
    return await this.getByType('employee');
  },

  /**
   * Get all tools
   * @returns {Array} Tool items
   */
  async getTools() {
    return await this.getByType('tool');
  },

  /**
   * Get all tippers
   * @returns {Array} Tipper items
   */
  async getTippers() {
    return await this.getByType('tipper');
  },

  /**
   * Get all active items
   * @returns {Array} Active items
   */
  async getActive() {
    return await this.getByStatus('active');
  },

  /**
   * Get all inactive items
   * @returns {Array} Inactive items
   */
  async getInactive() {
    return await this.getByStatus('inactive');
  },

  /**
   * Get items in maintenance
   * @returns {Array} Items in maintenance
   */
  async getInMaintenance() {
    return await this.getByStatus('maintenance');
  },

  /**
   * Search items by name
   * @param {string} searchTerm - Search term
   * @returns {Array} Items matching the search
   */
  async searchByName(searchTerm) {
    const items = await this.getAll();
    const lowerSearch = searchTerm.toLowerCase();
    return items.filter(item =>
      item.name.toLowerCase().includes(lowerSearch)
    );
  },

  /**
   * Update item information
   * @param {Object} item - Item object with updated data (must include id)
   * @returns {Object} Updated item
   */
  async update(item) {
    if (!item.id) {
      throw new Error('Item ID is required for update');
    }

    const db = await initItemsDB();

    // Check if item number is being changed and if it's available
    const existing = await this.getById(item.id);
    if (existing && existing.number !== item.number) {
      const numberCheck = await this.getByNumber(item.number);
      if (numberCheck && numberCheck.id !== item.id) {
        throw new Error(`Item number "${item.number}" is already taken`);
      }
    }

    await db.put(STORE_NAME, {
      ...item,
      updatedAt: new Date().toISOString(),
    });
    return item;
  },

  /**
   * Update item status
   * @param {number} itemId - Item ID
   * @param {string} newStatus - New status ('active', 'inactive', 'maintenance')
   * @returns {Object} Updated item
   */
  async updateStatus(itemId, newStatus) {
    const item = await this.getById(itemId);
    if (!item) {
      throw new Error('Item not found');
    }

    return await this.update({
      ...item,
      status: newStatus,
    });
  },

  /**
   * Update item location
   * @param {number} itemId - Item ID
   * @param {string} newLocation - New location
   * @returns {Object} Updated item
   */
  async updateLocation(itemId, newLocation) {
    const item = await this.getById(itemId);
    if (!item) {
      throw new Error('Item not found');
    }

    return await this.update({
      ...item,
      location: newLocation,
    });
  },

  /**
   * Update item rates
   * @param {number} itemId - Item ID
   * @param {Object} rates - { hourlyRate?, pricePerLoad? }
   * @returns {Object} Updated item
   */
  async updateRates(itemId, rates) {
    const item = await this.getById(itemId);
    if (!item) {
      throw new Error('Item not found');
    }

    return await this.update({
      ...item,
      ...rates,
    });
  },

  /**
   * Delete an item
   * @param {number} id - Item ID
   * @returns {boolean} Success status
   */
  async delete(id) {
    const db = await initItemsDB();
    await db.delete(STORE_NAME, id);
    return true;
  },

  /**
   * Check if item number exists
   * @param {string} number - Item number to check
   * @returns {boolean} True if exists, false otherwise
   */
  async numberExists(number) {
    const item = await this.getByNumber(number);
    return !!item;
  },

  /**
   * Get item statistics
   * @returns {Object} Statistics about items
   */
  async getStatistics() {
    const items = await this.getAll();

    const machines = items.filter(i => i.type === 'machine');
    const employees = items.filter(i => i.type === 'employee');
    const tools = items.filter(i => i.type === 'tool');
    const tippers = items.filter(i => i.type === 'tipper');

    const active = items.filter(i => i.status === 'active');
    const inactive = items.filter(i => i.status === 'inactive');
    const maintenance = items.filter(i => i.status === 'maintenance');

    return {
      total: items.length,
      byType: {
        machine: machines.length,
        employee: employees.length,
        tool: tools.length,
        tipper: tippers.length,
      },
      byStatus: {
        active: active.length,
        inactive: inactive.length,
        maintenance: maintenance.length,
      },
    };
  },

  /**
   * Clear all items (use with caution!)
   * @returns {boolean} Success status
   */
  async clear() {
    const db = await initItemsDB();
    await db.clear(STORE_NAME);
    return true;
  },

  /**
   * Count total items
   * @returns {number} Total number of items
   */
  async count() {
    const db = await initItemsDB();
    return await db.count(STORE_NAME);
  },

  /**
   * Export all items to JSON
   * @returns {string} JSON string of all items
   */
  async exportToJSON() {
    const items = await this.getAll();
    return JSON.stringify(items, null, 2);
  },

  /**
   * Import items from JSON
   * @param {string} jsonString - JSON string of items
   * @param {boolean} clearExisting - Clear existing items before import
   * @returns {Object} Result with success status and message
   */
  async importFromJSON(jsonString, clearExisting = false) {
    try {
      const items = JSON.parse(jsonString);
      const db = await initItemsDB();

      if (clearExisting) {
        await this.clear();
      }

      // Add all items
      let imported = 0;
      let skipped = 0;

      for (const item of items) {
        try {
          await db.add(STORE_NAME, item);
          imported++;
        } catch (error) {
          // Skip if item number already exists
          skipped++;
        }
      }

      return {
        success: true,
        message: `Imported ${imported} items, skipped ${skipped} duplicates`,
      };
    } catch (error) {
      return { success: false, message: `Import failed: ${error.message}` };
    }
  },

  /**
   * Initialize with default items
   * @param {Array} defaultItems - Array of default items
   * @returns {boolean} Success status
   */
  async initializeWithDefaults(defaultItems) {
    const count = await this.count();

    if (count === 0 && defaultItems && defaultItems.length > 0) {
      const db = await initItemsDB();
      for (const item of defaultItems) {
        await db.add(STORE_NAME, item);
      }
      return true;
    }

    return false;
  },
};

export default itemsDB;
