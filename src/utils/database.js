import { openDB } from 'idb';

const DB_NAME = 'qr-management-system';
const DB_VERSION = 1;

// Initialize the database
export const initDB = async () => {
  const db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, newVersion, transaction) {
      // Create object stores if they don't exist

      // Users store
      if (!db.objectStoreNames.contains('users')) {
        const userStore = db.createObjectStore('users', { keyPath: 'id', autoIncrement: true });
        userStore.createIndex('username', 'username', { unique: true });
        userStore.createIndex('email', 'email', { unique: false });
      }

      // Items store
      if (!db.objectStoreNames.contains('items')) {
        const itemStore = db.createObjectStore('items', { keyPath: 'id', autoIncrement: true });
        itemStore.createIndex('number', 'number', { unique: true });
        itemStore.createIndex('type', 'type', { unique: false });
        itemStore.createIndex('status', 'status', { unique: false });
      }

      // Scans store
      if (!db.objectStoreNames.contains('scans')) {
        const scanStore = db.createObjectStore('scans', { keyPath: 'id', autoIncrement: true });
        scanStore.createIndex('timestamp', 'timestamp', { unique: false });
        scanStore.createIndex('itemId', 'itemId', { unique: false });
        scanStore.createIndex('scannedBy', 'scannedBy', { unique: false });
      }

      // Work Hours store
      if (!db.objectStoreNames.contains('workHours')) {
        const workHoursStore = db.createObjectStore('workHours', { keyPath: 'id', autoIncrement: true });
        workHoursStore.createIndex('timestamp', 'timestamp', { unique: false });
        workHoursStore.createIndex('itemId', 'itemId', { unique: false });
      }

      // Tipper Loads store
      if (!db.objectStoreNames.contains('tipperLoads')) {
        const tipperLoadsStore = db.createObjectStore('tipperLoads', { keyPath: 'id', autoIncrement: true });
        tipperLoadsStore.createIndex('timestamp', 'timestamp', { unique: false });
        tipperLoadsStore.createIndex('tipperId', 'tipperId', { unique: false });
      }

      // Audit Logs store
      if (!db.objectStoreNames.contains('auditLogs')) {
        const auditLogsStore = db.createObjectStore('auditLogs', { keyPath: 'id', autoIncrement: true });
        auditLogsStore.createIndex('timestamp', 'timestamp', { unique: false });
        auditLogsStore.createIndex('userId', 'userId', { unique: false });
        auditLogsStore.createIndex('action', 'action', { unique: false });
      }

      // Settings store (single record)
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' });
      }

      // Session store
      if (!db.objectStoreNames.contains('sessions')) {
        const sessionStore = db.createObjectStore('sessions', { keyPath: 'userId' });
        sessionStore.createIndex('lastActivity', 'lastActivity', { unique: false });
      }
    },
  });

  return db;
};

// Generic CRUD operations
export const dbOperations = {
  // GET ALL
  async getAll(storeName) {
    const db = await initDB();
    return await db.getAll(storeName);
  },

  // GET BY ID
  async getById(storeName, id) {
    const db = await initDB();
    return await db.get(storeName, id);
  },

  // GET BY INDEX
  async getByIndex(storeName, indexName, value) {
    const db = await initDB();
    return await db.getAllFromIndex(storeName, indexName, value);
  },

  // ADD (auto-increment ID)
  async add(storeName, data) {
    const db = await initDB();
    const id = await db.add(storeName, data);
    return { ...data, id };
  },

  // PUT (update or insert)
  async put(storeName, data) {
    const db = await initDB();
    await db.put(storeName, data);
    return data;
  },

  // DELETE
  async delete(storeName, id) {
    const db = await initDB();
    await db.delete(storeName, id);
    return true;
  },

  // CLEAR ALL
  async clear(storeName) {
    const db = await initDB();
    await db.clear(storeName);
    return true;
  },

  // COUNT
  async count(storeName) {
    const db = await initDB();
    return await db.count(storeName);
  },
};

// ===== USERS =====
export const usersDB = {
  async getAll() {
    return await dbOperations.getAll('users');
  },

  async getById(id) {
    return await dbOperations.getById('users', id);
  },

  async getByUsername(username) {
    const users = await dbOperations.getByIndex('users', 'username', username);
    return users[0];
  },

  async add(user) {
    return await dbOperations.add('users', user);
  },

  async update(user) {
    return await dbOperations.put('users', user);
  },

  async delete(id) {
    return await dbOperations.delete('users', id);
  },

  async authenticate(username, password) {
    const user = await this.getByUsername(username);
    if (user && user.password === password) {
      return user;
    }
    return null;
  },
};

// ===== ITEMS =====
export const itemsDB = {
  async getAll() {
    return await dbOperations.getAll('items');
  },

  async getById(id) {
    return await dbOperations.getById('items', id);
  },

  async getByNumber(number) {
    const items = await dbOperations.getByIndex('items', 'number', number);
    return items[0];
  },

  async getByType(type) {
    return await dbOperations.getByIndex('items', 'type', type);
  },

  async getByStatus(status) {
    return await dbOperations.getByIndex('items', 'status', status);
  },

  async add(item) {
    return await dbOperations.add('items', item);
  },

  async update(item) {
    return await dbOperations.put('items', item);
  },

  async delete(id) {
    return await dbOperations.delete('items', id);
  },
};

// ===== SCANS =====
export const scansDB = {
  async getAll() {
    return await dbOperations.getAll('scans');
  },

  async getById(id) {
    return await dbOperations.getById('scans', id);
  },

  async getByItemId(itemId) {
    return await dbOperations.getByIndex('scans', 'itemId', itemId);
  },

  async getByUser(username) {
    return await dbOperations.getByIndex('scans', 'scannedBy', username);
  },

  async add(scan) {
    return await dbOperations.add('scans', scan);
  },

  async delete(id) {
    return await dbOperations.delete('scans', id);
  },

  async getRecent(limit = 100) {
    const scans = await this.getAll();
    return scans.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, limit);
  },
};

// ===== WORK HOURS =====
export const workHoursDB = {
  async getAll() {
    return await dbOperations.getAll('workHours');
  },

  async getById(id) {
    return await dbOperations.getById('workHours', id);
  },

  async getByItemId(itemId) {
    return await dbOperations.getByIndex('workHours', 'itemId', itemId);
  },

  async add(workHour) {
    return await dbOperations.add('workHours', workHour);
  },

  async update(workHour) {
    return await dbOperations.put('workHours', workHour);
  },

  async delete(id) {
    return await dbOperations.delete('workHours', id);
  },
};

// ===== TIPPER LOADS =====
export const tipperLoadsDB = {
  async getAll() {
    return await dbOperations.getAll('tipperLoads');
  },

  async getById(id) {
    return await dbOperations.getById('tipperLoads', id);
  },

  async getByTipperId(tipperId) {
    return await dbOperations.getByIndex('tipperLoads', 'tipperId', tipperId);
  },

  async add(tipperLoad) {
    return await dbOperations.add('tipperLoads', tipperLoad);
  },

  async update(tipperLoad) {
    return await dbOperations.put('tipperLoads', tipperLoad);
  },

  async delete(id) {
    return await dbOperations.delete('tipperLoads', id);
  },
};

// ===== AUDIT LOGS =====
export const auditLogsDB = {
  async getAll() {
    return await dbOperations.getAll('auditLogs');
  },

  async getById(id) {
    return await dbOperations.getById('auditLogs', id);
  },

  async getByUser(userId) {
    return await dbOperations.getByIndex('auditLogs', 'userId', userId);
  },

  async getByAction(action) {
    return await dbOperations.getByIndex('auditLogs', 'action', action);
  },

  async add(auditLog) {
    return await dbOperations.add('auditLogs', auditLog);
  },

  async delete(id) {
    return await dbOperations.delete('auditLogs', id);
  },

  async getRecent(limit = 100) {
    const logs = await this.getAll();
    return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, limit);
  },
};

// ===== SETTINGS =====
export const settingsDB = {
  async get() {
    const db = await initDB();
    const settings = await db.get('settings', 'app-settings');
    if (!settings) {
      // Return default settings if none exist
      return {
        id: 'app-settings',
        requireOriginDestination: false,
        defaultTipperLoadUnit: 'tons',
        language: 'en',
        darkMode: false,
      };
    }
    return settings;
  },

  async save(settings) {
    const db = await initDB();
    await db.put('settings', { ...settings, id: 'app-settings' });
    return settings;
  },

  async update(updates) {
    const current = await this.get();
    const updated = { ...current, ...updates };
    return await this.save(updated);
  },
};

// ===== SESSIONS =====
export const sessionsDB = {
  async get(userId) {
    return await dbOperations.getById('sessions', userId);
  },

  async save(session) {
    return await dbOperations.put('sessions', session);
  },

  async delete(userId) {
    return await dbOperations.delete('sessions', userId);
  },

  async clear() {
    return await dbOperations.clear('sessions');
  },
};

// ===== DATA SYNC =====
export const dataSync = {
  // Load all data from database
  async loadAll() {
    const [users, items, scans, workHours, tipperLoads, auditLogs, settings] = await Promise.all([
      usersDB.getAll(),
      itemsDB.getAll(),
      scansDB.getAll(),
      workHoursDB.getAll(),
      tipperLoadsDB.getAll(),
      auditLogsDB.getAll(),
      settingsDB.get(),
    ]);

    return {
      users,
      items,
      scans,
      workHours,
      tipperLoads,
      auditLogs,
      settings,
    };
  },

  // Save all data to database
  async saveAll(data) {
    const db = await initDB();
    const tx = db.transaction(
      ['users', 'items', 'scans', 'workHours', 'tipperLoads', 'auditLogs', 'settings'],
      'readwrite'
    );

    // Clear existing data
    await Promise.all([
      tx.objectStore('users').clear(),
      tx.objectStore('items').clear(),
      tx.objectStore('scans').clear(),
      tx.objectStore('workHours').clear(),
      tx.objectStore('tipperLoads').clear(),
      tx.objectStore('auditLogs').clear(),
    ]);

    // Add new data
    const promises = [];

    if (data.users) {
      data.users.forEach(user => promises.push(tx.objectStore('users').add(user)));
    }
    if (data.items) {
      data.items.forEach(item => promises.push(tx.objectStore('items').add(item)));
    }
    if (data.scans) {
      data.scans.forEach(scan => promises.push(tx.objectStore('scans').add(scan)));
    }
    if (data.workHours) {
      data.workHours.forEach(wh => promises.push(tx.objectStore('workHours').add(wh)));
    }
    if (data.tipperLoads) {
      data.tipperLoads.forEach(tl => promises.push(tx.objectStore('tipperLoads').add(tl)));
    }
    if (data.auditLogs) {
      data.auditLogs.forEach(log => promises.push(tx.objectStore('auditLogs').add(log)));
    }
    if (data.settings) {
      promises.push(tx.objectStore('settings').put({ ...data.settings, id: 'app-settings' }));
    }

    await Promise.all(promises);
    await tx.done;

    return true;
  },

  // Initialize database with default data if empty
  async initializeWithDefaults(defaultData) {
    const userCount = await dbOperations.count('users');

    if (userCount === 0) {
      // Database is empty, populate with default data
      await this.saveAll(defaultData);
      return true;
    }

    return false;
  },

  // Export database to JSON
  async exportToJSON() {
    const data = await this.loadAll();
    return JSON.stringify(data, null, 2);
  },

  // Import database from JSON
  async importFromJSON(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      await this.saveAll(data);
      return { success: true, message: 'Data imported successfully' };
    } catch (error) {
      return { success: false, message: `Import failed: ${error.message}` };
    }
  },

  // Clear all data
  async clearAll() {
    await Promise.all([
      dbOperations.clear('users'),
      dbOperations.clear('items'),
      dbOperations.clear('scans'),
      dbOperations.clear('workHours'),
      dbOperations.clear('tipperLoads'),
      dbOperations.clear('auditLogs'),
      dbOperations.clear('sessions'),
    ]);
    return true;
  },
};

// ===== DATABASE INFO =====
export const getDatabaseInfo = async () => {
  const [userCount, itemCount, scanCount, workHourCount, tipperLoadCount, auditLogCount] = await Promise.all([
    dbOperations.count('users'),
    dbOperations.count('items'),
    dbOperations.count('scans'),
    dbOperations.count('workHours'),
    dbOperations.count('tipperLoads'),
    dbOperations.count('auditLogs'),
  ]);

  return {
    name: DB_NAME,
    version: DB_VERSION,
    counts: {
      users: userCount,
      items: itemCount,
      scans: scanCount,
      workHours: workHourCount,
      tipperLoads: tipperLoadCount,
      auditLogs: auditLogCount,
    },
  };
};
