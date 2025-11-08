import * as XLSX from 'xlsx';

/**
 * Export Tipper Loads Summary to Excel
 * Format matches the example files with grouped data by tipper
 */

/**
 * Group tipper loads by tipper and calculate summary
 * @param {Array} tipperLoads - Array of tipper load records
 * @param {Date|string} startDate - Filter start date (optional)
 * @param {Date|string} endDate - Filter end date (optional)
 * @returns {Array} Grouped and summarized data
 */
export const groupTipperLoadsSummary = (tipperLoads, startDate = null, endDate = null) => {
  // Filter by date range if provided
  let filteredLoads = tipperLoads;

  if (startDate || endDate) {
    filteredLoads = tipperLoads.filter(load => {
      const loadDate = new Date(load.date);
      const start = startDate ? new Date(startDate) : new Date('1900-01-01');
      const end = endDate ? new Date(endDate) : new Date('2100-12-31');
      return loadDate >= start && loadDate <= end;
    });
  }

  // Group by tipper
  const grouped = {};

  filteredLoads.forEach(load => {
    const key = `${load.tipperNumber}`;

    if (!grouped[key]) {
      grouped[key] = {
        tipperName: load.tipperName,
        tipperNumber: load.tipperNumber,
        loadTypes: {},
        totalLoads: 0,
        totalCost: 0
      };
    }

    // Count by load type
    const loadType = load.loadType || 'General';
    grouped[key].loadTypes[loadType] = (grouped[key].loadTypes[loadType] || 0) + load.quantity;
    grouped[key].totalLoads += load.quantity;
    grouped[key].totalCost += load.totalCost;
  });

  // Convert to array and sort by total loads descending
  return Object.values(grouped).sort((a, b) => b.totalLoads - a.totalLoads);
};

/**
 * Export tipper loads summary to Excel (Arabic format)
 * @param {Array} tipperLoads - Array of tipper load records
 * @param {Object} options - Export options
 * @param {Date|string} options.startDate - Filter start date
 * @param {Date|string} options.endDate - Filter end date
 * @param {string} options.filename - Export filename
 * @param {string} options.language - Language ('en' or 'ar')
 * @returns {void}
 */
export const exportTipperLoadsSummaryToExcel = (tipperLoads, options = {}) => {
  const {
    startDate = null,
    endDate = null,
    filename = 'Tipper_Loads_Summary',
    language = 'ar'
  } = options;

  // Get grouped summary
  const summary = groupTipperLoadsSummary(tipperLoads, startDate, endDate);

  // Get all unique load types
  const allLoadTypes = new Set();
  summary.forEach(item => {
    Object.keys(item.loadTypes).forEach(type => allLoadTypes.add(type));
  });
  const loadTypesList = Array.from(allLoadTypes).sort();

  // Prepare data for Excel
  const excelData = [];

  // Create headers based on language
  if (language === 'ar') {
    const headers = [
      'الاسم', // Name
      'رقم الناقلة', // Tipper Number
    ];

    // Add load type columns
    loadTypesList.forEach(type => {
      headers.push(`عدد وصولات ${type}`); // Number of {type} loads
    });

    headers.push(
      'مجموع الوصولات', // Total loads
      'المجموع' // Total amount
    );

    excelData.push(headers);
  } else {
    const headers = [
      'Name',
      'Tipper Number',
    ];

    // Add load type columns
    loadTypesList.forEach(type => {
      headers.push(`${type} Loads`);
    });

    headers.push(
      'Total Loads',
      'Total Amount'
    );

    excelData.push(headers);
  }

  // Add data rows
  summary.forEach(item => {
    const row = [
      item.tipperName,
      item.tipperNumber,
    ];

    // Add counts for each load type
    loadTypesList.forEach(type => {
      row.push(item.loadTypes[type] || 0);
    });

    row.push(
      item.totalLoads,
      item.totalCost
    );

    excelData.push(row);
  });

  // Create workbook
  const worksheet = XLSX.utils.aoa_to_sheet(excelData);

  // Set column widths
  const colWidths = [
    { wch: 20 }, // Name
    { wch: 15 }, // Tipper Number
  ];

  loadTypesList.forEach(() => {
    colWidths.push({ wch: 15 });
  });

  colWidths.push(
    { wch: 15 }, // Total Loads
    { wch: 15 }  // Total Amount
  );

  worksheet['!cols'] = colWidths;

  // Create workbook
  const workbook = XLSX.utils.book_new();

  // Add date range to sheet name if provided
  let sheetName = 'Summary';
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    sheetName = `${start.getDate()}-${start.getMonth() + 1} ~ ${end.getDate()}-${end.getMonth() + 1}`;
  }

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  // Generate filename with date range
  let finalFilename = filename;
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    finalFilename = `${filename}_${start.getDate()}-${start.getMonth() + 1}_to_${end.getDate()}-${end.getMonth() + 1}`;
  }

  // Download the file
  XLSX.writeFile(workbook, `${finalFilename}.xlsx`);
};

/**
 * Export detailed tipper loads (individual records)
 * @param {Array} tipperLoads - Array of tipper load records
 * @param {Object} options - Export options
 * @returns {void}
 */
export const exportDetailedTipperLoadsToExcel = (tipperLoads, options = {}) => {
  const {
    startDate = null,
    endDate = null,
    filename = 'Tipper_Loads_Detailed',
    language = 'ar'
  } = options;

  // Filter by date range if provided
  let filteredLoads = tipperLoads;

  if (startDate || endDate) {
    filteredLoads = tipperLoads.filter(load => {
      const loadDate = new Date(load.date);
      const start = startDate ? new Date(startDate) : new Date('1900-01-01');
      const end = endDate ? new Date(endDate) : new Date('2100-12-31');
      return loadDate >= start && loadDate <= end;
    });
  }

  // Prepare data for Excel
  const excelData = [];

  // Create headers based on language
  if (language === 'ar') {
    excelData.push([
      'الاسم', // Name
      'رقم الناقلة', // Tipper Number
      'نوع الحمولة', // Load Type
      'الكمية', // Quantity
      'الوحدة', // Unit
      'الأصل', // Origin
      'الوجهة', // Destination
      'سعر الحمولة', // Price per load
      'التكلفة الإجمالية', // Total cost
      'التاريخ', // Date
      'المستخدم', // User
      'ملاحظات' // Notes
    ]);
  } else {
    excelData.push([
      'Name',
      'Tipper Number',
      'Load Type',
      'Quantity',
      'Unit',
      'Origin',
      'Destination',
      'Price Per Load',
      'Total Cost',
      'Date',
      'User',
      'Notes'
    ]);
  }

  // Add data rows
  filteredLoads.forEach(load => {
    excelData.push([
      load.tipperName,
      load.tipperNumber,
      load.loadType,
      load.quantity,
      load.unit,
      load.origin,
      load.destination,
      load.pricePerLoad,
      load.totalCost,
      new Date(load.date).toLocaleString(),
      load.submittedBy,
      load.notes || ''
    ]);
  });

  // Create worksheet
  const worksheet = XLSX.utils.aoa_to_sheet(excelData);

  // Set column widths
  worksheet['!cols'] = [
    { wch: 20 }, // Name
    { wch: 15 }, // Tipper Number
    { wch: 15 }, // Load Type
    { wch: 10 }, // Quantity
    { wch: 10 }, // Unit
    { wch: 20 }, // Origin
    { wch: 20 }, // Destination
    { wch: 15 }, // Price per load
    { wch: 15 }, // Total cost
    { wch: 20 }, // Date
    { wch: 15 }, // User
    { wch: 30 }  // Notes
  ];

  // Create workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Detailed');

  // Download the file
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

/**
 * Get tipper loads statistics
 * @param {Array} tipperLoads - Array of tipper load records
 * @param {Date|string} startDate - Filter start date (optional)
 * @param {Date|string} endDate - Filter end date (optional)
 * @returns {Object} Statistics
 */
export const getTipperLoadsStatistics = (tipperLoads, startDate = null, endDate = null) => {
  const summary = groupTipperLoadsSummary(tipperLoads, startDate, endDate);

  const totalTippers = summary.length;
  const totalLoads = summary.reduce((sum, item) => sum + item.totalLoads, 0);
  const totalRevenue = summary.reduce((sum, item) => sum + item.totalCost, 0);

  // Get load types statistics
  const loadTypesStats = {};
  summary.forEach(item => {
    Object.entries(item.loadTypes).forEach(([type, count]) => {
      loadTypesStats[type] = (loadTypesStats[type] || 0) + count;
    });
  });

  return {
    totalTippers,
    totalLoads,
    totalRevenue,
    loadTypesStats,
    topTippers: summary.slice(0, 10) // Top 10 tippers
  };
};
