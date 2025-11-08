/**
 * Data Migration Utility
 * Migrates data from IndexedDB to Laravel API backend
 */

import { itemsDB } from '../database/itemsDB';
import { usersDB } from '../database/usersDB';
import { scansDB } from '../database/scansDB';
import { workHoursDB } from '../database/workHoursDB';
import { tipperLoadsDB } from '../database/tipperLoadsDB';
import { api } from '../services/api';

export const migrateToAPI = async () => {
  const results = {
    success: true,
    migrated: {
      items: 0,
      scans: 0,
      workHours: 0,
      tipperLoads: 0,
    },
    errors: [],
  };

  try {
    console.log('🔄 Starting data migration to API...');

    // Migrate Items
    console.log('📦 Migrating items...');
    try {
      const items = await itemsDB.getAll();
      for (const item of items) {
        try {
          // Remove id and timestamps as backend will create new ones
          const { id, createdAt, updatedAt, ...itemData } = item;
          await api.items.create(itemData);
          results.migrated.items++;
        } catch (error) {
          console.error('Error migrating item:', item.number, error);
          results.errors.push(`Item ${item.number}: ${error.message}`);
        }
      }
      console.log(`✅ Migrated ${results.migrated.items} items`);
    } catch (error) {
      console.error('Error migrating items:', error);
      results.errors.push(`Items migration failed: ${error.message}`);
    }

    // Migrate Scans
    console.log('🔍 Migrating scans...');
    try {
      const scans = await scansDB.getAll();
      for (const scan of scans) {
        try {
          const { id, createdAt, ...scanData } = scan;
          await api.scans.create(scanData);
          results.migrated.scans++;
        } catch (error) {
          console.error('Error migrating scan:', error);
          results.errors.push(`Scan: ${error.message}`);
        }
      }
      console.log(`✅ Migrated ${results.migrated.scans} scans`);
    } catch (error) {
      console.error('Error migrating scans:', error);
      results.errors.push(`Scans migration failed: ${error.message}`);
    }

    // Migrate Work Hours
    console.log('⏰ Migrating work hours...');
    try {
      const workHours = await workHoursDB.getAll();
      for (const wh of workHours) {
        try {
          const { id, createdAt, updatedAt, ...whData} = wh;
          await api.workHours.create(whData);
          results.migrated.workHours++;
        } catch (error) {
          console.error('Error migrating work hour:', error);
          results.errors.push(`Work hour: ${error.message}`);
        }
      }
      console.log(`✅ Migrated ${results.migrated.workHours} work hours`);
    } catch (error) {
      console.error('Error migrating work hours:', error);
      results.errors.push(`Work hours migration failed: ${error.message}`);
    }

    // Migrate Tipper Loads
    console.log('🚛 Migrating tipper loads...');
    try {
      const tipperLoads = await tipperLoadsDB.getAll();
      for (const load of tipperLoads) {
        try {
          const { id, createdAt, updatedAt, ...loadData } = load;
          await api.tipperLoads.create(loadData);
          results.migrated.tipperLoads++;
        } catch (error) {
          console.error('Error migrating tipper load:', error);
          results.errors.push(`Tipper load: ${error.message}`);
        }
      }
      console.log(`✅ Migrated ${results.migrated.tipperLoads} tipper loads`);
    } catch (error) {
      console.error('Error migrating tipper loads:', error);
      results.errors.push(`Tipper loads migration failed: ${error.message}`);
    }

    console.log('✨ Migration complete!');
    console.log('Summary:', results.migrated);

    if (results.errors.length > 0) {
      console.warn('⚠️ Some errors occurred:', results.errors);
      results.success = false;
    }

  } catch (error) {
    console.error('❌ Migration failed:', error);
    results.success = false;
    results.errors.push(`Fatal error: ${error.message}`);
  }

  return results;
};

// Helper to check if data exists in IndexedDB
export const hasLocalData = async () => {
  try {
    const [items, scans, workHours, tipperLoads] = await Promise.all([
      itemsDB.count(),
      scansDB.count(),
      workHoursDB.count(),
      tipperLoadsDB.count(),
    ]);

    return {
      hasData: items > 0 || scans > 0 || workHours > 0 || tipperLoads > 0,
      counts: { items, scans, workHours, tipperLoads },
    };
  } catch (error) {
    console.error('Error checking local data:', error);
    return { hasData: false, counts: {} };
  }
};

export default migrateToAPI;
