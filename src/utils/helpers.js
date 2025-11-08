/**
 * Format currency in IQD
 */
export const formatCurrency = (amount) => {
  return `${amount.toLocaleString()} IQD`;
};

/**
 * Format date to readable string
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString();
};

/**
 * Format date and time to readable string
 */
export const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
};

/**
 * Check if date is today
 */
export const isToday = (dateString) => {
  const date = new Date(dateString);
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

/**
 * Calculate total hours from work hours array
 */
export const calculateTotalHours = (workHours) => {
  return workHours.reduce((sum, wh) => sum + wh.hours, 0);
};

/**
 * Calculate total pay from work hours array
 */
export const calculateTotalPay = (workHours) => {
  return workHours.reduce((sum, wh) => sum + wh.totalPay, 0);
};

/**
 * Filter work hours by date range and item
 */
export const filterWorkHours = (workHours, filters) => {
  return workHours.filter(wh => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesName = wh.name.toLowerCase().includes(searchLower);
      const matchesNumber = wh.number.toLowerCase().includes(searchLower);
      if (!matchesName && !matchesNumber) return false;
    }

    // Item filter
    if (filters.itemFilter !== 'all' && wh.number !== filters.itemFilter) {
      return false;
    }

    // Date range filter
    if (filters.dateFrom && new Date(wh.date) < new Date(filters.dateFrom)) {
      return false;
    }
    if (filters.dateTo && new Date(wh.date) > new Date(filters.dateTo + 'T23:59:59')) {
      return false;
    }

    return true;
  });
};

/**
 * Filter tipper loads by date range and item
 */
export const filterTipperLoads = (tipperLoads, filters) => {
  return tipperLoads.filter(load => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesName = load.tipperName.toLowerCase().includes(searchLower);
      const matchesNumber = load.tipperNumber.toLowerCase().includes(searchLower);
      if (!matchesName && !matchesNumber) return false;
    }

    // Item filter
    if (filters.itemFilter !== 'all' && load.tipperNumber !== filters.itemFilter) {
      return false;
    }

    // Date range filter
    if (filters.dateFrom && new Date(load.date) < new Date(filters.dateFrom)) {
      return false;
    }
    if (filters.dateTo && new Date(load.date) > new Date(filters.dateTo + 'T23:59:59')) {
      return false;
    }

    return true;
  });
};

/**
 * Calculate statistics for dashboard
 */
export const calculateDashboardStats = (items, scans) => {
  return {
    totalItems: items.length,
    activeItems: items.filter(i => i.status === 'active').length,
    maintenanceItems: items.filter(i => i.status === 'maintenance').length,
    todayScans: scans.filter(s => isToday(s.timestamp)).length
  };
};

/**
 * Generate unique ID
 */
export const generateId = (existingIds = []) => {
  if (existingIds.length === 0) return 1;
  return Math.max(...existingIds) + 1;
};

/**
 * Validate login credentials
 */
export const validateLogin = (users, username, password) => {
  return users.find(u => u.username === username && u.password === password) || null;
};

/**
 * Export data to CSV
 */
export const exportToCSV = (data, filename) => {
  if (data.length === 0) {
    alert('No data to export');
    return;
  }

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => row[header]).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
