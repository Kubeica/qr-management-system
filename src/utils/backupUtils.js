/**
 * Backup and restore utilities
 */

/**
 * Create a full system backup
 */
export const createBackup = (data) => {
  const backup = {
    version: '1.0',
    timestamp: new Date().toISOString(),
    data: {
      items: data.items,
      users: data.users,
      scans: data.scans,
      workHours: data.workHours,
      tipperLoads: data.tipperLoads,
      auditLogs: data.auditLogs || [],
      settings: data.settings || {}
    }
  };

  const backupJSON = JSON.stringify(backup, null, 2);
  const blob = new Blob([backupJSON], { type: 'application/json' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `qr-system-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);

  return { success: true, message: 'Backup created successfully', timestamp: backup.timestamp };
};

/**
 * Restore from backup file
 */
export const restoreBackup = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const backup = JSON.parse(event.target.result);

        // Validate backup structure
        if (!backup.version || !backup.data) {
          reject({ success: false, message: 'Invalid backup file format' });
          return;
        }

        // Validate required data
        if (!backup.data.items || !backup.data.users) {
          reject({ success: false, message: 'Backup file is missing required data' });
          return;
        }

        resolve({
          success: true,
          message: 'Backup restored successfully',
          data: backup.data,
          timestamp: backup.timestamp
        });
      } catch (error) {
        reject({ success: false, message: 'Failed to parse backup file: ' + error.message });
      }
    };

    reader.onerror = () => {
      reject({ success: false, message: 'Failed to read backup file' });
    };

    reader.readAsText(file);
  });
};

/**
 * Create automatic backup to localStorage
 */
export const autoBackup = (data) => {
  try {
    const backup = {
      timestamp: new Date().toISOString(),
      data
    };

    localStorage.setItem('qr_system_auto_backup', JSON.stringify(backup));
    return { success: true };
  } catch (error) {
    console.error('Auto backup failed:', error);
    return { success: false, message: error.message };
  }
};

/**
 * Restore from automatic backup
 */
export const restoreAutoBackup = () => {
  try {
    const backupStr = localStorage.getItem('qr_system_auto_backup');
    if (!backupStr) {
      return { success: false, message: 'No automatic backup found' };
    }

    const backup = JSON.parse(backupStr);
    return {
      success: true,
      data: backup.data,
      timestamp: backup.timestamp
    };
  } catch (error) {
    return { success: false, message: 'Failed to restore automatic backup' };
  }
};

/**
 * Export specific data type
 */
export const exportDataType = (data, dataType, filename) => {
  const exportData = {
    type: dataType,
    timestamp: new Date().toISOString(),
    data
  };

  const json = JSON.stringify(exportData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);

  return { success: true, message: `${dataType} exported successfully` };
};

/**
 * Get backup size estimate
 */
export const getBackupSize = (data) => {
  const json = JSON.stringify(data);
  const bytes = new Blob([json]).size;

  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / 1048576).toFixed(2) + ' MB';
};
