/**
 * Offline-First API Wrapper - Handles API calls with offline support
 */

import api from './api';
import { saveToOfflineStorage, addToSyncQueue, getFromOfflineStorage } from './offlineStorage';
import { isDeviceOnline } from './networkDetection';

/**
 * Generate a temporary ID for offline-created items
 */
const generateTempId = () => {
  return `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Offline-first GET request
 */
export const offlineGet = async (endpoint, options = {}) => {
  const { forceOnline = false, cacheName } = options;

  // Try online first if requested or if online
  if (forceOnline || isDeviceOnline()) {
    try {
      const response = await api.get(endpoint);

      // Cache the response if cacheName is provided
      if (cacheName && response.data) {
        const items = Array.isArray(response.data) ? response.data : [response.data];
        for (const item of items) {
          await saveToOfflineStorage(cacheName, item);
        }
      }

      return response;
    } catch (error) {
      console.error(`Error fetching ${endpoint} online:`, error);

      // Fall back to cache if available
      if (cacheName) {
        console.log(`Falling back to offline cache for ${cacheName}`);
        const cachedData = await getFromOfflineStorage(cacheName);
        return { data: cachedData, offline: true };
      }

      throw error;
    }
  }

  // Device is offline, use cache
  if (cacheName) {
    console.log(`Device offline, using cached data for ${cacheName}`);
    const cachedData = await getFromOfflineStorage(cacheName);
    return { data: cachedData, offline: true };
  }

  throw new Error('Device is offline and no cache available');
};

/**
 * Offline-first POST request (Create)
 */
export const offlinePost = async (endpoint, data, options = {}) => {
  const { cacheName, preserveTimestamp = true } = options;
  const timestamp = new Date().toISOString();

  if (isDeviceOnline()) {
    try {
      // Try to post online
      const response = await api.post(endpoint, data);

      // Cache the created item if cacheName provided
      if (cacheName && response.data) {
        await saveToOfflineStorage(cacheName, response.data);
      }

      return response;
    } catch (error) {
      console.error(`Error posting to ${endpoint} online:`, error);
      // Fall through to offline handling
    }
  }

  // Device is offline or online post failed
  console.log(`Saving ${endpoint} data offline and adding to sync queue`);

  // Generate temporary ID
  const tempId = generateTempId();
  const offlineData = {
    ...data,
    id: tempId,
    created_at: timestamp,
    updated_at: timestamp,
    _offline: true
  };

  // Save to offline storage
  if (cacheName) {
    await saveToOfflineStorage(cacheName, offlineData);
  }

  // Add to sync queue
  await addToSyncQueue(
    cacheName,
    'create',
    offlineData,
    preserveTimestamp ? timestamp : null
  );

  // Return offline response
  return {
    data: offlineData,
    offline: true,
    message: 'Data saved offline. Will sync when online.'
  };
};

/**
 * Offline-first PUT request (Update)
 */
export const offlinePut = async (endpoint, data, options = {}) => {
  const { cacheName, preserveTimestamp = true } = options;
  const timestamp = new Date().toISOString();

  if (isDeviceOnline()) {
    try {
      // Try to update online
      const response = await api.put(endpoint, data);

      // Update cache if cacheName provided
      if (cacheName && response.data) {
        await saveToOfflineStorage(cacheName, response.data);
      }

      return response;
    } catch (error) {
      console.error(`Error updating ${endpoint} online:`, error);
      // Fall through to offline handling
    }
  }

  // Device is offline or online update failed
  console.log(`Saving ${endpoint} update offline and adding to sync queue`);

  const offlineData = {
    ...data,
    updated_at: timestamp,
    _offline: true
  };

  // Update offline storage
  if (cacheName && data.id) {
    await saveToOfflineStorage(cacheName, offlineData);
  }

  // Add to sync queue
  await addToSyncQueue(
    cacheName,
    'update',
    offlineData,
    preserveTimestamp ? timestamp : null
  );

  // Return offline response
  return {
    data: offlineData,
    offline: true,
    message: 'Update saved offline. Will sync when online.'
  };
};

/**
 * Offline-first DELETE request
 */
export const offlineDelete = async (endpoint, id, options = {}) => {
  const { cacheName } = options;

  if (isDeviceOnline()) {
    try {
      // Try to delete online
      const response = await api.delete(endpoint);

      // Remove from cache if cacheName provided
      if (cacheName && id) {
        // Note: Dexie's delete method
        const { db } = await import('./offlineStorage');
        await db[cacheName].delete(id);
      }

      return response;
    } catch (error) {
      console.error(`Error deleting ${endpoint} online:`, error);
      // Fall through to offline handling
    }
  }

  // Device is offline or online delete failed
  console.log(`Queuing ${endpoint} deletion for sync`);

  // Add to sync queue
  await addToSyncQueue(
    cacheName,
    'delete',
    { id },
    new Date().toISOString()
  );

  // Mark as deleted in offline storage (soft delete)
  if (cacheName && id) {
    const { db } = await import('./offlineStorage');
    await db[cacheName].update(id, { _deleted: true, synced: false });
  }

  // Return offline response
  return {
    data: { id },
    offline: true,
    message: 'Delete queued offline. Will sync when online.'
  };
};

/**
 * Check if response is from offline cache
 */
export const isOfflineResponse = (response) => {
  return response && response.offline === true;
};

export default {
  get: offlineGet,
  post: offlinePost,
  put: offlinePut,
  delete: offlineDelete,
  isOfflineResponse
};
