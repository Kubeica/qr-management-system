/**
 * useOfflineSync Hook - React hook for offline sync functionality
 */

import { useEffect, useState } from 'react';
import { initNetworkDetection, subscribeToNetworkStatus } from '../services/networkDetection';
import { forceSyncNow, getSyncStatus } from '../services/syncManager';
import { getStorageStats } from '../services/offlineStorage';

export const useOfflineSync = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingItems, setPendingItems] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  useEffect(() => {
    // Initialize network detection
    const cleanup = initNetworkDetection();

    // Subscribe to network status changes
    const unsubscribe = subscribeToNetworkStatus((online) => {
      setIsOnline(online);
    });

    // Listen for sync complete events
    const handleSyncComplete = (event) => {
      setLastSyncTime(new Date());
      updatePendingItems();
    };

    window.addEventListener('syncComplete', handleSyncComplete);

    // Listen for network status changes
    const handleNetworkChange = (event) => {
      setIsOnline(event.detail.isOnline);
    };

    window.addEventListener('networkStatusChange', handleNetworkChange);

    // Update pending items count
    updatePendingItems();

    // Poll sync status every 5 seconds
    const intervalId = setInterval(() => {
      const status = getSyncStatus();
      setIsSyncing(status.isSyncing);
      updatePendingItems();
    }, 5000);

    return () => {
      cleanup();
      unsubscribe();
      window.removeEventListener('syncComplete', handleSyncComplete);
      window.removeEventListener('networkStatusChange', handleNetworkChange);
      clearInterval(intervalId);
    };
  }, []);

  const updatePendingItems = async () => {
    try {
      const stats = await getStorageStats();
      if (stats) {
        const total = stats.syncQueue || 0;
        setPendingItems(total);
      }
    } catch (error) {
      console.error('Error getting pending items:', error);
    }
  };

  const manualSync = async () => {
    if (!isOnline) {
      console.log('Cannot sync while offline');
      return false;
    }

    try {
      setIsSyncing(true);
      await forceSyncNow();
      await updatePendingItems();
      return true;
    } catch (error) {
      console.error('Manual sync failed:', error);
      return false;
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    isOnline,
    isSyncing,
    pendingItems,
    lastSyncTime,
    manualSync,
    refreshPendingItems: updatePendingItems
  };
};

export default useOfflineSync;
