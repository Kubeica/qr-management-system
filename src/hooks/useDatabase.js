import { useState, useEffect, useCallback } from 'react';
import {
  initDB,
  usersDB,
  itemsDB,
  scansDB,
  workHoursDB,
  tipperLoadsDB,
  auditLogsDB,
  settingsDB,
  sessionsDB,
  dataSync,
  getDatabaseInfo,
} from '../utils/database';

/**
 * Custom hook to manage database operations
 * Syncs React state with IndexedDB for persistence
 */
export const useDatabase = (initialData) => {
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState(initialData);
  const [dbInfo, setDbInfo] = useState(null);
  const [error, setError] = useState(null);

  // Initialize database and load data
  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        setIsLoading(true);

        // Initialize IndexedDB
        await initDB();

        // Check if database is empty and initialize with defaults
        const initialized = await dataSync.initializeWithDefaults(initialData);

        // Load all data from database
        const loadedData = await dataSync.loadAll();

        // Update state with loaded data
        setData({
          users: loadedData.users || [],
          items: loadedData.items || [],
          scans: loadedData.scans || [],
          workHours: loadedData.workHours || [],
          tipperLoads: loadedData.tipperLoads || [],
          auditLogs: loadedData.auditLogs || [],
        });

        // Get database info
        const info = await getDatabaseInfo();
        setDbInfo(info);

        setIsLoading(false);
      } catch (err) {
        console.error('Database initialization error:', err);
        setError(err.message);
        setIsLoading(false);
      }
    };

    initializeDatabase();
  }, []); // Run once on mount

  // ===== USERS =====
  const addUser = useCallback(async (user) => {
    try {
      const newUser = await usersDB.add(user);
      setData(prev => ({
        ...prev,
        users: [...prev.users, newUser],
      }));
      return newUser;
    } catch (err) {
      console.error('Add user error:', err);
      throw err;
    }
  }, []);

  const updateUser = useCallback(async (user) => {
    try {
      const updatedUser = await usersDB.update(user);
      setData(prev => ({
        ...prev,
        users: prev.users.map(u => (u.id === user.id ? updatedUser : u)),
      }));
      return updatedUser;
    } catch (err) {
      console.error('Update user error:', err);
      throw err;
    }
  }, []);

  const deleteUser = useCallback(async (id) => {
    try {
      await usersDB.delete(id);
      setData(prev => ({
        ...prev,
        users: prev.users.filter(u => u.id !== id),
      }));
      return true;
    } catch (err) {
      console.error('Delete user error:', err);
      throw err;
    }
  }, []);

  // ===== ITEMS =====
  const addItem = useCallback(async (item) => {
    try {
      const newItem = await itemsDB.add(item);
      setData(prev => ({
        ...prev,
        items: [...prev.items, newItem],
      }));
      return newItem;
    } catch (err) {
      console.error('Add item error:', err);
      throw err;
    }
  }, []);

  const updateItem = useCallback(async (item) => {
    try {
      const updatedItem = await itemsDB.update(item);
      setData(prev => ({
        ...prev,
        items: prev.items.map(i => (i.id === item.id ? updatedItem : i)),
      }));
      return updatedItem;
    } catch (err) {
      console.error('Update item error:', err);
      throw err;
    }
  }, []);

  const deleteItem = useCallback(async (id) => {
    try {
      await itemsDB.delete(id);
      setData(prev => ({
        ...prev,
        items: prev.items.filter(i => i.id !== id),
      }));
      return true;
    } catch (err) {
      console.error('Delete item error:', err);
      throw err;
    }
  }, []);

  // ===== SCANS =====
  const addScan = useCallback(async (scan) => {
    try {
      const newScan = await scansDB.add(scan);
      setData(prev => ({
        ...prev,
        scans: [...prev.scans, newScan],
      }));
      return newScan;
    } catch (err) {
      console.error('Add scan error:', err);
      throw err;
    }
  }, []);

  const deleteScan = useCallback(async (id) => {
    try {
      await scansDB.delete(id);
      setData(prev => ({
        ...prev,
        scans: prev.scans.filter(s => s.id !== id),
      }));
      return true;
    } catch (err) {
      console.error('Delete scan error:', err);
      throw err;
    }
  }, []);

  // ===== WORK HOURS =====
  const addWorkHour = useCallback(async (workHour) => {
    try {
      const newWorkHour = await workHoursDB.add(workHour);
      setData(prev => ({
        ...prev,
        workHours: [...prev.workHours, newWorkHour],
      }));
      return newWorkHour;
    } catch (err) {
      console.error('Add work hour error:', err);
      throw err;
    }
  }, []);

  const updateWorkHour = useCallback(async (workHour) => {
    try {
      const updatedWorkHour = await workHoursDB.update(workHour);
      setData(prev => ({
        ...prev,
        workHours: prev.workHours.map(wh => (wh.id === workHour.id ? updatedWorkHour : wh)),
      }));
      return updatedWorkHour;
    } catch (err) {
      console.error('Update work hour error:', err);
      throw err;
    }
  }, []);

  const deleteWorkHour = useCallback(async (id) => {
    try {
      await workHoursDB.delete(id);
      setData(prev => ({
        ...prev,
        workHours: prev.workHours.filter(wh => wh.id !== id),
      }));
      return true;
    } catch (err) {
      console.error('Delete work hour error:', err);
      throw err;
    }
  }, []);

  // ===== TIPPER LOADS =====
  const addTipperLoad = useCallback(async (tipperLoad) => {
    try {
      const newTipperLoad = await tipperLoadsDB.add(tipperLoad);
      setData(prev => ({
        ...prev,
        tipperLoads: [...prev.tipperLoads, newTipperLoad],
      }));
      return newTipperLoad;
    } catch (err) {
      console.error('Add tipper load error:', err);
      throw err;
    }
  }, []);

  const updateTipperLoad = useCallback(async (tipperLoad) => {
    try {
      const updatedTipperLoad = await tipperLoadsDB.update(tipperLoad);
      setData(prev => ({
        ...prev,
        tipperLoads: prev.tipperLoads.map(tl => (tl.id === tipperLoad.id ? updatedTipperLoad : tl)),
      }));
      return updatedTipperLoad;
    } catch (err) {
      console.error('Update tipper load error:', err);
      throw err;
    }
  }, []);

  const deleteTipperLoad = useCallback(async (id) => {
    try {
      await tipperLoadsDB.delete(id);
      setData(prev => ({
        ...prev,
        tipperLoads: prev.tipperLoads.filter(tl => tl.id !== id),
      }));
      return true;
    } catch (err) {
      console.error('Delete tipper load error:', err);
      throw err;
    }
  }, []);

  // ===== AUDIT LOGS =====
  const addAuditLog = useCallback(async (auditLog) => {
    try {
      const newLog = await auditLogsDB.add(auditLog);
      setData(prev => ({
        ...prev,
        auditLogs: [...prev.auditLogs, newLog],
      }));
      return newLog;
    } catch (err) {
      console.error('Add audit log error:', err);
      throw err;
    }
  }, []);

  // ===== SETTINGS =====
  const loadSettings = useCallback(async () => {
    try {
      return await settingsDB.get();
    } catch (err) {
      console.error('Load settings error:', err);
      throw err;
    }
  }, []);

  const saveSettings = useCallback(async (settings) => {
    try {
      return await settingsDB.save(settings);
    } catch (err) {
      console.error('Save settings error:', err);
      throw err;
    }
  }, []);

  const updateSettings = useCallback(async (updates) => {
    try {
      return await settingsDB.update(updates);
    } catch (err) {
      console.error('Update settings error:', err);
      throw err;
    }
  }, []);

  // ===== DATA SYNC =====
  const refreshData = useCallback(async () => {
    try {
      setIsLoading(true);
      const loadedData = await dataSync.loadAll();
      setData({
        users: loadedData.users || [],
        items: loadedData.items || [],
        scans: loadedData.scans || [],
        workHours: loadedData.workHours || [],
        tipperLoads: loadedData.tipperLoads || [],
        auditLogs: loadedData.auditLogs || [],
      });
      const info = await getDatabaseInfo();
      setDbInfo(info);
      setIsLoading(false);
      return loadedData;
    } catch (err) {
      console.error('Refresh data error:', err);
      setIsLoading(false);
      throw err;
    }
  }, []);

  const exportData = useCallback(async () => {
    try {
      return await dataSync.exportToJSON();
    } catch (err) {
      console.error('Export data error:', err);
      throw err;
    }
  }, []);

  const importData = useCallback(async (jsonString) => {
    try {
      const result = await dataSync.importFromJSON(jsonString);
      if (result.success) {
        await refreshData();
      }
      return result;
    } catch (err) {
      console.error('Import data error:', err);
      throw err;
    }
  }, [refreshData]);

  const clearAllData = useCallback(async () => {
    try {
      await dataSync.clearAll();
      setData({
        users: [],
        items: [],
        scans: [],
        workHours: [],
        tipperLoads: [],
        auditLogs: [],
      });
      const info = await getDatabaseInfo();
      setDbInfo(info);
      return true;
    } catch (err) {
      console.error('Clear data error:', err);
      throw err;
    }
  }, []);

  return {
    // State
    data,
    isLoading,
    error,
    dbInfo,

    // Users
    addUser,
    updateUser,
    deleteUser,

    // Items
    addItem,
    updateItem,
    deleteItem,

    // Scans
    addScan,
    deleteScan,

    // Work Hours
    addWorkHour,
    updateWorkHour,
    deleteWorkHour,

    // Tipper Loads
    addTipperLoad,
    updateTipperLoad,
    deleteTipperLoad,

    // Audit Logs
    addAuditLog,

    // Settings
    loadSettings,
    saveSettings,
    updateSettings,

    // Data Sync
    refreshData,
    exportData,
    importData,
    clearAllData,

    // Direct DB access (if needed)
    db: {
      users: usersDB,
      items: itemsDB,
      scans: scansDB,
      workHours: workHoursDB,
      tipperLoads: tipperLoadsDB,
      auditLogs: auditLogsDB,
      settings: settingsDB,
      sessions: sessionsDB,
    },
  };
};

export default useDatabase;
