/**
 * Network Detection Service - Monitors network status and triggers sync
 */

import { syncAll, startAutoSync, stopAutoSync } from './syncManager';

let isOnline = navigator.onLine;
let networkStatusCallbacks = [];

/**
 * Initialize network detection
 */
export const initNetworkDetection = () => {
  console.log('Initializing network detection...');
  console.log('Initial network status:', isOnline ? 'ONLINE' : 'OFFLINE');

  // Listen for online event
  window.addEventListener('online', handleOnline);

  // Listen for offline event
  window.addEventListener('offline', handleOffline);

  // Start auto-sync if online
  if (isOnline) {
    startAutoSync();
  }

  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
};

/**
 * Handle online event
 */
const handleOnline = () => {
  console.log('🟢 Device came ONLINE');
  isOnline = true;

  // Trigger custom event
  window.dispatchEvent(new CustomEvent('networkStatusChange', {
    detail: { isOnline: true }
  }));

  // Notify callbacks
  networkStatusCallbacks.forEach(callback => callback(true));

  // Start auto-sync
  startAutoSync();

  // Immediately sync queued data
  setTimeout(() => {
    syncAll();
  }, 1000); // Give a second for network to stabilize
};

/**
 * Handle offline event
 */
const handleOffline = () => {
  console.log('🔴 Device went OFFLINE');
  isOnline = false;

  // Trigger custom event
  window.dispatchEvent(new CustomEvent('networkStatusChange', {
    detail: { isOnline: false }
  }));

  // Notify callbacks
  networkStatusCallbacks.forEach(callback => callback(false));

  // Stop auto-sync
  stopAutoSync();
};

/**
 * Get current network status
 */
export const getNetworkStatus = () => {
  return navigator.onLine;
};

/**
 * Subscribe to network status changes
 */
export const subscribeToNetworkStatus = (callback) => {
  networkStatusCallbacks.push(callback);

  // Return unsubscribe function
  return () => {
    networkStatusCallbacks = networkStatusCallbacks.filter(cb => cb !== callback);
  };
};

/**
 * Check if device is online
 */
export const isDeviceOnline = () => {
  return isOnline;
};

/**
 * Ping server to check connectivity
 */
export const checkServerConnectivity = async (serverUrl = process.env.REACT_APP_API_URL || 'http://localhost:8000') => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

    const response = await fetch(`${serverUrl}/api/ping`, {
      method: 'GET',
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    return response.ok;
  } catch (error) {
    console.error('Server connectivity check failed:', error);
    return false;
  }
};

export default {
  initNetworkDetection,
  getNetworkStatus,
  subscribeToNetworkStatus,
  isDeviceOnline,
  checkServerConnectivity
};
