/**
 * OfflineSyncStatus Component - Shows offline/online status and sync info
 */

import React from 'react';
import { useOfflineSync } from '../hooks/useOfflineSync';

const OfflineSyncStatus = () => {
  const { isOnline, isSyncing, pendingItems, lastSyncTime, manualSync } = useOfflineSync();

  return (
    <div style={styles.container}>
      <div style={styles.statusBar}>
        {/* Online/Offline Indicator */}
        <div style={styles.statusIndicator}>
          <div
            style={{
              ...styles.dot,
              backgroundColor: isOnline ? '#10b981' : '#ef4444'
            }}
          />
          <span style={styles.statusText}>
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </div>

        {/* Pending Items */}
        {pendingItems > 0 && (
          <div style={styles.pendingInfo}>
            <span style={styles.pendingBadge}>{pendingItems}</span>
            <span style={styles.pendingText}>
              {pendingItems === 1 ? 'item pending' : 'items pending'}
            </span>
          </div>
        )}

        {/* Syncing Indicator */}
        {isSyncing && (
          <div style={styles.syncingInfo}>
            <div style={styles.spinner} />
            <span style={styles.syncingText}>Syncing...</span>
          </div>
        )}

        {/* Manual Sync Button */}
        {isOnline && pendingItems > 0 && !isSyncing && (
          <button
            onClick={manualSync}
            style={styles.syncButton}
          >
            Sync Now
          </button>
        )}

        {/* Last Sync Time */}
        {lastSyncTime && (
          <div style={styles.lastSync}>
            Last sync: {formatTime(lastSyncTime)}
          </div>
        )}
      </div>
    </div>
  );
};

const formatTime = (date) => {
  const now = new Date();
  const diff = Math.floor((now - date) / 1000); // seconds

  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString();
};

const styles = {
  container: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  statusBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 16px',
    backgroundColor: '#1f2937',
    color: 'white',
    fontSize: '14px',
    boxShadow: '0 -2px 10px rgba(0, 0, 0, 0.1)',
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    animation: 'pulse 2s ease-in-out infinite',
  },
  statusText: {
    fontWeight: '500',
  },
  pendingInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginLeft: 'auto',
  },
  pendingBadge: {
    backgroundColor: '#f59e0b',
    color: 'white',
    borderRadius: '12px',
    padding: '2px 8px',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  pendingText: {
    fontSize: '13px',
    color: '#d1d5db',
  },
  syncingInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  spinner: {
    width: '16px',
    height: '16px',
    border: '2px solid #374151',
    borderTop: '2px solid #3b82f6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  syncingText: {
    color: '#3b82f6',
    fontSize: '13px',
  },
  syncButton: {
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    padding: '6px 12px',
    fontSize: '13px',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'background-color 0.2s',
  },
  lastSync: {
    fontSize: '12px',
    color: '#9ca3af',
  },
};

// Add keyframe animations
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  button:hover {
    opacity: 0.9;
  }
`;
document.head.appendChild(styleSheet);

export default OfflineSyncStatus;
