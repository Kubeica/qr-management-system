/**
 * Sync Manager - Handles synchronization between offline storage and server
 */

import {
  getSyncQueue,
  removeFromSyncQueue,
  incrementRetryCount,
  getUnsyncedData,
  markAsSynced
} from './offlineStorage';
import api from './api';

const MAX_RETRY_COUNT = 3;
const SYNC_INTERVAL = 30000; // 30 seconds

let syncIntervalId = null;
let isSyncing = false;

/**
 * Sync a single queue item to the server
 */
const syncQueueItem = async (queueItem) => {
  const { id, type, action, data, timestamp } = queueItem;

  try {
    let response;

    // Preserve the original timestamp
    const dataWithTimestamp = {
      ...data,
      created_at: timestamp,
      updated_at: timestamp
    };

    switch (action) {
      case 'create':
        response = await api.post(`/${type}`, dataWithTimestamp);
        break;
      case 'update':
        response = await api.put(`/${type}/${data.id}`, dataWithTimestamp);
        break;
      case 'delete':
        response = await api.delete(`/${type}/${data.id}`);
        break;
      default:
        console.error('Unknown action:', action);
        return false;
    }

    if (response && response.data) {
      console.log(`Successfully synced ${type} ${action}:`, response.data);
      await removeFromSyncQueue(id);

      // Mark the item as synced in the respective table
      if (data.id) {
        await markAsSynced(type, data.id);
      }

      return true;
    }

    return false;
  } catch (error) {
    console.error(`Error syncing ${type} ${action}:`, error);

    // Increment retry count
    await incrementRetryCount(id);

    // If max retries exceeded, remove from queue (you may want to log this)
    if (queueItem.retryCount >= MAX_RETRY_COUNT) {
      console.error(`Max retries exceeded for queue item ${id}. Removing from queue.`);
      await removeFromSyncQueue(id);
    }

    return false;
  }
};

/**
 * Sync all items in the queue
 */
export const syncAll = async () => {
  if (isSyncing) {
    console.log('Sync already in progress, skipping...');
    return;
  }

  if (!navigator.onLine) {
    console.log('Device is offline, skipping sync');
    return;
  }

  isSyncing = true;
  console.log('Starting sync...');

  try {
    const queue = await getSyncQueue();

    if (queue.length === 0) {
      console.log('Sync queue is empty');
      isSyncing = false;
      return;
    }

    console.log(`Syncing ${queue.length} items...`);

    let successCount = 0;
    let failCount = 0;

    // Process queue items sequentially to maintain order
    for (const item of queue) {
      const success = await syncQueueItem(item);
      if (success) {
        successCount++;
      } else {
        failCount++;
      }
    }

    console.log(`Sync complete. Success: ${successCount}, Failed: ${failCount}`);

    // Trigger a custom event that components can listen to
    window.dispatchEvent(new CustomEvent('syncComplete', {
      detail: { successCount, failCount, total: queue.length }
    }));

  } catch (error) {
    console.error('Error during sync:', error);
  } finally {
    isSyncing = false;
  }
};

/**
 * Start automatic sync on interval
 */
export const startAutoSync = (interval = SYNC_INTERVAL) => {
  if (syncIntervalId) {
    console.log('Auto-sync already running');
    return;
  }

  console.log(`Starting auto-sync with ${interval}ms interval`);

  // Run initial sync
  syncAll();

  // Set up interval
  syncIntervalId = setInterval(() => {
    syncAll();
  }, interval);
};

/**
 * Stop automatic sync
 */
export const stopAutoSync = () => {
  if (syncIntervalId) {
    clearInterval(syncIntervalId);
    syncIntervalId = null;
    console.log('Auto-sync stopped');
  }
};

/**
 * Force immediate sync
 */
export const forceSyncNow = async () => {
  console.log('Force sync triggered');
  await syncAll();
};

/**
 * Check sync status
 */
export const getSyncStatus = () => {
  return {
    isSyncing,
    autoSyncEnabled: syncIntervalId !== null,
    isOnline: navigator.onLine
  };
};

/**
 * Sync specific data type
 */
export const syncDataType = async (dataType) => {
  if (!navigator.onLine) {
    console.log('Device is offline, cannot sync');
    return false;
  }

  try {
    const unsyncedData = await getUnsyncedData(dataType);

    if (unsyncedData.length === 0) {
      console.log(`No unsynced ${dataType} to sync`);
      return true;
    }

    console.log(`Syncing ${unsyncedData.length} ${dataType} items...`);

    for (const item of unsyncedData) {
      try {
        const response = await api.post(`/${dataType}`, item);
        if (response && response.data) {
          await markAsSynced(dataType, item.id);
          console.log(`Synced ${dataType}:`, item.id);
        }
      } catch (error) {
        console.error(`Error syncing ${dataType} item:`, error);
      }
    }

    return true;
  } catch (error) {
    console.error(`Error syncing ${dataType}:`, error);
    return false;
  }
};

export default {
  syncAll,
  startAutoSync,
  stopAutoSync,
  forceSyncNow,
  getSyncStatus,
  syncDataType
};
