/**
 * Offline Storage Service - Using IndexedDB for offline data persistence
 */

import Dexie from 'dexie';

// Initialize Dexie database
const db = new Dexie('QRSystemDB');

// Define database schema
db.version(1).stores({
  users: 'id, username, email, role, synced',
  items: 'id, name, description, qr_code, synced',
  scans: 'id, item_id, user_id, timestamp, synced',
  workHours: 'id, user_id, clock_in, clock_out, synced',
  tipperLoads: 'id, user_id, load_number, timestamp, synced',
  syncQueue: '++id, type, action, data, timestamp, retryCount'
});

/**
 * Generic function to save data to IndexedDB
 */
export const saveToOfflineStorage = async (tableName, data) => {
  try {
    await db[tableName].put({ ...data, synced: false });
    console.log(`Saved to offline storage: ${tableName}`, data);
    return true;
  } catch (error) {
    console.error(`Error saving to offline storage: ${tableName}`, error);
    return false;
  }
};

/**
 * Generic function to get all data from a table
 */
export const getFromOfflineStorage = async (tableName) => {
  try {
    const data = await db[tableName].toArray();
    return data;
  } catch (error) {
    console.error(`Error getting from offline storage: ${tableName}`, error);
    return [];
  }
};

/**
 * Get unsynced data from a table
 */
export const getUnsyncedData = async (tableName) => {
  try {
    const data = await db[tableName].where('synced').equals(false).toArray();
    return data;
  } catch (error) {
    console.error(`Error getting unsynced data: ${tableName}`, error);
    return [];
  }
};

/**
 * Mark data as synced
 */
export const markAsSynced = async (tableName, id) => {
  try {
    await db[tableName].update(id, { synced: true });
    return true;
  } catch (error) {
    console.error(`Error marking as synced: ${tableName}`, error);
    return false;
  }
};

/**
 * Add item to sync queue
 */
export const addToSyncQueue = async (type, action, data, originalTimestamp) => {
  try {
    const queueItem = {
      type,        // 'users', 'items', 'scans', etc.
      action,      // 'create', 'update', 'delete'
      data,        // The actual data to sync
      timestamp: originalTimestamp || new Date().toISOString(),
      retryCount: 0
    };

    await db.syncQueue.add(queueItem);
    console.log('Added to sync queue:', queueItem);
    return true;
  } catch (error) {
    console.error('Error adding to sync queue:', error);
    return false;
  }
};

/**
 * Get all items from sync queue
 */
export const getSyncQueue = async () => {
  try {
    const queue = await db.syncQueue.toArray();
    return queue;
  } catch (error) {
    console.error('Error getting sync queue:', error);
    return [];
  }
};

/**
 * Remove item from sync queue
 */
export const removeFromSyncQueue = async (id) => {
  try {
    await db.syncQueue.delete(id);
    return true;
  } catch (error) {
    console.error('Error removing from sync queue:', error);
    return false;
  }
};

/**
 * Increment retry count for a sync queue item
 */
export const incrementRetryCount = async (id) => {
  try {
    const item = await db.syncQueue.get(id);
    if (item) {
      await db.syncQueue.update(id, { retryCount: item.retryCount + 1 });
    }
    return true;
  } catch (error) {
    console.error('Error incrementing retry count:', error);
    return false;
  }
};

/**
 * Clear all data (for testing or reset)
 */
export const clearOfflineStorage = async () => {
  try {
    await db.delete();
    await db.open();
    console.log('Offline storage cleared');
    return true;
  } catch (error) {
    console.error('Error clearing offline storage:', error);
    return false;
  }
};

/**
 * Get storage statistics
 */
export const getStorageStats = async () => {
  try {
    const stats = {
      users: await db.users.count(),
      items: await db.items.count(),
      scans: await db.scans.count(),
      workHours: await db.workHours.count(),
      tipperLoads: await db.tipperLoads.count(),
      syncQueue: await db.syncQueue.count(),
      unsyncedUsers: await db.users.where('synced').equals(false).count(),
      unsyncedItems: await db.items.where('synced').equals(false).count(),
      unsyncedScans: await db.scans.where('synced').equals(false).count(),
      unsyncedWorkHours: await db.workHours.where('synced').equals(false).count(),
      unsyncedTipperLoads: await db.tipperLoads.where('synced').equals(false).count(),
    };
    return stats;
  } catch (error) {
    console.error('Error getting storage stats:', error);
    return null;
  }
};

export default {
  db,
  saveToOfflineStorage,
  getFromOfflineStorage,
  getUnsyncedData,
  markAsSynced,
  addToSyncQueue,
  getSyncQueue,
  removeFromSyncQueue,
  incrementRetryCount,
  clearOfflineStorage,
  getStorageStats
};
