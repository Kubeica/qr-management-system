import React, { useState, useEffect, useRef } from 'react';
import { Download, QrCode, Search, Users, Clock, LogOut, UserPlus, Plus, X, Camera, Edit, Trash2, Settings, FileText, MapPin, Moon, Sun, Home, Package, Wrench, AlertCircle, CheckCircle, XCircle, BarChart3, Loader, Truck, Upload, Bell, AlertTriangle, Info, History, Filter, Save } from 'lucide-react';
import QRCodeLib from 'qrcode';
import { Html5Qrcode } from 'html5-qrcode';

// Professional Components
import { Toast, showToast } from './components/Toast';
import { LoadingSpinner, LoadingOverlay } from './components/LoadingSpinner';
import { Pagination } from './components/Pagination';
import { EmptyState } from './components/EmptyState';
import {
  ScanActivityChart,
  ItemsByTypeChart,
  WorkHoursByEmployeeChart,
  TipperLoadsChart,
  StatusDistributionChart
} from './components/Charts';

// Utilities
import { exportToExcel, exportToPDF, exportToCSV, printReport } from './utils/exportUtils';
import { exportTipperLoadsSummaryToExcel, exportDetailedTipperLoadsToExcel } from './utils/tipperExportUtils';
import { AuditActions, addAuditLog, filterAuditLogs, getActionDisplayName, getActionColor } from './utils/auditUtils';
import { createSession, getSession, updateSessionActivity, clearSession, isSessionExpiringSoon } from './utils/sessionUtils';
import { createBackup, restoreBackup, autoBackup } from './utils/backupUtils';
import {
  validateEmail,
  validateUsername,
  validatePassword,
  validateItemName,
  validateItemNumber,
  validateNumber,
  getValidationClass
} from './utils/validationUtils';
import { setupKeyboardShortcuts, getAvailableShortcuts } from './utils/keyboardUtils';
import { getPermissionsByRole } from './utils/userUtils';
import { translations, getTranslation } from './constants/translations';

// Databases - API Wrappers (uses Laravel backend)
import { scansDB } from './database/scansDB-api';
import { usersDB } from './database/usersDB-api';
import { itemsDB } from './database/itemsDB-api';
import { workHoursDB } from './database/workHoursDB-api';
import { tipperLoadsDB } from './database/tipperLoadsDB-api';

// WebSocket for real-time updates
import { initializeWebSocket, subscribeToDataChanges, disconnectWebSocket } from './services/websocket';

const QRManagementSystem = () => {
  // Database loading states
  const [isLoadingDatabase, setIsLoadingDatabase] = useState(true);
  const [databaseError, setDatabaseError] = useState(null);

  // Data state - will be loaded from databases
  const [data, setData] = useState({
    users: [],
    items: [],
    scans: [],
    workHours: [],
    tipperLoads: [],
    auditLogs: []
  });

  const [settings, setSettings] = useState({
    requireOriginDestination: false,
    defaultTipperLoadUnit: 'tons'
  });

  const [language, setLanguage] = useState('en');

  // Translations
  const translations = {
    en: {
      // Login
      appTitle: 'QR Management Pro',
      appSubtitle: 'Enterprise Asset Management',
      username: 'Username',
      password: 'Password',
      signIn: 'Sign In',
      invalidCredentials: 'Invalid username or password',
      demo: 'Demo',
      admin: 'Admin',
      user: 'User',
      // Header
      welcome: 'Welcome',
      logout: 'Logout',
      // Navigation
      dashboard: 'Dashboard',
      generator: 'Generator',
      scanner: 'Scanner',
      items: 'Items',
      history: 'History',
      workHours: 'Work Hours',
      tipperLoads: 'Tipper Loads',
      analytics: 'Analytics',
      users: 'Users',
      settings: 'Settings',
      // Dashboard
      totalItems: 'Total Items',
      active: 'Active',
      maintenance: 'Maintenance',
      todayScans: 'Today Scans',
      // Items
      addItem: 'Add Item',
      editItem: 'Edit Item',
      search: 'Search',
      allTypes: 'All Types',
      allStatus: 'All Status',
      machine: 'Machine',
      employee: 'Employee',
      tool: 'Tool',
      tipper: 'Tipper',
      inactive: 'Inactive',
      name: 'Name',
      number: 'Number',
      type: 'Type',
      rate: 'Rate',
      actions: 'Actions',
      location: 'Location',
      status: 'Status',
      hourlyRate: 'Hourly Rate',
      pricePerLoad: 'Price Per Load',
      create: 'Create',
      update: 'Update',
      // Scanner
      scanQR: 'Scan QR',
      scannedItem: 'Scanned Item',
      checkIn: 'Check In',
      checkOut: 'Check Out',
      logWorkHours: 'Log Work Hours',
      enterHours: 'Enter hours',
      submitHours: 'Submit Hours',
      pay: 'Pay',
      // Tipper Loads
      logTipperLoad: 'Log Tipper Load',
      loadType: 'Load Type',
      quantity: 'Quantity',
      unit: 'Unit',
      origin: 'Origin',
      destination: 'Destination',
      estimatedCost: 'Estimated Cost',
      submitTipperLoad: 'Submit Tipper Load',
      soil: 'Soil',
      sand: 'Sand',
      gravel: 'Gravel',
      rocks: 'Rocks',
      debris: 'Debris',
      concrete: 'Concrete',
      asphalt: 'Asphalt',
      other: 'Other',
      tons: 'Tons',
      cubicMeters: 'Cubic Meters',
      loads: 'Loads',
      // Analytics
      advancedAnalytics: 'Advanced Analytics',
      timePeriodAnalysis: 'Time Period Analysis',
      fromDate: 'From Date',
      toDate: 'To Date',
      groupBy: 'Group By',
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
      yearly: 'Yearly',
      tipperPerformance: 'Tipper Performance',
      totalLoads: 'Total Loads',
      totalQuantity: 'Total Quantity',
      totalRevenue: 'Total Revenue',
      avgPerLoad: 'Avg Per Load',
      periodBreakdown: 'Period Breakdown',
      period: 'Period',
      loadTypeDistribution: 'Load Type Distribution',
      topDestinations: 'Top Destinations',
      noData: 'No data for selected period',
      // Settings
      systemSettings: 'System Settings',
      tipperLoadSettings: 'Tipper Load Settings',
      requireOriginDestination: 'Require Origin & Destination',
      requireOriginDestinationDesc: 'When enabled, users must enter origin and destination locations when logging tipper loads',
      defaultUnitForTipperLoads: 'Default Unit for Tipper Loads',
      defaultUnitDesc: 'This will be the pre-selected unit when logging new tipper loads',
      languageSettings: 'Language Settings',
      selectLanguage: 'Select Language',
      languageDesc: 'Choose your preferred language for the interface',
      settingsNote: 'Changes to settings take effect immediately for all users',
      // Users
      createUser: 'Create User',
      editUser: 'Edit User',
      email: 'Email',
      role: 'Role',
      permissions: 'Permissions',
      scanPermissions: 'Scan Permissions',
      canScanMachines: 'Can Scan Machines',
      canScanEmployees: 'Can Scan Employees',
      canScanTools: 'Can Scan Tools',
      canScanTippers: 'Can Scan Tippers',
      canScanQR: 'Can Scan QR',
      canGenerateQR: 'Can Generate QR',
      canManageItems: 'Can Manage Items',
      canViewHistory: 'Can View History',
      canLogWorkHours: 'Can Log Work Hours',
      canManageUsers: 'Can Manage Users',
      canExportData: 'Can Export Data',
      canManageTippers: 'Can Manage Tippers',
      canLogTipperLoads: 'Can Log Tipper Loads',
      // Common
      close: 'Close',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      download: 'Download',
      noRecords: 'No records',
      price: 'Price',
      date: 'Date',
      time: 'Time',
      note: 'Note',
      // Additional
      qrCodeGenerator: 'QR Code Generator',
      scan: 'Scan',
      scannerPlaceholder: 'Enter: MCH001 or {"number":"MCH001"}',
      quickTest: 'Quick Test',
      scanHistory: 'Scan History',
      action: 'Action',
      by: 'By',
      allItems: 'All Items',
      totalHoursFiltered: 'Total Hours (Filtered)',
      totalPayFiltered: 'Total Pay (Filtered)',
      records: 'Records',
      hours: 'Hours',
      revenue: 'Revenue',
      activeTippers: 'Active Tippers',
      loadTypes: 'Load Types',
      notSpecified: 'Not specified',
      totalLoadsAllTime: 'Total Loads (All Time)',
      pricePerLoadIQD: 'Price Per Load (IQD)',
      pricePerLoadDesc: 'Price charged per load/trip',
      hourlyRateIQD: 'Hourly Rate (IQD)',
      hourlyRateDesc: 'Rate per hour of work',
      from: 'From',
      to: 'To',
      quantity: 'Quantity'
    },
    ar: {
      // Login
      appTitle: 'نظام إدارة QR المحترف',
      appSubtitle: 'إدارة أصول المؤسسات',
      username: 'اسم المستخدم',
      password: 'كلمة المرور',
      signIn: 'تسجيل الدخول',
      invalidCredentials: 'اسم المستخدم أو كلمة المرور غير صحيحة',
      demo: 'تجريبي',
      admin: 'مدير',
      user: 'مستخدم',
      // Header
      welcome: 'مرحباً',
      logout: 'تسجيل خروج',
      // Navigation
      dashboard: 'لوحة التحكم',
      generator: 'المولد',
      scanner: 'الماسح',
      items: 'العناصر',
      history: 'السجل',
      workHours: 'ساعات العمل',
      tipperLoads: 'حمولات القلابات',
      analytics: 'التحليلات',
      users: 'المستخدمون',
      settings: 'الإعدادات',
      // Dashboard
      totalItems: 'إجمالي العناصر',
      active: 'نشط',
      maintenance: 'صيانة',
      todayScans: 'مسح اليوم',
      // Items
      addItem: 'إضافة عنصر',
      editItem: 'تعديل العنصر',
      search: 'بحث',
      allTypes: 'جميع الأنواع',
      allStatus: 'جميع الحالات',
      machine: 'آلة',
      employee: 'موظف',
      tool: 'أداة',
      tipper: 'قلاب',
      inactive: 'غير نشط',
      name: 'الاسم',
      number: 'الرقم',
      type: 'النوع',
      rate: 'السعر',
      actions: 'الإجراءات',
      location: 'الموقع',
      status: 'الحالة',
      hourlyRate: 'السعر بالساعة',
      pricePerLoad: 'السعر لكل حمولة',
      create: 'إنشاء',
      update: 'تحديث',
      // Scanner
      scanQR: 'مسح QR',
      scannedItem: 'العنصر الممسوح',
      checkIn: 'تسجيل دخول',
      checkOut: 'تسجيل خروج',
      logWorkHours: 'تسجيل ساعات العمل',
      enterHours: 'أدخل الساعات',
      submitHours: 'إرسال الساعات',
      pay: 'الدفع',
      // Tipper Loads
      logTipperLoad: 'تسجيل حمولة القلاب',
      loadType: 'نوع الحمولة',
      quantity: 'الكمية',
      unit: 'الوحدة',
      origin: 'المصدر',
      destination: 'الوجهة',
      estimatedCost: 'التكلفة المقدرة',
      submitTipperLoad: 'إرسال حمولة القلاب',
      soil: 'تربة',
      sand: 'رمل',
      gravel: 'حصى',
      rocks: 'صخور',
      debris: 'أنقاض',
      concrete: 'خرسانة',
      asphalt: 'إسفلت',
      other: 'أخرى',
      tons: 'طن',
      cubicMeters: 'متر مكعب',
      loads: 'حمولات',
      // Analytics
      advancedAnalytics: 'تحليلات متقدمة',
      timePeriodAnalysis: 'تحليل الفترة الزمنية',
      fromDate: 'من تاريخ',
      toDate: 'إلى تاريخ',
      groupBy: 'تجميع حسب',
      daily: 'يومي',
      weekly: 'أسبوعي',
      monthly: 'شهري',
      yearly: 'سنوي',
      tipperPerformance: 'أداء القلابات',
      totalLoads: 'إجمالي الحمولات',
      totalQuantity: 'إجمالي الكمية',
      totalRevenue: 'إجمالي الإيرادات',
      avgPerLoad: 'متوسط لكل حمولة',
      periodBreakdown: 'تفصيل الفترة',
      period: 'الفترة',
      loadTypeDistribution: 'توزيع أنواع الحمولات',
      topDestinations: 'أهم الوجهات',
      noData: 'لا توجد بيانات للفترة المحددة',
      // Settings
      systemSettings: 'إعدادات النظام',
      tipperLoadSettings: 'إعدادات حمولة القلاب',
      requireOriginDestination: 'طلب المصدر والوجهة',
      requireOriginDestinationDesc: 'عند التمكين، يجب على المستخدمين إدخال مواقع المصدر والوجهة عند تسجيل حمولات القلاب',
      defaultUnitForTipperLoads: 'الوحدة الافتراضية لحمولات القلاب',
      defaultUnitDesc: 'ستكون هذه الوحدة المحددة مسبقاً عند تسجيل حمولات قلاب جديدة',
      languageSettings: 'إعدادات اللغة',
      selectLanguage: 'اختر اللغة',
      languageDesc: 'اختر لغتك المفضلة للواجهة',
      settingsNote: 'تسري التغييرات في الإعدادات فوراً على جميع المستخدمين',
      // Users
      createUser: 'إنشاء مستخدم',
      editUser: 'تعديل مستخدم',
      email: 'البريد الإلكتروني',
      role: 'الدور',
      permissions: 'الصلاحيات',
      scanPermissions: 'صلاحيات المسح',
      canScanMachines: 'يمكنه مسح الآلات',
      canScanEmployees: 'يمكنه مسح الموظفين',
      canScanTools: 'يمكنه مسح الأدوات',
      canScanTippers: 'يمكنه مسح القلابات',
      canScanQR: 'يمكنه مسح QR',
      canGenerateQR: 'يمكنه إنشاء QR',
      canManageItems: 'يمكنه إدارة العناصر',
      canViewHistory: 'يمكنه عرض السجل',
      canLogWorkHours: 'يمكنه تسجيل ساعات العمل',
      canManageUsers: 'يمكنه إدارة المستخدمين',
      canExportData: 'يمكنه تصدير البيانات',
      canManageTippers: 'يمكنه إدارة القلابات',
      canLogTipperLoads: 'يمكنه تسجيل حمولات القلاب',
      // Common
      close: 'إغلاق',
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      edit: 'تعديل',
      download: 'تحميل',
      noRecords: 'لا توجد سجلات',
      price: 'السعر',
      date: 'التاريخ',
      time: 'الوقت',
      note: 'ملاحظة',
      // Additional
      qrCodeGenerator: 'مولد رمز QR',
      scan: 'مسح',
      scannerPlaceholder: 'أدخل: MCH001 أو {"number":"MCH001"}',
      quickTest: 'اختبار سريع',
      scanHistory: 'سجل المسح',
      action: 'الإجراء',
      by: 'بواسطة',
      allItems: 'جميع العناصر',
      totalHoursFiltered: 'إجمالي الساعات (مفلترة)',
      totalPayFiltered: 'إجمالي الدفع (مفلتر)',
      records: 'السجلات',
      hours: 'ساعات',
      revenue: 'الإيرادات',
      activeTippers: 'القلابات النشطة',
      loadTypes: 'أنواع الحمولات',
      notSpecified: 'غير محدد',
      totalLoadsAllTime: 'إجمالي الحمولات (كل الوقت)',
      pricePerLoadIQD: 'السعر لكل حمولة (دينار عراقي)',
      pricePerLoadDesc: 'السعر المحمل لكل حمولة/رحلة',
      hourlyRateIQD: 'السعر بالساعة (دينار عراقي)',
      hourlyRateDesc: 'السعر لكل ساعة عمل',
      from: 'من',
      to: 'إلى',
      quantity: 'الكمية'
    },
    ku: {
      // Login
      appTitle: 'سیستەمی بەڕێوەبردنی QR پیشەیی',
      appSubtitle: 'بەڕێوەبردنی سامانی دامەزراوە',
      username: 'ناوی بەکارهێنەر',
      password: 'وشەی نهێنی',
      signIn: 'چوونە ژوورەوە',
      invalidCredentials: 'ناوی بەکارهێنەر یان وشەی نهێنی هەڵەیە',
      demo: 'تاقیکردنەوە',
      admin: 'بەڕێوەبەر',
      user: 'بەکارهێنەر',
      // Header
      welcome: 'بەخێربێیت',
      logout: 'چوونە دەرەوە',
      // Navigation
      dashboard: 'داشبۆرد',
      generator: 'دروستکەر',
      scanner: 'سکانەر',
      items: 'بڕگەکان',
      history: 'مێژوو',
      workHours: 'کاتژمێری کار',
      tipperLoads: 'باری تیپەر',
      analytics: 'شیکاری',
      users: 'بەکارهێنەران',
      settings: 'ڕێکخستنەکان',
      // Dashboard
      totalItems: 'کۆی بڕگەکان',
      active: 'چالاک',
      maintenance: 'چاککردنەوە',
      todayScans: 'سکانی ئەمڕۆ',
      // Items
      addItem: 'زیادکردنی بڕگە',
      editItem: 'دەستکاریکردنی بڕگە',
      search: 'گەڕان',
      allTypes: 'هەموو جۆرەکان',
      allStatus: 'هەموو دۆخەکان',
      machine: 'ئامێر',
      employee: 'کارمەند',
      tool: 'ئامراز',
      tipper: 'تیپەر',
      inactive: 'ناچالاک',
      name: 'ناو',
      number: 'ژمارە',
      type: 'جۆر',
      rate: 'نرخ',
      actions: 'کردارەکان',
      location: 'شوێن',
      status: 'دۆخ',
      hourlyRate: 'نرخی کاتژمێر',
      pricePerLoad: 'نرخی هەر بارێک',
      create: 'دروستکردن',
      update: 'نوێکردنەوە',
      // Scanner
      scanQR: 'سکانکردنی QR',
      scannedItem: 'بڕگەی سکان کراو',
      checkIn: 'تۆمارکردنی هاتن',
      checkOut: 'تۆمارکردنی ڕۆیشتن',
      logWorkHours: 'تۆماری کاتژمێری کار',
      enterHours: 'کاتژمێر بنووسە',
      submitHours: 'ناردنی کاتژمێر',
      pay: 'پارەدان',
      // Tipper Loads
      logTipperLoad: 'تۆماری باری تیپەر',
      loadType: 'جۆری بار',
      quantity: 'بڕ',
      unit: 'یەکە',
      origin: 'سەرچاوە',
      destination: 'مەنزڵ',
      estimatedCost: 'تێچووی مەزەندەکراو',
      submitTipperLoad: 'ناردنی باری تیپەر',
      soil: 'خۆڵ',
      sand: 'لم',
      gravel: 'چەو',
      rocks: 'بەرد',
      debris: 'پاشماوە',
      concrete: 'کۆنکرێت',
      asphalt: 'ئەسفەڵت',
      other: 'ئەوانی تر',
      tons: 'تەن',
      cubicMeters: 'مەتری سێجا',
      loads: 'بارەکان',
      // Analytics
      advancedAnalytics: 'شیکاری پێشکەوتوو',
      timePeriodAnalysis: 'شیکاری ماوەی کات',
      fromDate: 'لە بەرواری',
      toDate: 'بۆ بەرواری',
      groupBy: 'پۆلێنکردن بەپێی',
      daily: 'ڕۆژانە',
      weekly: 'هەفتانە',
      monthly: 'مانگانە',
      yearly: 'ساڵانە',
      tipperPerformance: 'کارایی تیپەر',
      totalLoads: 'کۆی بارەکان',
      totalQuantity: 'کۆی بڕ',
      totalRevenue: 'کۆی داهات',
      avgPerLoad: 'مامناوەند بۆ هەر بار',
      periodBreakdown: 'وردەکاری ماوە',
      period: 'ماوە',
      loadTypeDistribution: 'دابەشبوونی جۆری بار',
      topDestinations: 'بەرچاوترین مەنزڵەکان',
      noData: 'هیچ زانیاریەک نییە بۆ ماوەی دیاریکراو',
      // Settings
      systemSettings: 'ڕێکخستنەکانی سیستەم',
      tipperLoadSettings: 'ڕێکخستنەکانی باری تیپەر',
      requireOriginDestination: 'پێویستی بە سەرچاوە و مەنزڵ',
      requireOriginDestinationDesc: 'کاتێک چالاک دەکرێت، پێویستە بەکارهێنەران شوێنی سەرچاوە و مەنزڵ بنووسن کاتێک باری تیپەر تۆمار دەکەن',
      defaultUnitForTipperLoads: 'یەکەی بنەڕەتی بۆ باری تیپەر',
      defaultUnitDesc: 'ئەمە یەکەی پێشدیاریکراو دەبێت کاتێک باری تیپەری نوێ تۆمار دەکەیت',
      languageSettings: 'ڕێکخستنەکانی زمان',
      selectLanguage: 'زمان هەڵبژێرە',
      languageDesc: 'زمانی دڵخوازت هەڵبژێرە بۆ ڕووکار',
      settingsNote: 'گۆڕانکاریەکانی ڕێکخستنەکان یەکسەر کاریگەری دەبێت بۆ هەموو بەکارهێنەران',
      // Users
      createUser: 'دروستکردنی بەکارهێنەر',
      editUser: 'دەستکاریکردنی بەکارهێنەر',
      email: 'ئیمەیڵ',
      role: 'ڕۆڵ',
      permissions: 'مۆڵەتەکان',
      scanPermissions: 'مۆڵەتەکانی سکان',
      canScanMachines: 'دەتوانێت ئامێرەکان سکان بکات',
      canScanEmployees: 'دەتوانێت کارمەندەکان سکان بکات',
      canScanTools: 'دەتوانێت ئامرازەکان سکان بکات',
      canScanTippers: 'دەتوانێت تیپەرەکان سکان بکات',
      canScanQR: 'دەتوانێت QR سکان بکات',
      canGenerateQR: 'دەتوانێت QR دروست بکات',
      canManageItems: 'دەتوانێت بڕگەکان بەڕێوە ببات',
      canViewHistory: 'دەتوانێت مێژوو ببینێت',
      canLogWorkHours: 'دەتوانێت کاتژمێری کار تۆمار بکات',
      canManageUsers: 'دەتوانێت بەکارهێنەران بەڕێوە ببات',
      canExportData: 'دەتوانێت زانیاری هەناردە بکات',
      canManageTippers: 'دەتوانێت تیپەرەکان بەڕێوە ببات',
      canLogTipperLoads: 'دەتوانێت باری تیپەر تۆمار بکات',
      // Common
      close: 'داخستن',
      save: 'پاشەکەوتکردن',
      cancel: 'هەڵوەشاندنەوە',
      delete: 'سڕینەوە',
      edit: 'دەستکاری',
      download: 'داگرتن',
      noRecords: 'هیچ تۆمارێک نییە',
      price: 'نرخ',
      date: 'بەروار',
      time: 'کات',
      note: 'تێبینی',
      // Additional
      qrCodeGenerator: 'دروستکەری کۆدی QR',
      scan: 'سکان',
      scannerPlaceholder: 'بنووسە: MCH001 یان {"number":"MCH001"}',
      quickTest: 'تاقیکردنەوەی خێرا',
      scanHistory: 'مێژووی سکان',
      action: 'کردار',
      by: 'لەلایەن',
      allItems: 'هەموو بڕگەکان',
      totalHoursFiltered: 'کۆی کاتژمێرەکان (فلتەرکراو)',
      totalPayFiltered: 'کۆی پارەدان (فلتەرکراو)',
      records: 'تۆمارەکان',
      hours: 'کاتژمێر',
      revenue: 'داهات',
      activeTippers: 'تیپەرە چالاکەکان',
      loadTypes: 'جۆرەکانی بار',
      notSpecified: 'دیاری نەکراوە',
      totalLoadsAllTime: 'کۆی بارەکان (هەموو کات)',
      pricePerLoadIQD: 'نرخ بۆ هەر بارێک (دینار)',
      pricePerLoadDesc: 'نرخی بار بۆ هەر بار/گەشت',
      hourlyRateIQD: 'نرخی کاتژمێری (دینار)',
      hourlyRateDesc: 'نرخ بۆ هەر کاتژمێرێکی کار',
      from: 'لە',
      to: 'بۆ',
      quantity: 'بڕ'
    }
  };

  // Use imported translation function
  const t = getTranslation(language);

  // Loading states
  const [isScannerLoading, setIsScannerLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Pagination states
  const [itemsPage, setItemsPage] = useState(1);
  const [itemsPageSize, setItemsPageSize] = useState(10);
  const [scansPage, setScansPage] = useState(1);
  const [scansPageSize, setScansPageSize] = useState(10);
  const [workHoursPage, setWorkHoursPage] = useState(1);
  const [workHoursPageSize, setWorkHoursPageSize] = useState(10);
  const [tipperLoadsPage, setTipperLoadsPage] = useState(1);
  const [tipperLoadsPageSize, setTipperLoadsPageSize] = useState(10);
  const [usersPage, setUsersPage] = useState(1);
  const [usersPageSize, setUsersPageSize] = useState(10);

  // Form validation states
  const [formErrors, setFormErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});

  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({ name: '', number: '', type: 'machine', status: 'active', location: '', hourlyRate: 35000, pricePerLoad: 75000 });
  const [scanInput, setScanInput] = useState('');
  const [scannedData, setScannedData] = useState(null);
  const [showScanPopup, setShowScanPopup] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [workHoursInput, setWorkHoursInput] = useState('');
  const [scanNote, setScanNote] = useState('');
  const [filters, setFilters] = useState({ search: '', type: 'all', status: 'all', dateFrom: '', dateTo: '', itemFilter: 'all' });
  const [scanMode, setScanMode] = useState('manual'); // 'manual' or 'camera'
  const [selectedItems, setSelectedItems] = useState([]); // For bulk operations
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [isScannerActive, setIsScannerActive] = useState(false);
  const scannerRef = useRef(null);
  const html5QrCodeRef = useRef(null);
  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [analyticsDateRange, setAnalyticsDateRange] = useState({ from: '', to: '' });
  const [analyticsGroupBy, setAnalyticsGroupBy] = useState('day');
  const [tipperLoadType, setTipperLoadType] = useState('soil');
  const [tipperLoadQuantity, setTipperLoadQuantity] = useState('');
  const [tipperLoadUnit, setTipperLoadUnit] = useState('tons');
  const [tipperOrigin, setTipperOrigin] = useState('');
  const [tipperDestination, setTipperDestination] = useState('');
  const [newUser, setNewUser] = useState({
    username: '', password: '', name: '', email: '', role: 'user',
    permissions: { canScanMachines: true, canScanEmployees: true, canScanTools: true, canScanTippers: true, canGenerateQR: false, canManageItems: false, canViewHistory: true, canLogWorkHours: true, canManageUsers: false, canExportData: false, canManageTippers: false, canLogTipperLoads: true }
  });
  const [profileForm, setProfileForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '', email: '' });
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Dashboard customization
  const [dashboardWidgets, setDashboardWidgets] = useState({
    stats: { visible: true, order: 1 },
    scanActivity: { visible: true, order: 2 },
    itemsByType: { visible: true, order: 3 },
    workHours: { visible: true, order: 4 },
    tipperLoads: { visible: true, order: 5 },
    recentScans: { visible: true, order: 6 },
    quickActions: { visible: true, order: 7 }
  });
  const [showWidgetCustomizer, setShowWidgetCustomizer] = useState(false);

  // Advanced Filters
  const [advancedFilters, setAdvancedFilters] = useState({
    types: [],
    statuses: [],
    dateRange: { start: '', end: '' },
    hourlyRateMin: '',
    hourlyRateMax: '',
    pricePerLoadMin: '',
    pricePerLoadMax: '',
    location: ''
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [savedFilters, setSavedFilters] = useState([]);
  const [filterName, setFilterName] = useState('');

  // ===== DATABASE INITIALIZATION =====
  // Load data from IndexedDB on component mount
  useEffect(() => {
    const initializeDatabases = async () => {
      try {
        setIsLoadingDatabase(true);
        setDatabaseError(null);

        // Define default data for first-time users
        const defaultUsers = [
          {
            username: 'admin',
            password: 'admin123',
            role: 'admin',
            name: 'Admin User',
            email: 'admin@company.com',
            permissions: {
              canScanMachines: true,
              canScanEmployees: true,
              canScanTools: true,
              canScanTippers: true,
              canGenerateQR: true,
              canManageItems: true,
              canViewHistory: true,
              canLogWorkHours: true,
              canManageUsers: true,
              canExportData: true,
              canManageTippers: true,
              canLogTipperLoads: true
            }
          },
          {
            username: 'user1',
            password: 'user123',
            role: 'user',
            name: 'John Doe',
            email: 'john@company.com',
            permissions: {
              canScanMachines: true,
              canScanEmployees: true,
              canScanTools: true,
              canScanTippers: true,
              canGenerateQR: true,
              canManageItems: false,
              canViewHistory: true,
              canLogWorkHours: true,
              canManageUsers: false,
              canExportData: false,
              canManageTippers: false,
              canLogTipperLoads: true
            }
          }
        ];

        const defaultItems = [
          { name: 'CNC Machine A1', number: 'MCH001', type: 'machine', status: 'active', location: 'Factory Floor 1', hourlyRate: 50000 },
          { name: 'Alice Johnson', number: 'EMP001', type: 'employee', status: 'active', location: 'Department A', hourlyRate: 35000 },
          { name: 'Welding Tool Set', number: 'TOOL001', type: 'tool', status: 'maintenance', location: 'Storage Room 2', hourlyRate: 25000 },
          { name: 'Tipper Truck T1', number: 'TIP001', type: 'tipper', status: 'active', location: 'Yard', hourlyRate: 0, pricePerLoad: 75000 }
        ];

        // Using API backend - default data exists on server (run seed command on backend)
        // No need to initialize - data is on the server

        // Initialize empty state
        setData({
          users: [],
          items: [],
          scans: [],
          workHours: [],
          tipperLoads: [],
          auditLogs: []
        });

        setIsLoadingDatabase(false);
      } catch (error) {
        console.error('Database initialization error:', error);
        setDatabaseError(error.message);
        setIsLoadingDatabase(false);
      }
    };

    initializeDatabases();
  }, []); // Run once on mount

  // ===== RESTORE SESSION ON PAGE LOAD =====
  useEffect(() => {
    const restoreSession = async () => {
      // Check if there's a valid JWT token
      const token = localStorage.getItem('jwt_token');
      if (!token) return;

      // Check if there's a valid session
      const session = getSession();
      if (!session) {
        // Token exists but session expired, clear token
        localStorage.removeItem('jwt_token');
        return;
      }

      try {
        // Try to get current user from API using the stored token
        const response = await fetch(`${process.env.REACT_APP_API_URL || `${window.location.protocol}//${window.location.hostname}:8000/api`}/user`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
          }
        });

        if (response.ok) {
          const userData = await response.json();

          // Add permissions based on role
          const userWithPermissions = {
            ...userData.user || userData,
            permissions: getPermissionsByRole((userData.user || userData).role)
          };

          setCurrentUser(userWithPermissions);

          // Load all data after restoring session
          try {
            const [users, items, scans, workHours, tipperLoads] = await Promise.all([
              usersDB.getAll(),
              itemsDB.getAll(),
              scansDB.getAll(),
              workHoursDB.getAll(),
              tipperLoadsDB.getAll()
            ]);

            setData({
              users: users || [],
              items: items || [],
              scans: scans || [],
              workHours: workHours || [],
              tipperLoads: tipperLoads || [],
              auditLogs: []
            });
          } catch (error) {
            console.error('Error loading data:', error);
          }
        } else {
          // Token is invalid, clear it
          localStorage.removeItem('jwt_token');
          clearSession();
        }
      } catch (error) {
        console.error('Session restore error:', error);
        // If there's an error, clear the token
        localStorage.removeItem('jwt_token');
        clearSession();
      }
    };

    restoreSession();
  }, []); // Run once on mount

  // ===== AUTO-SAVE TO DATABASE =====
  // Automatically save data to databases whenever it changes
  useEffect(() => {
    const saveToDatabase = async () => {
      if (isLoadingDatabase) return; // Don't save during initial load

      try {
        // Save happens in individual CRUD operations
        // This effect is just for logging
        console.log('Data updated in memory');
      } catch (error) {
        console.error('Auto-save error:', error);
      }
    };

    saveToDatabase();
  }, [data, isLoadingDatabase]);

  const stats = {
    totalItems: data.items.length,
    activeItems: data.items.filter(i => i.status === 'active').length,
    maintenanceItems: data.items.filter(i => i.status === 'maintenance').length,
    todayScans: data.scans.filter(s => new Date(s.timestamp).toDateString() === new Date().toDateString()).length,
    totalWorkHours: data.workHours.reduce((sum, wh) => sum + wh.hours, 0)
  };

  // Chart data preparation
  const last7Days = Array.from({length: 7}, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d;
  }).reverse();

  const scanActivityData = last7Days.map(date => ({
    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    scans: data.scans.filter(s => {
      const scanDate = new Date(s.timestamp);
      return scanDate.toDateString() === date.toDateString();
    }).length
  }));

  const itemsByTypeData = [
    { name: t('machine'), value: data.items.filter(i => i.type === 'machine').length },
    { name: t('employee'), value: data.items.filter(i => i.type === 'employee').length },
    { name: t('tool'), value: data.items.filter(i => i.type === 'tool').length },
    { name: t('tipper'), value: data.items.filter(i => i.type === 'tipper').length }
  ].filter(item => item.value > 0);

  const workHoursByEmployeeData = data.workHours
    .reduce((acc, wh) => {
      const existing = acc.find(a => a.name === wh.employeeName);
      if (existing) {
        existing.hours += wh.hours;
      } else {
        acc.push({ name: wh.employeeName, hours: wh.hours });
      }
      return acc;
    }, [])
    .sort((a, b) => b.hours - a.hours)
    .slice(0, 10);

  const statusDistributionData = [
    { name: t('active'), value: stats.activeItems },
    { name: t('inactive'), value: data.items.filter(i => i.status === 'inactive').length },
    { name: t('maintenance'), value: stats.maintenanceItems }
  ].filter(item => item.value > 0);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      // Authenticate user using database
      const user = await usersDB.authenticate(loginForm.username, loginForm.password);

      if (user) {
        // Add permissions based on role
        const userWithPermissions = {
          ...user,
          permissions: getPermissionsByRole(user.role)
        };

        setCurrentUser(userWithPermissions);
        setLoginError('');
        // Create session with rememberMe option
        createSession(userWithPermissions, rememberMe);

        // Load all data from API after successful login
        try {
          const [users, items, scans, workHours, tipperLoads] = await Promise.all([
            usersDB.getAll(),
            itemsDB.getAll(),
            scansDB.getAll(),
            workHoursDB.getAll(),
            tipperLoadsDB.getAll()
          ]);

          // Add audit log for successful login
          const auditLog = addAuditLog(
            data.auditLogs,
            AuditActions.USER_LOGIN,
            userWithPermissions,
            { username: userWithPermissions.username, role: userWithPermissions.role }
          );

          // Update state with loaded data
          setData({
            users: users || [],
            items: items || [],
            scans: scans || [],
            workHours: workHours || [],
            tipperLoads: tipperLoads || [],
            auditLogs: auditLog
          });

          addNotification('success', 'Welcome Back!', `You have successfully logged in as ${userWithPermissions.name}`);
        } catch (error) {
          console.error('Error loading data:', error);
          showToast.error('Failed to load data from server');
        }
      } else {
        setLoginError('Invalid username or password');
      }
    } catch (error) {
      console.error('Login error:', error);
      // Display the actual error message to help diagnose issues
      setLoginError(error.message || 'An error occurred during login. Please try again.');
    }
  };

  const handleLogout = async () => {
    // Call API logout to invalidate token
    try {
      await usersDB.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }

    // Add audit log for logout
    if (currentUser) {
      const auditLog = addAuditLog(
        data.auditLogs,
        AuditActions.USER_LOGOUT,
        currentUser,
        { username: currentUser.username }
      );
      setData({ ...data, auditLogs: auditLog });
    }
    clearSession();
    setCurrentUser(null);
    showToast.info('Logged out successfully');
  };

  const saveItem = async () => {
    if (!itemForm.name || !itemForm.number) {
      showToast.error('Please fill in name and number');
      return;
    }

    // Check validations
    const itemNameValid = formErrors.itemName?.valid;
    const itemNumberValid = formErrors.itemNumber?.valid;

    if (!itemNameValid || !itemNumberValid) {
      showToast.error('Please fix validation errors');
      return;
    }

    try {
      if (editingItem) {
        // Get the current item from database to preserve all fields
        const currentItem = await itemsDB.getById(editingItem.id);

        // Update existing item in database - merge current item with form data
        const updatedItem = {
          ...currentItem,
          ...itemForm,
          id: editingItem.id
        };

        console.log('Updating item:', updatedItem);
        await itemsDB.update(updatedItem);

        // Reload items from database
        const items = await itemsDB.getAll();
        const auditLog = addAuditLog(
          data.auditLogs,
          AuditActions.ITEM_UPDATED,
          currentUser,
          { itemName: itemForm.name, itemNumber: itemForm.number, type: itemForm.type }
        );
        setData({ ...data, items, auditLogs: auditLog });
        showToast.success('Item updated successfully');
        addNotification('success', 'Item Updated', `${itemForm.name} (${itemForm.number}) has been updated`);
      } else {
        // Create new item in database
        await itemsDB.add(itemForm);

        // Reload items from database
        const items = await itemsDB.getAll();
        const auditLog = addAuditLog(
          data.auditLogs,
          AuditActions.ITEM_CREATED,
          currentUser,
          { itemName: itemForm.name, itemNumber: itemForm.number, type: itemForm.type }
        );
        setData({ ...data, items, auditLogs: auditLog });
        showToast.success('Item created successfully');
        addNotification('success', 'Item Created', `${itemForm.name} (${itemForm.number}) has been added to the system`);
      }
      setShowItemForm(false);
      setEditingItem(null);
      setItemForm({ name: '', number: '', type: 'machine', status: 'active', location: '', hourlyRate: 35000, pricePerLoad: 75000 });
      setFormErrors({});
      setTouchedFields({});
    } catch (error) {
      showToast.error(`Failed to save item: ${error.message}`);
      console.error('Error saving item:', error);
    }
  };

  const deleteItem = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        const deletedItem = data.items.find(item => item.id === id);

        // Delete from database
        await itemsDB.delete(id);

        // Reload items from database
        const items = await itemsDB.getAll();
        const auditLog = addAuditLog(
          data.auditLogs,
          AuditActions.ITEM_DELETED,
          currentUser,
          { itemName: deletedItem?.name, itemNumber: deletedItem?.number, type: deletedItem?.type }
        );
        setData({ ...data, items, auditLogs: auditLog });
        showToast.success('Item deleted successfully');
        addNotification('warning', 'Item Deleted', `${deletedItem?.name} (${deletedItem?.number}) has been removed`);
      } catch (error) {
        showToast.error(`Failed to delete item: ${error.message}`);
        console.error('Error deleting item:', error);
      }
    }
  };

  // Bulk operations
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedItems(paginatedItems.map(item => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSelectItem = (id) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(itemId => itemId !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedItems.length === 0) {
      showToast.warning('No items selected');
      return;
    }

    if (window.confirm(`Are you sure you want to delete ${selectedItems.length} item(s)?`)) {
      try {
        const deletedItems = data.items.filter(item => selectedItems.includes(item.id));

        // Delete all selected items from database
        await Promise.all(selectedItems.map(id => itemsDB.delete(id)));

        // Reload items from database
        const items = await itemsDB.getAll();

        // Add audit logs for each deleted item
        let auditLogs = data.auditLogs;
        deletedItems.forEach(deletedItem => {
          auditLogs = addAuditLog(
            auditLogs,
            AuditActions.ITEM_DELETED,
            currentUser,
            { itemName: deletedItem.name, itemNumber: deletedItem.number, type: deletedItem.type }
          );
        });

        setData({ ...data, items, auditLogs });
        setSelectedItems([]);
        showToast.success(`${selectedItems.length} item(s) deleted successfully`);
      } catch (error) {
        showToast.error(`Failed to delete items: ${error.message}`);
        console.error('Error bulk deleting items:', error);
      }
    }
  };

  const handleBulkStatusChange = async (newStatus) => {
    if (selectedItems.length === 0) {
      showToast.warning('No items selected');
      return;
    }

    try {
      // Update status for all selected items in database
      const itemsToUpdate = data.items.filter(item => selectedItems.includes(item.id));
      await Promise.all(
        itemsToUpdate.map(item => itemsDB.updateStatus(item.id, newStatus))
      );

      // Reload items from database
      const items = await itemsDB.getAll();

      // Add audit logs for each updated item
      let auditLogs = data.auditLogs;
      selectedItems.forEach(itemId => {
        const item = data.items.find(i => i.id === itemId);
        auditLogs = addAuditLog(
          auditLogs,
          AuditActions.ITEM_UPDATED,
          currentUser,
          { itemName: item?.name, itemNumber: item?.number, changes: { status: newStatus } }
        );
      });

      setData({ ...data, items, auditLogs });
      setSelectedItems([]);
      showToast.success(`${selectedItems.length} item(s) updated to ${newStatus}`);
    } catch (error) {
      showToast.error(`Failed to update items: ${error.message}`);
      console.error('Error bulk updating items:', error);
    }
  };

  // Generate QR code for download
  const downloadQRCode = async (item) => {
    try {
      const qrData = JSON.stringify({ number: item.number, name: item.name, type: item.type });
      const qrCodeDataUrl = await QRCodeLib.toDataURL(qrData, {
        width: 512,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      const link = document.createElement('a');
      link.href = qrCodeDataUrl;
      link.download = `QR-${item.number}-${item.name}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Add audit log
      const auditLog = addAuditLog(
        data.auditLogs,
        AuditActions.QR_GENERATED,
        currentUser,
        { itemName: item.name, itemNumber: item.number, type: item.type }
      );
      setData({ ...data, auditLogs: auditLog });

      showToast.success('QR code downloaded successfully');
    } catch (error) {
      console.error('Error generating QR code:', error);
      showToast.error('Failed to generate QR code');
    }
  };

  // Start camera scanner
  const startCameraScanner = async () => {
    try {
      setIsScannerLoading(true);
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode("qr-reader");
      }

      await html5QrCodeRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        (decodedText) => {
          handleScannedCode(decodedText);
          stopCameraScanner();
        },
        (errorMessage) => {
          // Silent error handling for scanning process
        }
      );
      setIsScannerActive(true);
      setIsScannerLoading(false);
    } catch (error) {
      console.error('Error starting camera:', error);
      setIsScannerLoading(false);

      // Provide helpful error message based on the error type
      if (error.name === 'NotAllowedError' || error.message.includes('Permission denied')) {
        showToast.error('Camera access denied. Please allow camera permissions in your browser settings.');
      } else if (error.name === 'NotFoundError') {
        showToast.error('No camera found. Please connect a camera and try again.');
      } else if (error.message.includes('secure') || error.message.includes('HTTPS') || window.location.protocol === 'http:' && window.location.hostname !== 'localhost') {
        showToast.error('Camera requires HTTPS. When accessing from network, camera may not work over HTTP. Use manual QR input or access via localhost.');
      } else {
        showToast.error('Failed to start camera. Please check browser permissions and try again.');
      }
    }
  };

  // Stop camera scanner
  const stopCameraScanner = async () => {
    try {
      if (html5QrCodeRef.current && isScannerActive) {
        const state = html5QrCodeRef.current.getState();
        if (state === 2) { // Scanner is running
          await html5QrCodeRef.current.stop();
        }
        setIsScannerActive(false);
      }
    } catch (error) {
      console.error('Error stopping camera:', error);
      setIsScannerActive(false);
    }
  };

  // Handle scanned QR code
  const handleScannedCode = (decodedText) => {
    let itemNumber = decodedText.trim();

    // Try to parse as JSON first
    if (decodedText.startsWith('{')) {
      try {
        const parsed = JSON.parse(decodedText);
        itemNumber = parsed.number;
      } catch (e) {
        // If not valid JSON, try to find item by name or number
      }
    }

    // Try to find by number first, then by name
    let item = data.items.find(i => i.number === itemNumber);
    if (!item) {
      item = data.items.find(i => i.name.toLowerCase() === itemNumber.toLowerCase());
    }

    if (item) {
      // Check permissions based on item type
      const canScan =
        (item.type === 'machine' && currentUser?.permissions?.canScanMachines) ||
        (item.type === 'employee' && currentUser?.permissions?.canScanEmployees) ||
        (item.type === 'tool' && currentUser?.permissions?.canScanTools) ||
        (item.type === 'tipper' && currentUser?.permissions?.canScanTippers);

      if (!canScan) {
        showToast.error(`You don't have permission to scan ${item.type}s`);
        return;
      }

      setScannedData(item);
      setTipperLoadUnit(settings.defaultTipperLoadUnit);
      setShowScanPopup(true);
      setScanInput('');
    } else {
      showToast.error(`Item not found: ${itemNumber}`);
    }
  };

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current) {
        try {
          const state = html5QrCodeRef.current.getState();
          if (state === 2) { // Scanner is running
            html5QrCodeRef.current.stop().catch(() => {});
          }
        } catch (error) {
          // Ignore errors during cleanup
        }
      }
    };
  }, []);

  // Stop camera when switching away from scanner tab
  useEffect(() => {
    if (activeTab !== 'scanner' && isScannerActive) {
      stopCameraScanner();
    }
  }, [activeTab, isScannerActive]);

  // Setup keyboard shortcuts
  useEffect(() => {
    const shortcuts = setupKeyboardShortcuts({
      onSearch: () => {
        setShowGlobalSearch(true);
        setGlobalSearchQuery('');
      },
      onNewItem: () => {
        if (currentUser?.permissions?.canManageItems) {
          setShowItemForm(true);
          setEditingItem(null);
          setItemForm({ name: '', number: '', type: 'machine', status: 'active', location: '', hourlyRate: 35000, pricePerLoad: 75000 });
        }
      },
      onSave: () => {
        // Save active form if any
        if (showItemForm) {
          saveItem();
        } else if (showUserForm) {
          createUser();
        }
      },
      onCancel: () => {
        // Close any open modals
        setShowItemForm(false);
        setShowUserForm(false);
        setShowScanPopup(false);
        setShowGlobalSearch(false);
        setShowShortcutsModal(false);
      },
      onExport: () => {
        if (currentUser?.permissions?.canExportData) {
          if (activeTab === 'items') {
            handleExportItems('excel');
          } else if (activeTab === 'history') {
            handleExportScans('excel');
          }
        }
      },
      onToggleDarkMode: () => {
        setDarkMode(!darkMode);
      },
      onShowHelp: () => {
        setShowShortcutsModal(true);
      }
    });

    return () => {
      // Cleanup keyboard shortcuts
      if (shortcuts) shortcuts();
    };
  }, [currentUser, showItemForm, showUserForm, showScanPopup, activeTab, darkMode]);

  // Session management - check every minute
  useEffect(() => {
    if (!currentUser) return;

    const sessionCheck = setInterval(() => {
      const session = getSession();

      if (!session) {
        // Session expired
        showToast.warning('Session expired. Please login again.');
        handleLogout();
        return;
      }

      // Check if session is expiring soon (within 5 minutes)
      if (isSessionExpiringSoon()) {
        showToast.warning('Your session will expire in 5 minutes. Please save your work.');
      }

      // Update activity
      updateSessionActivity();
    }, 60000); // Check every minute

    return () => clearInterval(sessionCheck);
  }, [currentUser]);

  // Auto-backup to localStorage when data changes
  useEffect(() => {
    if (currentUser) {
      autoBackup(data);
    }
  }, [data, currentUser]);

  // Setup WebSocket listeners for real-time updates
  useEffect(() => {
    if (!currentUser) return;

    // Initialize WebSocket connection
    initializeWebSocket();

    // Subscribe to data changes
    const unsubscribe = subscribeToDataChanges({
      items: {
        created: (item) => {
          setData(prev => ({
            ...prev,
            items: [...prev.items, item]
          }));
          showToast.success(`New item "${item.name}" added`);
        },
        updated: (item) => {
          setData(prev => ({
            ...prev,
            items: prev.items.map(i => i.id === item.id ? item : i)
          }));
          showToast.info(`Item "${item.name}" updated`);
        },
        deleted: (data) => {
          setData(prev => ({
            ...prev,
            items: prev.items.filter(i => i.id !== data.id)
          }));
          showToast.warning('Item deleted');
        }
      },
      users: {
        created: (user) => {
          setData(prev => ({
            ...prev,
            users: [...prev.users, user]
          }));
          showToast.success(`New user "${user.username}" added`);
        },
        updated: (user) => {
          setData(prev => ({
            ...prev,
            users: prev.users.map(u => u.id === user.id ? user : u)
          }));
          showToast.info(`User "${user.username}" updated`);
        },
        deleted: (data) => {
          setData(prev => ({
            ...prev,
            users: prev.users.filter(u => u.id !== data.id)
          }));
          showToast.warning('User deleted');
        }
      },
      scans: {
        created: (scan) => {
          setData(prev => ({
            ...prev,
            scans: [scan, ...prev.scans]
          }));
          showToast.success('New scan recorded');
        },
        deleted: (data) => {
          setData(prev => ({
            ...prev,
            scans: prev.scans.filter(s => s.id !== data.id)
          }));
        }
      },
      'work-hours': {
        created: (workHour) => {
          setData(prev => ({
            ...prev,
            workHours: [workHour, ...prev.workHours]
          }));
          showToast.success('Work hours recorded');
        },
        updated: (workHour) => {
          setData(prev => ({
            ...prev,
            workHours: prev.workHours.map(w => w.id === workHour.id ? workHour : w)
          }));
        },
        deleted: (data) => {
          setData(prev => ({
            ...prev,
            workHours: prev.workHours.filter(w => w.id !== data.id)
          }));
        }
      },
      'tipper-loads': {
        created: (tipperLoad) => {
          setData(prev => ({
            ...prev,
            tipperLoads: [tipperLoad, ...prev.tipperLoads]
          }));
          showToast.success('Tipper load recorded');
        },
        updated: (tipperLoad) => {
          setData(prev => ({
            ...prev,
            tipperLoads: prev.tipperLoads.map(t => t.id === tipperLoad.id ? tipperLoad : t)
          }));
        },
        deleted: (data) => {
          setData(prev => ({
            ...prev,
            tipperLoads: prev.tipperLoads.filter(t => t.id !== data.id)
          }));
        }
      }
    });

    // Cleanup on unmount
    return () => {
      unsubscribe();
      disconnectWebSocket();
    };
  }, [currentUser]);

  const simulateScan = () => {
    handleScannedCode(scanInput);
  };

  const simulateScanOld = () => {
    let itemNumber = scanInput.trim();
    if (itemNumber.startsWith('{')) {
      try {
        itemNumber = JSON.parse(itemNumber).number;
      } catch (e) {
        showToast.error('Invalid QR code format');
        return;
      }
    }
    const item = data.items.find(i => i.number === itemNumber);
    if (item) {
      setScannedData(item);
      setTipperLoadUnit(settings.defaultTipperLoadUnit);
      setShowScanPopup(true);
    } else {
      showToast.error('Item not found');
    }
  };

  const submitScanAction = async (actionType) => {
    if (!currentUser || !scannedData) return;
    const timestamp = new Date().toISOString();

    try {
      if (actionType === 'tipperLoad') {
      if (!tipperLoadQuantity || parseFloat(tipperLoadQuantity) <= 0) {
        showToast.error('Please enter valid quantity');
        return;
      }
      if (settings.requireOriginDestination && (!tipperOrigin || !tipperDestination)) {
        showToast.error('Please enter origin and destination');
        return;
      }

      const loadPrice = scannedData.pricePerLoad || 75000;

      // Add tipper load to database
      await tipperLoadsDB.add({
        tipperName: scannedData.name,
        tipperNumber: scannedData.number,
        loadType: tipperLoadType,
        quantity: parseFloat(tipperLoadQuantity),
        unit: tipperLoadUnit,
        origin: tipperOrigin || '',
        destination: tipperDestination || '',
        pricePerLoad: loadPrice,
        totalCost: parseFloat(tipperLoadQuantity) * loadPrice,
        date: timestamp,
        submittedBy: currentUser.username,
        notes: scanNote
      });

      // Reload tipper loads from database
      const tipperLoads = await tipperLoadsDB.getAll();
      const auditLog = addAuditLog(
        data.auditLogs,
        AuditActions.TIPPER_LOAD_LOGGED,
        currentUser,
        { tipperName: scannedData.name, quantity: parseFloat(tipperLoadQuantity), destination: tipperDestination }
      );
      setData({ ...data, tipperLoads, auditLogs: auditLog });
      setTipperLoadQuantity('');
      setTipperOrigin('');
      setTipperDestination('');
    } else if (actionType === 'workHours') {
      if (!workHoursInput || parseFloat(workHoursInput) <= 0) {
        showToast.error('Please enter valid hours');
        return;
      }

      // Add work hours to database
      await workHoursDB.add({
        name: scannedData.name,
        number: scannedData.number,
        type: scannedData.type,
        hours: parseFloat(workHoursInput),
        hourlyRate: scannedData.hourlyRate,
        totalPay: parseFloat(workHoursInput) * scannedData.hourlyRate,
        date: timestamp,
        submittedBy: currentUser.username
      });

      // Reload work hours from database
      const workHours = await workHoursDB.getAll();
      const auditLog = addAuditLog(
        data.auditLogs,
        AuditActions.WORK_HOURS_LOGGED,
        currentUser,
        { employeeName: scannedData.name, hours: parseFloat(workHoursInput) }
      );
      setData({ ...data, workHours, auditLogs: auditLog });
      setWorkHoursInput('');
    } else {
      // Add scan to database
      await scansDB.add({
        itemNumber: scannedData.number,
        itemName: scannedData.name,
        itemType: scannedData.type,
        action: actionType,
        submittedBy: currentUser.username,
        timestamp: timestamp
      });

      // Reload scans from database
      const scans = await scansDB.getAll();
      const auditLog = addAuditLog(
        data.auditLogs,
        AuditActions.ITEM_SCANNED,
        currentUser,
        { itemName: scannedData.name, itemNumber: scannedData.number, action: actionType }
      );
      setData({ ...data, scans, auditLogs: auditLog });
      }

      showToast.success(`${actionType === 'tipperLoad' ? 'Tipper load' : actionType === 'workHours' ? 'Work hours' : 'Scan'} recorded successfully`);
      setScanNote('');
      setShowScanPopup(false);
      setScannedData(null);
    } catch (error) {
      console.error('Error recording scan:', error);
      showToast.error(`Failed to record ${actionType}: ${error.message}`);
    }
  };

  const createUser = async () => {
    // When editing, password is optional. When creating, it's required.
    if (!newUser.username || !newUser.name) {
      showToast.error('Please fill all required fields');
      return;
    }

    // When creating a new user, password is required
    if (!editingUser && !newUser.password) {
      showToast.error('Password is required for new users');
      return;
    }

    // Check validations
    const usernameValid = formErrors.username?.valid !== false; // true if valid or not validated yet
    const emailValid = !newUser.email || formErrors.email?.valid !== false;
    // Password validation only required when creating new user or when password is being changed
    const passwordValid = !editingUser ? (formErrors.password?.valid !== false) : true;

    if (!usernameValid || !emailValid || !passwordValid) {
      showToast.error('Please fix validation errors');
      return;
    }

    try {
      if (editingUser) {
        // Update existing user in database
        // Don't send password if it's empty (not being changed)
        const updateData = { ...newUser, id: editingUser.id };
        if (!newUser.password) {
          delete updateData.password;
        }
        await usersDB.update(updateData);

        // Reload users from database
        const users = await usersDB.getAll();
        const auditLog = addAuditLog(
          data.auditLogs,
          AuditActions.USER_UPDATED,
          currentUser,
          { username: newUser.username, name: newUser.name, role: newUser.role }
        );
        setData({ ...data, users, auditLogs: auditLog });
        showToast.success('User updated successfully');
        addNotification('info', 'User Updated', `User ${newUser.name} (${newUser.username}) has been updated`);
      } else {
        // Create new user in database
        await usersDB.add(newUser);

        // Reload users from database
        const users = await usersDB.getAll();
        const auditLog = addAuditLog(
          data.auditLogs,
          AuditActions.USER_CREATED,
          currentUser,
          { username: newUser.username, name: newUser.name, role: newUser.role }
        );
        setData({ ...data, users, auditLogs: auditLog });
        showToast.success('User created successfully');
        addNotification('success', 'User Created', `New user ${newUser.name} (${newUser.username}) has been added`);
      }
      setNewUser({
        username: '', password: '', name: '', email: '', role: 'user',
        permissions: { canScanMachines: true, canScanEmployees: true, canScanTools: true, canScanTippers: true, canGenerateQR: false, canManageItems: false, canViewHistory: true, canLogWorkHours: true, canManageUsers: false, canExportData: false, canManageTippers: false, canLogTipperLoads: true }
      });
      setFormErrors({});
      setTouchedFields({});
      setShowUserForm(false);
      setEditingUser(null);
    } catch (error) {
      showToast.error(`Failed to save user: ${error.message}`);
      console.error('Error saving user:', error);
    }
  };

  const deleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const deletedUser = data.users.find(user => user.id === id);

        // Delete from database
        await usersDB.delete(id);

        // Reload users from database
        const users = await usersDB.getAll();
        const auditLog = addAuditLog(
          data.auditLogs,
          AuditActions.USER_DELETED,
          currentUser,
          { username: deletedUser?.username, name: deletedUser?.name, role: deletedUser?.role }
        );
        setData({ ...data, users, auditLogs: auditLog });
        showToast.success('User deleted successfully');
      } catch (error) {
        showToast.error(`Failed to delete user: ${error.message}`);
        console.error('Error deleting user:', error);
      }
    }
  };

  // Profile management
  const handleChangePassword = async () => {
    if (!profileForm.currentPassword || !profileForm.newPassword || !profileForm.confirmPassword) {
      showToast.error('Please fill in all password fields');
      return;
    }

    if (currentUser.password !== profileForm.currentPassword) {
      showToast.error('Current password is incorrect');
      return;
    }

    if (profileForm.newPassword !== profileForm.confirmPassword) {
      showToast.error('New passwords do not match');
      return;
    }

    if (profileForm.newPassword.length < 6) {
      showToast.error('Password must be at least 6 characters');
      return;
    }

    try {
      // Update password in database
      await usersDB.updatePassword(currentUser.id, profileForm.newPassword);

      // Reload users from database
      const users = await usersDB.getAll();
      const auditLog = addAuditLog(
        data.auditLogs,
        AuditActions.USER_UPDATED,
        currentUser,
        { username: currentUser.username, changes: 'Password changed' }
      );

      setData({ ...data, users, auditLogs: auditLog });
      setCurrentUser({ ...currentUser, password: profileForm.newPassword });
      setProfileForm({ currentPassword: '', newPassword: '', confirmPassword: '', email: '' });
      setShowChangePassword(false);
      showToast.success('Password changed successfully');
    } catch (error) {
      showToast.error(`Failed to change password: ${error.message}`);
      console.error('Error changing password:', error);
    }
  };

  const handleUpdateEmail = async () => {
    if (!profileForm.email) {
      showToast.error('Please enter an email address');
      return;
    }

    const validation = validateEmail(profileForm.email);
    if (!validation.valid) {
      showToast.error(validation.message);
      return;
    }

    try {
      // Update user with new email in database
      await usersDB.update({ ...currentUser, email: profileForm.email });

      // Reload users from database
      const users = await usersDB.getAll();
      const auditLog = addAuditLog(
        data.auditLogs,
        AuditActions.USER_UPDATED,
        currentUser,
        { username: currentUser.username, changes: { email: profileForm.email } }
      );

      setData({ ...data, users, auditLogs: auditLog });
      setCurrentUser({ ...currentUser, email: profileForm.email });
      setProfileForm({ ...profileForm, email: '' });
      showToast.success('Email updated successfully');
    } catch (error) {
      showToast.error(`Failed to update email: ${error.message}`);
      console.error('Error updating email:', error);
    }
  };

  // Notification management
  const addNotification = (type, title, message) => {
    const newNotif = {
      id: Date.now(),
      type, // success, warning, error, info
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 50)); // Keep last 50
    setUnreadCount(prev => prev + 1);
  };

  const markNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? {...n, read: true} : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({...n, read: true})));
    setUnreadCount(0);
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  // Dashboard widget management
  const toggleWidgetVisibility = (widgetKey) => {
    setDashboardWidgets(prev => ({
      ...prev,
      [widgetKey]: { ...prev[widgetKey], visible: !prev[widgetKey].visible }
    }));
  };

  const resetDashboardWidgets = () => {
    setDashboardWidgets({
      stats: { visible: true, order: 1 },
      scanActivity: { visible: true, order: 2 },
      itemsByType: { visible: true, order: 3 },
      workHours: { visible: true, order: 4 },
      tipperLoads: { visible: true, order: 5 },
      recentScans: { visible: true, order: 6 },
      quickActions: { visible: true, order: 7 }
    });
    showToast.success('Dashboard layout reset to default');
  };

  // Save dashboard preferences to localStorage
  useEffect(() => {
    localStorage.setItem('dashboardWidgets', JSON.stringify(dashboardWidgets));
  }, [dashboardWidgets]);

  // Load dashboard preferences on mount
  useEffect(() => {
    const savedWidgets = localStorage.getItem('dashboardWidgets');
    if (savedWidgets) {
      setDashboardWidgets(JSON.parse(savedWidgets));
    }

    const savedFiltersData = localStorage.getItem('savedFilters');
    if (savedFiltersData) {
      setSavedFilters(JSON.parse(savedFiltersData));
    }
  }, []);

  // Advanced filter functions
  const applyAdvancedFilters = (items) => {
    let filtered = items;

    // Filter by types
    if (advancedFilters.types.length > 0) {
      filtered = filtered.filter(item => advancedFilters.types.includes(item.type));
    }

    // Filter by statuses
    if (advancedFilters.statuses.length > 0) {
      filtered = filtered.filter(item => advancedFilters.statuses.includes(item.status));
    }

    // Filter by hourly rate range
    if (advancedFilters.hourlyRateMin) {
      filtered = filtered.filter(item => item.hourlyRate >= Number(advancedFilters.hourlyRateMin));
    }
    if (advancedFilters.hourlyRateMax) {
      filtered = filtered.filter(item => item.hourlyRate <= Number(advancedFilters.hourlyRateMax));
    }

    // Filter by price per load range
    if (advancedFilters.pricePerLoadMin) {
      filtered = filtered.filter(item => item.pricePerLoad >= Number(advancedFilters.pricePerLoadMin));
    }
    if (advancedFilters.pricePerLoadMax) {
      filtered = filtered.filter(item => item.pricePerLoad <= Number(advancedFilters.pricePerLoadMax));
    }

    // Filter by location
    if (advancedFilters.location) {
      filtered = filtered.filter(item =>
        item.location && item.location.toLowerCase().includes(advancedFilters.location.toLowerCase())
      );
    }

    return filtered;
  };

  const saveFilter = () => {
    if (!filterName.trim()) {
      showToast.error('Please enter a filter name');
      return;
    }

    const newFilter = {
      id: Date.now(),
      name: filterName,
      filters: { ...advancedFilters }
    };

    const updated = [...savedFilters, newFilter];
    setSavedFilters(updated);
    localStorage.setItem('savedFilters', JSON.stringify(updated));
    setFilterName('');
    showToast.success(`Filter "${filterName}" saved successfully`);
  };

  const loadSavedFilter = (filter) => {
    setAdvancedFilters(filter.filters);
    showToast.success(`Filter "${filter.name}" loaded`);
  };

  const deleteSavedFilter = (filterId) => {
    const updated = savedFilters.filter(f => f.id !== filterId);
    setSavedFilters(updated);
    localStorage.setItem('savedFilters', JSON.stringify(updated));
    showToast.success('Filter deleted');
  };

  const clearAdvancedFilters = () => {
    setAdvancedFilters({
      types: [],
      statuses: [],
      dateRange: { start: '', end: '' },
      hourlyRateMin: '',
      hourlyRateMax: '',
      pricePerLoadMin: '',
      pricePerLoadMax: '',
      location: ''
    });
    showToast.success('Filters cleared');
  };

  const toggleFilterType = (type) => {
    setAdvancedFilters(prev => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter(t => t !== type)
        : [...prev.types, type]
    }));
  };

  const toggleFilterStatus = (status) => {
    setAdvancedFilters(prev => ({
      ...prev,
      statuses: prev.statuses.includes(status)
        ? prev.statuses.filter(s => s !== status)
        : [...prev.statuses, status]
    }));
  };

  // Export handlers
  const handleExportItems = (format) => {
    const exportData = filteredItems.map(item => ({
      [t('name')]: item.name,
      [t('number')]: item.number,
      [t('type')]: item.type,
      [t('status')]: item.status,
      [t('location')]: item.location || 'N/A',
      [t('hourlyRate')]: item.hourlyRate || 'N/A',
      [t('pricePerLoad')]: item.pricePerLoad || 'N/A'
    }));

    let result;
    if (format === 'excel') {
      result = exportToExcel(exportData, 'items');
    } else if (format === 'pdf') {
      result = exportToPDF(exportData, 'items', t('items'));
    } else {
      result = exportToCSV(exportData, 'items');
    }

    if (result.success) {
      // Add audit log
      const auditLog = addAuditLog(
        data.auditLogs,
        AuditActions.DATA_EXPORTED,
        currentUser,
        { dataType: 'items', format: format, count: exportData.length }
      );
      setData({ ...data, auditLogs: auditLog });
      showToast.success(result.message);
    } else {
      showToast.error(result.message);
    }
  };

  const handleExportScans = (format) => {
    const exportData = data.scans.map(scan => ({
      [t('date')]: new Date(scan.timestamp).toLocaleString(),
      [t('name')]: scan.name,
      [t('number')]: scan.number,
      [t('action')]: scan.action,
      [t('submittedBy')]: scan.submittedBy
    }));

    let result;
    if (format === 'excel') {
      result = exportToExcel(exportData, 'scan-history');
    } else if (format === 'pdf') {
      result = exportToPDF(exportData, 'scan-history', t('scanHistory'));
    } else {
      result = exportToCSV(exportData, 'scan-history');
    }

    if (result.success) {
      showToast.success(result.message);
    } else {
      showToast.error(result.message);
    }
  };

  const handleExportWorkHours = (format) => {
    const exportData = data.workHours.map(wh => ({
      [t('date')]: new Date(wh.timestamp).toLocaleDateString(),
      [t('employee')]: wh.employeeName,
      [t('item')]: wh.itemName,
      [t('hours')]: wh.hours,
      [t('rate')]: wh.rate,
      [t('total')]: (wh.hours * wh.rate).toLocaleString(),
      [t('submittedBy')]: wh.submittedBy
    }));

    let result;
    if (format === 'excel') {
      result = exportToExcel(exportData, 'work-hours');
    } else if (format === 'pdf') {
      result = exportToPDF(exportData, 'work-hours', t('workHours'));
    } else {
      result = exportToCSV(exportData, 'work-hours');
    }

    if (result.success) {
      showToast.success(result.message);
    } else {
      showToast.error(result.message);
    }
  };

  const handleExportUsers = (format) => {
    const exportData = data.users.map(user => ({
      [t('username')]: user.username,
      [t('name')]: user.name,
      [t('email')]: user.email || 'N/A',
      [t('role')]: user.role
    }));

    let result;
    if (format === 'excel') {
      result = exportToExcel(exportData, 'users');
    } else if (format === 'pdf') {
      result = exportToPDF(exportData, 'users', t('users'));
    } else {
      result = exportToCSV(exportData, 'users');
    }

    if (result.success) {
      showToast.success(result.message);
    } else {
      showToast.error(result.message);
    }
  };

  // Backup & Restore handlers
  const handleCreateBackup = () => {
    const result = createBackup(data);
    if (result.success) {
      const auditLog = addAuditLog(
        data.auditLogs,
        AuditActions.BACKUP_CREATED,
        currentUser,
        { size: result.size }
      );
      setData({ ...data, auditLogs: auditLog });
      showToast.success(result.message);
    } else {
      showToast.error(result.message);
    }
  };

  const handleRestoreBackup = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const backupData = JSON.parse(e.target.result);
        const result = restoreBackup(backupData);
        if (result.success) {
          setData(result.data);
          const auditLog = addAuditLog(
            result.data.auditLogs,
            AuditActions.BACKUP_RESTORED,
            currentUser,
            { timestamp: backupData.timestamp }
          );
          setData({ ...result.data, auditLogs: auditLog });
          showToast.success(result.message);
        } else {
          showToast.error(result.message);
        }
      } catch (error) {
        showToast.error('Invalid backup file format');
      }
    };
    reader.readAsText(file);
    // Reset file input
    event.target.value = '';
  };

  let filteredItems = data.items.filter(item => {
    if (filters.search && !item.name.toLowerCase().includes(filters.search.toLowerCase()) && !item.number.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.type !== 'all' && item.type !== filters.type) return false;
    if (filters.status !== 'all' && item.status !== filters.status) return false;
    return true;
  });

  // Apply advanced filters if any are active
  filteredItems = applyAdvancedFilters(filteredItems);

  // Pagination for Items
  const itemsTotalPages = Math.ceil(filteredItems.length / itemsPageSize);
  const itemsStartIndex = (itemsPage - 1) * itemsPageSize;
  const paginatedItems = filteredItems.slice(itemsStartIndex, itemsStartIndex + itemsPageSize);

  // Pagination for Scans (History)
  const scansTotalPages = Math.ceil(data.scans.length / scansPageSize);
  const scansStartIndex = (scansPage - 1) * scansPageSize;
  const paginatedScans = data.scans.slice(scansStartIndex, scansStartIndex + scansPageSize);

  // Pagination for Users
  const usersTotalPages = Math.ceil(data.users.length / usersPageSize);
  const usersStartIndex = (usersPage - 1) * usersPageSize;
  const paginatedUsers = data.users.slice(usersStartIndex, usersStartIndex + usersPageSize);

  const filteredTipperLoads = data.tipperLoads.filter(load => {
    if (filters.search && !load.tipperName.toLowerCase().includes(filters.search.toLowerCase()) && !load.tipperNumber.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.itemFilter !== 'all' && load.tipperNumber !== filters.itemFilter) return false;
    if (filters.dateFrom && new Date(load.date) < new Date(filters.dateFrom)) return false;
    if (filters.dateTo && new Date(load.date) > new Date(filters.dateTo + 'T23:59:59')) return false;
    return true;
  });

  // Pagination for Tipper Loads
  const tipperLoadsTotalPages = Math.ceil(filteredTipperLoads.length / tipperLoadsPageSize);
  const tipperLoadsStartIndex = (tipperLoadsPage - 1) * tipperLoadsPageSize;
  const paginatedTipperLoads = filteredTipperLoads.slice(tipperLoadsStartIndex, tipperLoadsStartIndex + tipperLoadsPageSize);

  const filteredWorkHours = data.workHours.filter(wh => {
    if (filters.search && !wh.name.toLowerCase().includes(filters.search.toLowerCase()) && !wh.number.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.itemFilter !== 'all' && wh.number !== filters.itemFilter) return false;
    if (filters.dateFrom && new Date(wh.date) < new Date(filters.dateFrom)) return false;
    if (filters.dateTo && new Date(wh.date) > new Date(filters.dateTo + 'T23:59:59')) return false;
    return true;
  });

  // Pagination for Work Hours
  const workHoursTotalPages = Math.ceil(filteredWorkHours.length / workHoursPageSize);
  const workHoursStartIndex = (workHoursPage - 1) * workHoursPageSize;
  const paginatedWorkHours = filteredWorkHours.slice(workHoursStartIndex, workHoursStartIndex + workHoursPageSize);

  // Global Search
  const globalSearchResults = () => {
    if (!globalSearchQuery || globalSearchQuery.length < 2) return { items: [], scans: [], users: [], workHours: [], tipperLoads: [] };

    const query = globalSearchQuery.toLowerCase();

    const searchedItems = data.items.filter(item =>
      item.name.toLowerCase().includes(query) ||
      item.number.toLowerCase().includes(query) ||
      item.type.toLowerCase().includes(query) ||
      item.location?.toLowerCase().includes(query)
    ).slice(0, 5);

    const searchedScans = data.scans.filter(scan =>
      scan.name?.toLowerCase().includes(query) ||
      scan.number?.toLowerCase().includes(query) ||
      scan.action?.toLowerCase().includes(query)
    ).slice(0, 5);

    const searchedUsers = data.users.filter(user =>
      user.username.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.role.toLowerCase().includes(query)
    ).slice(0, 5);

    const searchedWorkHours = data.workHours.filter(wh =>
      wh.name.toLowerCase().includes(query) ||
      wh.number.toLowerCase().includes(query)
    ).slice(0, 5);

    const searchedTipperLoads = data.tipperLoads.filter(load =>
      load.tipperName.toLowerCase().includes(query) ||
      load.tipperNumber.toLowerCase().includes(query) ||
      load.loadType.toLowerCase().includes(query)
    ).slice(0, 5);

    return {
      items: searchedItems,
      scans: searchedScans,
      users: searchedUsers,
      workHours: searchedWorkHours,
      tipperLoads: searchedTipperLoads
    };
  };

  const getAnalyticsData = () => {
    const loads = analyticsDateRange.from && analyticsDateRange.to 
      ? data.tipperLoads.filter(load => {
          const loadDate = new Date(load.date);
          const fromDate = new Date(analyticsDateRange.from);
          const toDate = new Date(analyticsDateRange.to + 'T23:59:59');
          return loadDate >= fromDate && loadDate <= toDate;
        })
      : data.tipperLoads;

    const grouped = {};
    
    loads.forEach(load => {
      const date = new Date(load.date);
      let key;
      
      if (analyticsGroupBy === 'day') {
        key = date.toISOString().split('T')[0];
      } else if (analyticsGroupBy === 'week') {
        const weekNum = Math.ceil((date.getDate() - date.getDay() + 1) / 7);
        const monthName = date.toLocaleString('default', { month: 'short' });
        key = date.getFullYear() + '-W' + weekNum + '-' + monthName;
      } else if (analyticsGroupBy === 'month') {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        key = date.getFullYear() + '-' + month;
      } else if (analyticsGroupBy === 'year') {
        key = date.getFullYear().toString();
      }
      
      if (!grouped[key]) {
        grouped[key] = {
          loads: 0,
          quantity: 0,
          revenue: 0,
          tippers: new Set(),
          loadTypes: {}
        };
      }
      
      grouped[key].loads++;
      grouped[key].quantity += load.quantity;
      grouped[key].revenue += load.totalCost;
      grouped[key].tippers.add(load.tipperNumber);
      grouped[key].loadTypes[load.loadType] = (grouped[key].loadTypes[load.loadType] || 0) + 1;
    });

    return Object.entries(grouped).map(([key, value]) => ({
      period: key,
      loads: value.loads,
      quantity: value.quantity,
      revenue: value.revenue,
      tippers: value.tippers.size,
      loadTypes: value.loadTypes
    })).sort((a, b) => a.period.localeCompare(b.period));
  };

  const tipperStats = data.items
    .filter(item => item.type === 'tipper')
    .map(tipper => {
      const tipperLoads = data.tipperLoads.filter(load => load.tipperNumber === tipper.number);
      return {
        name: tipper.name,
        number: tipper.number,
        totalLoads: tipperLoads.length,
        totalQuantity: tipperLoads.reduce((sum, load) => sum + parseFloat(load.quantity || 0), 0),
        totalRevenue: tipperLoads.reduce((sum, load) => sum + parseFloat(load.totalCost || 0), 0)
      };
    });

  const getTypeColor = (type) => {
    if (type === 'machine') return 'bg-blue-100 text-blue-800';
    if (type === 'employee') return 'bg-green-100 text-green-800';
    if (type === 'tipper') return 'bg-yellow-100 text-yellow-800';
    return 'bg-purple-100 text-purple-800';
  };

  // Show loading screen while database initializes
  if (isLoadingDatabase) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <div className="text-center">
          <LoadingSpinner size="xl" />
          <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg">
            Loading database...
          </p>
          <p className="mt-2 text-gray-500 dark:text-gray-500 text-sm">
            Please wait while we initialize your data
          </p>
        </div>
      </div>
    );
  }

  // Show error screen if database fails to load
  if (databaseError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
        <div className="text-center max-w-md">
          <div className="bg-red-100 p-4 rounded-full inline-block mb-4">
            <AlertCircle className="w-16 h-16 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Database Error
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {databaseError}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Reload Application
          </button>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-2xl">
              <QrCode className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-center mb-2">QR Management Pro</h1>
          <p className="text-gray-600 text-center mb-8">Enterprise Asset Management</p>


          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">{t("username")}</label>
              <input type="text" className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500" value={loginForm.username} onChange={(e) => setLoginForm({...loginForm, username: e.target.value})} />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">{t("password")}</label>
              <input type="password" className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500" value={loginForm.password} onChange={(e) => setLoginForm({...loginForm, password: e.target.value})} />
            </div>
            <div className="mb-6 flex items-center">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
              />
              <label htmlFor="rememberMe" className="ml-2 text-sm text-gray-700 cursor-pointer">
                Remember me
              </label>
            </div>
            {loginError && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{loginError}</div>}
            <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-medium">Sign In</button>
          </form>
          <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
            <p className="font-medium mb-2">Demo:</p>
            <p>Admin: admin / admin123</p>
            <p>User: user1 / user123</p>
          </div>
        </div>
      </div>
    );
  }

  // QR Code Display Component
  const QRCodeDisplay = ({ item }) => {
    const [qrCodeUrl, setQrCodeUrl] = useState('');

    useEffect(() => {
      const generateQR = async () => {
        try {
          const qrData = JSON.stringify({ number: item.number, name: item.name, type: item.type });
          const url = await QRCodeLib.toDataURL(qrData, {
            width: 256,
            margin: 2,
            color: {
              dark: '#000000',
              light: '#FFFFFF'
            }
          });
          setQrCodeUrl(url);
        } catch (error) {
          console.error('Error generating QR code:', error);
        }
      };
      generateQR();
    }, [item]);

    return qrCodeUrl ? (
      <img src={qrCodeUrl} alt={`QR Code for ${item.name}`} className="w-full h-full object-contain" />
    ) : (
      <QrCode className="w-32 h-32 text-gray-400" />
    );
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <Toast />
      <div className={`${darkMode ? 'bg-gray-800 text-white' : 'bg-white'} shadow-lg sticky top-0 z-40`}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <QrCode className="w-8 h-8 text-blue-600" />
            <h1 className="text-xl font-bold">QR Management</h1>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm"
              style={{ direction: language === 'ar' || language === 'ku' ? 'rtl' : 'ltr' }}
            >
              <option value="en">English</option>
              <option value="ar">العربية</option>
              <option value="ku">کوردی</option>
            </select>
            <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-gray-100">
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-lg hover:bg-gray-100 relative"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className={`absolute right-0 mt-2 w-80 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} z-50 max-h-96 overflow-hidden flex flex-col`}>
                  {/* Header */}
                  <div className={`p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex justify-between items-center`}>
                    <h3 className="font-bold text-lg">Notifications</h3>
                    <div className="flex gap-2">
                      {notifications.length > 0 && (
                        <>
                          <button
                            onClick={markAllNotificationsRead}
                            className="text-xs text-blue-600 hover:underline"
                          >
                            Mark all read
                          </button>
                          <button
                            onClick={clearAllNotifications}
                            className="text-xs text-red-600 hover:underline"
                          >
                            Clear all
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Notifications List */}
                  <div className="overflow-y-auto flex-1">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-gray-500">
                        <Bell className="w-12 h-12 mx-auto mb-2 opacity-30" />
                        <p>No notifications yet</p>
                      </div>
                    ) : (
                      notifications.map(notif => (
                        <div
                          key={notif.id}
                          onClick={() => markNotificationRead(notif.id)}
                          className={`p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition ${!notif.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-full ${
                              notif.type === 'success' ? 'bg-green-100 text-green-600' :
                              notif.type === 'error' ? 'bg-red-100 text-red-600' :
                              notif.type === 'warning' ? 'bg-yellow-100 text-yellow-600' :
                              'bg-blue-100 text-blue-600'
                            }`}>
                              {notif.type === 'success' && <CheckCircle className="w-4 h-4" />}
                              {notif.type === 'error' && <XCircle className="w-4 h-4" />}
                              {notif.type === 'warning' && <AlertTriangle className="w-4 h-4" />}
                              {notif.type === 'info' && <Info className="w-4 h-4" />}
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-sm">{notif.title}</p>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{notif.message}</p>
                              <p className="text-xs text-gray-500 mt-1">
                                {new Date(notif.timestamp).toLocaleString()}
                              </p>
                            </div>
                            {!notif.read && (
                              <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <span className="text-sm">{t('welcome')}, <strong>{currentUser.name}</strong></span>
            <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg">
              <LogOut className="w-4 h-4" />
              {t('logout')}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-2 shadow-lg flex gap-2 overflow-x-auto`}>
          <button onClick={() => setActiveTab('dashboard')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'dashboard' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
            <Home className="w-4 h-4 inline mr-2" />{t('dashboard')}
          </button>
          {currentUser?.permissions?.canGenerateQR && (
            <button onClick={() => setActiveTab('generator')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'generator' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
              <QrCode className="w-4 h-4 inline mr-2" />{t('generator')}
            </button>
          )}
          {(currentUser?.permissions?.canScanMachines || currentUser?.permissions?.canScanEmployees || currentUser?.permissions?.canScanTools || currentUser?.permissions?.canScanTippers) && (
            <button onClick={() => setActiveTab('scanner')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'scanner' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
              <Camera className="w-4 h-4 inline mr-2" />{t('scanner')}
            </button>
          )}
          {currentUser?.permissions?.canManageItems && (
            <button onClick={() => setActiveTab('items')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'items' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
              <Package className="w-4 h-4 inline mr-2" />{t('items')}
            </button>
          )}
          {currentUser?.permissions?.canViewHistory && (
            <button onClick={() => setActiveTab('history')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'history' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
              <FileText className="w-4 h-4 inline mr-2" />{t("history")}
            </button>
          )}
          {currentUser?.permissions?.canLogWorkHours && (
            <button onClick={() => setActiveTab('workhours')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'workhours' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
              <Clock className="w-4 h-4 inline mr-2" />{t("workHours")}
            </button>
          )}
          {currentUser?.permissions?.canLogTipperLoads && (
            <button onClick={() => setActiveTab('tipperloads')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'tipperloads' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
              <Package className="w-4 h-4 inline mr-2" />{t("tipperLoads")}
            </button>
          )}
          <button onClick={() => setActiveTab('analytics')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'analytics' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
            <BarChart3 className="w-4 h-4 inline mr-2" />{t("analytics")}
          </button>
          <button onClick={() => setActiveTab('profile')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'profile' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
            <UserPlus className="w-4 h-4 inline mr-2" />Profile
          </button>
          {currentUser?.permissions?.canManageUsers && (
            <button onClick={() => setActiveTab('users')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'users' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
              <Users className="w-4 h-4 inline mr-2" />{t("users")}
            </button>
          )}
          {currentUser?.role === 'admin' && (
            <>
              <button onClick={() => setActiveTab('auditlog')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'auditlog' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
                <FileText className="w-4 h-4 inline mr-2" />Audit Log
              </button>
              <button onClick={() => setActiveTab('settings')} className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'settings' ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' : 'hover:bg-gray-100'}`}>
                <Settings className="w-4 h-4 inline mr-2" />{t("settings")}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Dashboard Header with Customize Button */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Dashboard</h2>
              <button
                onClick={() => setShowWidgetCustomizer(!showWidgetCustomizer)}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
              >
                <Settings className="w-4 h-4" />
                Customize Dashboard
              </button>
            </div>

            {/* Widget Customizer Panel */}
            {showWidgetCustomizer && (
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6 mb-6`}>
                <h3 className="text-lg font-bold mb-4">Dashboard Widgets</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Show or hide widgets on your dashboard
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dashboardWidgets.stats.visible}
                      onChange={() => toggleWidgetVisibility('stats')}
                      className="w-5 h-5"
                    />
                    <div>
                      <p className="font-semibold">Statistics Cards</p>
                      <p className="text-xs text-gray-500">Show total items, active items, maintenance, and scans</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dashboardWidgets.scanActivity.visible}
                      onChange={() => toggleWidgetVisibility('scanActivity')}
                      className="w-5 h-5"
                    />
                    <div>
                      <p className="font-semibold">Scan Activity Chart</p>
                      <p className="text-xs text-gray-500">7-day scan activity trend</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dashboardWidgets.itemsByType.visible}
                      onChange={() => toggleWidgetVisibility('itemsByType')}
                      className="w-5 h-5"
                    />
                    <div>
                      <p className="font-semibold">Items by Type Chart</p>
                      <p className="text-xs text-gray-500">Distribution of item types</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dashboardWidgets.workHours.visible}
                      onChange={() => toggleWidgetVisibility('workHours')}
                      className="w-5 h-5"
                    />
                    <div>
                      <p className="font-semibold">Work Hours Chart</p>
                      <p className="text-xs text-gray-500">Employee work hours comparison</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dashboardWidgets.recentScans.visible}
                      onChange={() => toggleWidgetVisibility('recentScans')}
                      className="w-5 h-5"
                    />
                    <div>
                      <p className="font-semibold">Recent Scans</p>
                      <p className="text-xs text-gray-500">Latest 5 scan activities</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dashboardWidgets.quickActions.visible}
                      onChange={() => toggleWidgetVisibility('quickActions')}
                      className="w-5 h-5"
                    />
                    <div>
                      <p className="font-semibold">Quick Actions</p>
                      <p className="text-xs text-gray-500">Quick access to common actions</p>
                    </div>
                  </label>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={resetDashboardWidgets}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                  >
                    Reset to Default
                  </button>
                  <button
                    onClick={() => setShowWidgetCustomizer(false)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}

            {/* Stats Cards Widget */}
            {dashboardWidgets.stats.visible && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
                <Package className="w-8 h-8 mb-2 opacity-80" />
                <p className="text-4xl font-bold">{stats.totalItems}</p>
                <p className="text-sm opacity-90">{t("totalItems")}</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
                <CheckCircle className="w-8 h-8 mb-2 opacity-80" />
                <p className="text-4xl font-bold">{stats.activeItems}</p>
                <p className="text-sm opacity-90">{t("active")}</p>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white shadow-lg">
                <Wrench className="w-8 h-8 mb-2 opacity-80" />
                <p className="text-4xl font-bold">{stats.maintenanceItems}</p>
                <p className="text-sm opacity-90">{t("maintenance")}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
                <Camera className="w-8 h-8 mb-2 opacity-80" />
                <p className="text-4xl font-bold">{stats.todayScans}</p>
                <p className="text-sm opacity-90">{t("todayScans")}</p>
              </div>
            </div>
            )}

            {/* Charts Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              {/* Scan Activity Chart */}
              {dashboardWidgets.scanActivity.visible && (
                <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
                  <h3 className="text-lg font-semibold mb-4">{t('scanActivity')} (Last 7 Days)</h3>
                  {scanActivityData.length > 0 ? (
                    <ScanActivityChart data={scanActivityData} darkMode={darkMode} />
                  ) : (
                    <p className="text-gray-500 text-center py-8">{t('noDataAvailable')}</p>
                  )}
                </div>
              )}

              {/* Items by Type Chart */}
              {dashboardWidgets.itemsByType.visible && (
                <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
                  <h3 className="text-lg font-semibold mb-4">{t('itemsByType')}</h3>
                  {itemsByTypeData.length > 0 ? (
                    <ItemsByTypeChart data={itemsByTypeData} darkMode={darkMode} />
                  ) : (
                    <p className="text-gray-500 text-center py-8">{t('noDataAvailable')}</p>
                  )}
                </div>
              )}

              {/* Work Hours by Employee Chart */}
              {dashboardWidgets.workHours.visible && (
                <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
                  <h3 className="text-lg font-semibold mb-4">{t('workHoursByEmployee')} (Top 10)</h3>
                  {workHoursByEmployeeData.length > 0 ? (
                    <WorkHoursByEmployeeChart data={workHoursByEmployeeData} darkMode={darkMode} />
                  ) : (
                    <p className="text-gray-500 text-center py-8">{t('noDataAvailable')}</p>
                  )}
                </div>
              )}
            </div>

            {/* Recent Scans Widget */}
            {dashboardWidgets.recentScans.visible && (
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6 mt-6`}>
                <h3 className="text-lg font-semibold mb-4">Recent Scans</h3>
                <div className="space-y-2">
                  {data.scans.slice(-5).reverse().map((scan, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div>
                        <p className="font-semibold">{scan.name || scan.itemName}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          #{scan.number || scan.itemNumber} • {scan.action} • by {scan.submittedBy || scan.scannedBy}
                        </p>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(scan.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {data.scans.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No scans yet</p>
                  )}
                </div>
              </div>
            )}

            {/* Quick Actions Widget */}
            {dashboardWidgets.quickActions.visible && (
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6 mt-6`}>
                <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {currentUser?.permissions?.canManageItems && (
                    <button
                      onClick={() => { setActiveTab('items'); setShowItemForm(true); }}
                      className="flex flex-col items-center gap-2 p-4 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition"
                    >
                      <Plus className="w-6 h-6" />
                      <span className="text-sm font-medium">Add Item</span>
                    </button>
                  )}
                  <button
                    onClick={() => setActiveTab('scanner')}
                    className="flex flex-col items-center gap-2 p-4 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-800 transition"
                  >
                    <Camera className="w-6 h-6" />
                    <span className="text-sm font-medium">Scan QR</span>
                  </button>
                  {currentUser?.permissions?.canGenerateQR && (
                    <button
                      onClick={() => setActiveTab('generator')}
                      className="flex flex-col items-center gap-2 p-4 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-800 transition"
                    >
                      <QrCode className="w-6 h-6" />
                      <span className="text-sm font-medium">Generate QR</span>
                    </button>
                  )}
                  {currentUser?.permissions?.canViewHistory && (
                    <button
                      onClick={() => setActiveTab('history')}
                      className="flex flex-col items-center gap-2 p-4 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 rounded-lg hover:bg-yellow-200 dark:hover:bg-yellow-800 transition"
                    >
                      <History className="w-6 h-6" />
                      <span className="text-sm font-medium">View History</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'generator' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <h2 className="text-2xl font-bold mb-6">{t("qrCodeGenerator")}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {filteredItems.map(item => (
                <div key={item.id} className="border-2 rounded-lg p-4 hover:shadow-lg transition">
                  <div className="w-full h-48 bg-white rounded flex items-center justify-center mb-3 p-2">
                    <QRCodeDisplay item={item} />
                  </div>
                  <h3 className="font-bold text-center">{item.name}</h3>
                  <p className="text-sm text-center text-gray-500 font-mono">{item.number}</p>
                  <div className="flex justify-center gap-2 my-2">
                    <span className={`px-2 py-1 rounded text-xs ${getTypeColor(item.type)}`}>{item.type}</span>
                  </div>
                  <button
                    onClick={() => downloadQRCode(item)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition"
                  >
                    <Download className="w-4 h-4" />{t("download")}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'scanner' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <h2 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{t("scanner")}</h2>
            <div className="max-w-2xl mx-auto">
              {/* Scanner Mode Toggle */}
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => {
                    setScanMode('manual');
                    if (isScannerActive) stopCameraScanner();
                  }}
                  className={`flex-1 py-3 rounded-lg font-medium transition ${
                    scanMode === 'manual'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300'
                  }`}
                >
                  Manual Input
                </button>
                <button
                  onClick={() => setScanMode('camera')}
                  className={`flex-1 py-3 rounded-lg font-medium transition ${
                    scanMode === 'camera'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300'
                  }`}
                >
                  <Camera className="w-4 h-4 inline mr-2" />
                  Camera Scan
                </button>
              </div>

              {/* Manual Input Mode */}
              {scanMode === 'manual' && (
                <div>
                  <textarea
                    className="w-full px-4 py-3 border rounded-lg"
                    rows="4"
                    value={scanInput}
                    onChange={(e) => setScanInput(e.target.value)}
                    placeholder="Enter item name, number, or scan QR code data..."
                  />
                  <button
                    onClick={simulateScan}
                    className="mt-4 w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg hover:shadow-lg transition"
                  >
                    {t("scan")}
                  </button>
                  <div className="mt-6 bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
                    <p className="font-medium mb-2">{t("quickTest")}:</p>
                    {data.items.slice(0, 3).map(item => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setScanInput(item.number);
                          setTimeout(simulateScan, 100);
                        }}
                        className="w-full text-left px-3 py-2 bg-white dark:bg-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-600 text-sm mb-2"
                      >
                        {t("scan")} <strong>{item.name}</strong> ({item.number})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Camera Scan Mode */}
              {scanMode === 'camera' && (
                <div>
                  {isScannerLoading ? (
                    <div className="w-full mb-4 flex items-center justify-center py-20">
                      <LoadingSpinner size="lg" text="Starting camera..." />
                    </div>
                  ) : (
                    <div id="qr-reader" className="w-full mb-4 rounded-lg overflow-hidden"></div>
                  )}

                  {!isScannerActive ? (
                    <button
                      onClick={startCameraScanner}
                      disabled={isScannerLoading}
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Camera className="w-5 h-5" />
                      Start Camera
                    </button>
                  ) : (
                    <button
                      onClick={stopCameraScanner}
                      className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg flex items-center justify-center gap-2 transition"
                    >
                      <X className="w-5 h-5" />
                      Stop Camera
                    </button>
                  )}

                  <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900 rounded-lg">
                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                      <strong>Tip:</strong> Point your camera at a QR code to scan it automatically.
                      The scanner will stop once a valid code is detected.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'items' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{t("items")}</h2>
              <div className="flex gap-2">
                <button onClick={() => handleExportItems('excel')} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                  <Download className="w-4 h-4" />{t('exportToExcel')}
                </button>
                <button onClick={() => handleExportItems('pdf')} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
                  <Download className="w-4 h-4" />{t('exportToPDF')}
                </button>
                <button onClick={() => { setShowItemForm(true); setEditingItem(null); setItemForm({ name: '', number: '', type: 'machine', status: 'active', location: '', hourlyRate: 15 }); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                  <Plus className="w-4 h-4" />Add Item
                </button>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <input type="text" placeholder={t("search")} className="px-4 py-2 border rounded-lg" value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} />
              <select className="px-4 py-2 border rounded-lg" value={filters.type} onChange={(e) => setFilters({...filters, type: e.target.value})}>
                <option value="all">{t("allTypes")}</option>
                <option value="machine">{t("machine")}</option>
                <option value="employee">{t("employee")}</option>
                <option value="tool">{t("tool")}</option>
                <option value="tipper">{t("tipper")}</option>
              </select>
              <select className="px-4 py-2 border rounded-lg" value={filters.status} onChange={(e) => setFilters({...filters, status: e.target.value})}>
                <option value="all">{t("allStatus")}</option>
                <option value="active">{t("active")}</option>
                <option value="inactive">{t("inactive")}</option>
                <option value="maintenance">{t("maintenance")}</option>
              </select>
            </div>

            {/* Advanced Filters Toggle Button */}
            <div className="mb-4">
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
              >
                <Filter className="w-4 h-4" />
                {showAdvancedFilters ? 'Hide Advanced Filters' : 'Show Advanced Filters'}
              </button>
            </div>

            {/* Advanced Filters Panel */}
            {showAdvancedFilters && (
              <div className={`mb-6 p-6 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl`}>
                <h3 className="text-lg font-bold mb-4">Advanced Filters</h3>

                {/* Filter Types */}
                <div className="mb-4">
                  <label className="block font-semibold mb-2">Item Types</label>
                  <div className="flex flex-wrap gap-3">
                    {['machine', 'employee', 'tool', 'tipper'].map(type => (
                      <label key={type} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={advancedFilters.types.includes(type)}
                          onChange={() => toggleFilterType(type)}
                          className="w-5 h-5"
                        />
                        <span className="capitalize">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Filter Statuses */}
                <div className="mb-4">
                  <label className="block font-semibold mb-2">Status</label>
                  <div className="flex flex-wrap gap-3">
                    {['active', 'inactive', 'maintenance'].map(status => (
                      <label key={status} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={advancedFilters.statuses.includes(status)}
                          onChange={() => toggleFilterStatus(status)}
                          className="w-5 h-5"
                        />
                        <span className="capitalize">{status}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Hourly Rate Range */}
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block font-semibold mb-2">Min Hourly Rate</label>
                    <input
                      type="number"
                      value={advancedFilters.hourlyRateMin}
                      onChange={(e) => setAdvancedFilters({...advancedFilters, hourlyRateMin: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg"
                      placeholder="e.g., 10"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-2">Max Hourly Rate</label>
                    <input
                      type="number"
                      value={advancedFilters.hourlyRateMax}
                      onChange={(e) => setAdvancedFilters({...advancedFilters, hourlyRateMax: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg"
                      placeholder="e.g., 50"
                    />
                  </div>
                </div>

                {/* Price Per Load Range */}
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block font-semibold mb-2">Min Price Per Load</label>
                    <input
                      type="number"
                      value={advancedFilters.pricePerLoadMin}
                      onChange={(e) => setAdvancedFilters({...advancedFilters, pricePerLoadMin: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg"
                      placeholder="e.g., 50000"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-2">Max Price Per Load</label>
                    <input
                      type="number"
                      value={advancedFilters.pricePerLoadMax}
                      onChange={(e) => setAdvancedFilters({...advancedFilters, pricePerLoadMax: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg"
                      placeholder="e.g., 100000"
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="mb-4">
                  <label className="block font-semibold mb-2">Location</label>
                  <input
                    type="text"
                    value={advancedFilters.location}
                    onChange={(e) => setAdvancedFilters({...advancedFilters, location: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg"
                    placeholder="Search by location"
                  />
                </div>

                {/* Filter Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={clearAdvancedFilters}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                  >
                    Clear Filters
                  </button>
                </div>

                {/* Save Filter */}
                <div className="mt-6 p-4 border-t border-gray-300 dark:border-gray-600">
                  <h4 className="font-bold mb-3">Save This Filter</h4>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={filterName}
                      onChange={(e) => setFilterName(e.target.value)}
                      className="flex-1 px-4 py-2 border rounded-lg"
                      placeholder="Filter name..."
                    />
                    <button
                      onClick={saveFilter}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      <Save className="w-4 h-4 inline mr-2" />
                      Save
                    </button>
                  </div>
                </div>

                {/* Saved Filters */}
                {savedFilters.length > 0 && (
                  <div className="mt-6 p-4 border-t border-gray-300 dark:border-gray-600">
                    <h4 className="font-bold mb-3">Saved Filters</h4>
                    <div className="flex flex-wrap gap-2">
                      {savedFilters.map(filter => (
                        <div
                          key={filter.id}
                          className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-600 rounded-lg border border-gray-300 dark:border-gray-500"
                        >
                          <button
                            onClick={() => loadSavedFilter(filter)}
                            className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                          >
                            {filter.name}
                          </button>
                          <button
                            onClick={() => deleteSavedFilter(filter.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {filteredItems.length === 0 ? (
              <EmptyState
                type="items"
                onAction={() => { setShowItemForm(true); setEditingItem(null); setItemForm({ name: '', number: '', type: 'machine', status: 'active', location: '', hourlyRate: 15 }); }}
                actionText={t("addItem")}
                darkMode={darkMode}
              />
            ) : (
              <>
            {/* Bulk Actions Bar */}
            {selectedItems.length > 0 && (
              <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-blue-700 dark:text-blue-300">
                    {selectedItems.length} item(s) selected
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleBulkStatusChange('active')}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm"
                  >
                    Set Active
                  </button>
                  <button
                    onClick={() => handleBulkStatusChange('inactive')}
                    className="px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition text-sm"
                  >
                    Set Inactive
                  </button>
                  <button
                    onClick={() => handleBulkStatusChange('maintenance')}
                    className="px-3 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700 transition text-sm"
                  >
                    Set Maintenance
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete Selected
                  </button>
                </div>
              </div>
            )}

            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-sm">
                    <input
                      type="checkbox"
                      checked={selectedItems.length === paginatedItems.length && paginatedItems.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4 cursor-pointer"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-sm">{t("name")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("number")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("type")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("rate")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("actions")}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map(item => (
                  <tr key={item.id} className={`border-t ${selectedItems.includes(item.id) ? 'bg-blue-50 dark:bg-blue-900' : ''}`}>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => handleSelectItem(item.id)}
                        className="w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3">{item.name}</td>
                    <td className="px-4 py-3 font-mono text-sm">{item.number}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-xs ${getTypeColor(item.type)}`}>{item.type}</span></td>
                    <td className="px-4 py-3 text-green-600 font-bold">
                      {item.type === 'tipper' ? `${parseFloat(item.pricePerLoad || 75000).toLocaleString()} IQD/load` : `${parseFloat(item.hourlyRate || 0).toLocaleString()} IQD/h`}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => { setEditingItem(item); setItemForm(item); setShowItemForm(true); }} className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900 rounded"><Edit className="w-4 h-4" /></button>
                      <button onClick={() => deleteItem(item.id)} className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <Pagination
              currentPage={itemsPage}
              totalPages={itemsTotalPages}
              onPageChange={(page) => setItemsPage(page)}
              pageSize={itemsPageSize}
              onPageSizeChange={(size) => {
                setItemsPageSize(size);
                setItemsPage(1);
              }}
              totalItems={filteredItems.length}
            />
              </>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{t("scanHistory")}</h2>
              <div className="flex gap-2">
                <button onClick={() => handleExportScans('excel')} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                  <Download className="w-4 h-4" />{t('exportToExcel')}
                </button>
                <button onClick={() => handleExportScans('pdf')} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
                  <Download className="w-4 h-4" />{t('exportToPDF')}
                </button>
              </div>
            </div>

            {data.scans.length === 0 ? (
              <EmptyState
                type="scans"
                darkMode={darkMode}
              />
            ) : (
              <>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm">{t("name")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("number")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("action")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("time")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("by")}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedScans.slice().reverse().map(scan => (
                  <tr key={scan.id} className="border-t">
                    <td className="px-4 py-3">{scan.name}</td>
                    <td className="px-4 py-3 font-mono text-sm">{scan.number}</td>
                    <td className="px-4 py-3 font-medium">{scan.action}</td>
                    <td className="px-4 py-3 text-sm">{new Date(scan.timestamp).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm">{scan.submittedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <Pagination
              currentPage={scansPage}
              totalPages={scansTotalPages}
              onPageChange={(page) => setScansPage(page)}
              pageSize={scansPageSize}
              onPageSizeChange={(size) => {
                setScansPageSize(size);
                setScansPage(1);
              }}
              totalItems={data.scans.length}
            />
            </>
            )}
          </div>
        )}

        {activeTab === 'workhours' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{t("workHours")}</h2>
              <div className="flex gap-2">
                <button onClick={() => handleExportWorkHours('excel')} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                  <Download className="w-4 h-4" />{t('exportToExcel')}
                </button>
                <button onClick={() => handleExportWorkHours('pdf')} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
                  <Download className="w-4 h-4" />{t('exportToPDF')}
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <input
                type="text"
                placeholder={t("search")}
                className="px-4 py-2 border rounded-lg dark:bg-gray-600"
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
              />
              <select
                className="px-4 py-2 border rounded-lg dark:bg-gray-600"
                value={filters.itemFilter}
                onChange={(e) => setFilters({...filters, itemFilter: e.target.value})}
              >
                <option value="all">{t("allItems")}</option>
                {data.items.filter(i => i.type !== 'tipper').map(item => (
                  <option key={item.number} value={item.number}>{item.name}</option>
                ))}
              </select>
              <input
                type="date"
                className="px-4 py-2 border rounded-lg dark:bg-gray-600"
                value={filters.dateFrom}
                onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                placeholder={t("from")}
              />
              <input
                type="date"
                className="px-4 py-2 border rounded-lg dark:bg-gray-600"
                value={filters.dateTo}
                onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                placeholder={t("to")}
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-blue-600">{t("totalHoursFiltered")}</p>
                <p className="text-3xl font-bold text-blue-700">{filteredWorkHours.reduce((sum, wh) => sum + parseFloat(wh.hours || 0), 0).toFixed(1)}h</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm text-green-600">{t("totalPayFiltered")}</p>
                <p className="text-3xl font-bold text-green-700">{filteredWorkHours.reduce((sum, wh) => sum + parseFloat(wh.totalPay || 0), 0).toLocaleString()} IQD</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-purple-600">{t("records")}</p>
                <p className="text-3xl font-bold text-purple-700">{filteredWorkHours.length}</p>
              </div>
            </div>

            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm">{t("name")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("number")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("hours")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("rate")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("pay")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("date")}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedWorkHours.slice().reverse().map(wh => (
                  <tr key={wh.id} className="border-t">
                    <td className="px-4 py-3">{wh.name}</td>
                    <td className="px-4 py-3 font-mono text-sm">{wh.number}</td>
                    <td className="px-4 py-3 font-bold text-blue-600">{wh.hours}h</td>
                    <td className="px-4 py-3 text-sm">{parseFloat(wh.hourlyRate || 0).toLocaleString()} IQD/h</td>
                    <td className="px-4 py-3 font-bold text-green-600">{parseFloat(wh.totalPay || 0).toLocaleString()} IQD</td>
                    <td className="px-4 py-3 text-sm">{new Date(wh.date).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredWorkHours.length === 0 ? (
              <div className="text-center py-12 text-gray-500">{t("noRecords")}</div>
            ) : (
              <Pagination
                currentPage={workHoursPage}
                totalPages={workHoursTotalPages}
                onPageChange={(page) => setWorkHoursPage(page)}
                pageSize={workHoursPageSize}
                onPageSizeChange={(size) => {
                  setWorkHoursPageSize(size);
                  setWorkHoursPage(1);
                }}
                totalItems={filteredWorkHours.length}
              />
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <h2 className="text-2xl font-bold mb-6">{t("advancedAnalytics")}</h2>

            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
              <h3 className="font-bold mb-4">{t("timePeriodAnalysis")}</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">{t("fromDate")}</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border rounded-lg"
                    value={analyticsDateRange.from}
                    onChange={(e) => setAnalyticsDateRange({...analyticsDateRange, from: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t("toDate")}</label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border rounded-lg"
                    value={analyticsDateRange.to}
                    onChange={(e) => setAnalyticsDateRange({...analyticsDateRange, to: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">{t("groupBy")}</label>
                  <select
                    className="w-full px-4 py-2 border rounded-lg"
                    value={analyticsGroupBy}
                    onChange={(e) => setAnalyticsGroupBy(e.target.value)}
                  >
                    <option value="day">{t("daily")}</option>
                    <option value="week">{t("weekly")}</option>
                    <option value="month">{t("monthly")}</option>
                    <option value="year">{t("yearly")}</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-bold text-lg mb-4">{t("tipperPerformance")}</h3>
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                {tipperStats.sort((a, b) => b.totalRevenue - a.totalRevenue).map(stat => (
                  <div key={stat.number} className="border-2 rounded-lg p-4 hover:shadow-lg transition">
                    <h4 className="font-bold text-lg mb-2">{stat.name}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">{t("totalLoads")}:</span>
                        <span className="font-bold text-yellow-600">{stat.totalLoads}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">{t("totalQuantity")}:</span>
                        <span className="font-bold text-blue-600">{stat.totalQuantity.toFixed(1)} tons</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">{t("totalRevenue")}:</span>
                        <span className="font-bold text-green-600">{stat.totalRevenue.toLocaleString()} IQD</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">{t("avgPerLoad")}:</span>
                        <span className="font-bold text-purple-600">
                          {stat.totalLoads > 0 ? (stat.totalRevenue / stat.totalLoads).toLocaleString() : 0} IQD
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-bold text-lg mb-4">{t("periodBreakdown")}</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm">{t("period")}</th>
                      <th className="px-4 py-3 text-left text-sm">{t("loads")}</th>
                      <th className="px-4 py-3 text-left text-sm">{t("quantity")}</th>
                      <th className="px-4 py-3 text-left text-sm">{t("revenue")}</th>
                      <th className="px-4 py-3 text-left text-sm">{t("activeTippers")}</th>
                      <th className="px-4 py-3 text-left text-sm">{t("loadTypes")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getAnalyticsData().map((row, idx) => (
                      <tr key={idx} className="border-t hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-4 py-3 font-mono text-sm">{row.period}</td>
                        <td className="px-4 py-3 font-bold text-yellow-600">{row.loads}</td>
                        <td className="px-4 py-3 font-bold text-blue-600">{parseFloat(row.quantity || 0).toFixed(1)} tons</td>
                        <td className="px-4 py-3 font-bold text-green-600">{parseFloat(row.revenue || 0).toLocaleString()} IQD</td>
                        <td className="px-4 py-3 text-purple-600">{row.tippers}</td>
                        <td className="px-4 py-3 text-sm">
                          {Object.entries(row.loadTypes).map(([type, count]) => (
                            <span key={type} className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs mr-1 mb-1">
                              {type}: {count}
                            </span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {getAnalyticsData().length === 0 && (
                  <div className="text-center py-12 text-gray-500">{t("noData")}</div>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="border-2 rounded-lg p-4">
                <h3 className="font-bold text-lg mb-4">{t("loadTypeDistribution")}</h3>
                <div className="space-y-2">
                  {Object.entries(
                    data.tipperLoads.reduce((acc, load) => {
                      acc[load.loadType] = (acc[load.loadType] || 0) + 1;
                      return acc;
                    }, {})
                  ).sort((a, b) => b[1] - a[1]).map(([type, count]) => (
                    <div key={type} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <span className="capitalize">{type}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-yellow-500 h-2 rounded-full"
                            style={{ width: `${(count / data.tipperLoads.length) * 100}%` }}
                          ></div>
                        </div>
                        <span className="font-bold text-yellow-600 w-12 text-right">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-2 rounded-lg p-4">
                <h3 className="font-bold text-lg mb-4">{t("topDestinations")}</h3>
                <div className="space-y-2">
                  {Object.entries(
                    data.tipperLoads.reduce((acc, load) => {
                      acc[load.destination] = (acc[load.destination] || 0) + 1;
                      return acc;
                    }, {})
                  ).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([dest, count]) => (
                    <div key={dest} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded">
                      <span className="text-sm truncate flex-1">{dest || 'Not specified'}</span>
                      <span className="font-bold text-blue-600 ml-2">{count} loads</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 grid md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl p-6 text-white">
                <p className="text-sm opacity-90 mb-2">{t("totalLoadsAllTime")}</p>
                <p className="text-4xl font-bold">{data.tipperLoads.length}</p>
              </div>
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
                <p className="text-sm opacity-90 mb-2">{t("totalQuantity")}</p>
                <p className="text-4xl font-bold">{data.tipperLoads.reduce((sum, tl) => sum + parseFloat(tl.quantity || 0), 0).toFixed(0)} tons</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
                <p className="text-sm opacity-90 mb-2">{t("totalRevenue")}</p>
                <p className="text-4xl font-bold">{(data.tipperLoads.reduce((sum, tl) => sum + parseFloat(tl.totalCost || 0), 0) / 1000000).toFixed(1)}M IQD</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tipperloads' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{t("tipperLoads")}</h2>
              <div className="flex gap-2">
                <button onClick={() => {
                  try {
                    exportTipperLoadsSummaryToExcel(data.tipperLoads, {
                      startDate: filters.dateFrom || null,
                      endDate: filters.dateTo || null,
                      filename: 'Tipper_Loads_Summary',
                      language: language
                    });
                    showToast.success('Summary exported successfully!');
                  } catch (error) {
                    showToast.error(`Export failed: ${error.message}`);
                  }
                }} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                  <Download className="w-4 h-4" />Summary Excel
                </button>
                <button onClick={() => {
                  try {
                    exportDetailedTipperLoadsToExcel(data.tipperLoads, {
                      startDate: filters.dateFrom || null,
                      endDate: filters.dateTo || null,
                      filename: 'Tipper_Loads_Detailed',
                      language: language
                    });
                    showToast.success('Detailed report exported successfully!');
                  } catch (error) {
                    showToast.error(`Export failed: ${error.message}`);
                  }
                }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                  <Download className="w-4 h-4" />Detailed Excel
                </button>
                <button onClick={() => {
                  const exportData = filteredTipperLoads.map(load => ({
                    [t('tipperName')]: load.tipperName,
                    [t('number')]: load.tipperNumber,
                    [t('loadType')]: load.loadType,
                    [t('quantity')]: load.quantity,
                    [t('unit')]: load.unit,
                    [t('origin')]: load.origin || 'N/A',
                    [t('destination')]: load.destination || 'N/A',
                    [t('pricePerLoad')]: load.pricePerLoad,
                    [t('totalCost')]: load.totalCost,
                    [t('date')]: new Date(load.date).toLocaleString(),
                    [t('by')]: load.submittedBy
                  }));
                  const result = exportToPDF(exportData, 'tipper-loads', 'Tipper Loads Report');
                  if (result.success) showToast.success(result.message);
                  else showToast.error(result.message);
                }} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
                  <Download className="w-4 h-4" />{t('exportToPDF')}
                </button>
              </div>
            </div>

            <div className="grid md:grid-cols-4 gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <input
                type="text"
                placeholder={t("search")}
                className="px-4 py-2 border rounded-lg dark:bg-gray-600"
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
              />
              <select
                className="px-4 py-2 border rounded-lg dark:bg-gray-600"
                value={filters.itemFilter}
                onChange={(e) => setFilters({...filters, itemFilter: e.target.value})}
              >
                <option value="all">{t("allItems")}</option>
                {data.items.filter(i => i.type === 'tipper').map(item => (
                  <option key={item.number} value={item.number}>{item.name}</option>
                ))}
              </select>
              <input
                type="date"
                className="px-4 py-2 border rounded-lg dark:bg-gray-600"
                value={filters.dateFrom}
                onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                placeholder={t("from")}
              />
              <input
                type="date"
                className="px-4 py-2 border rounded-lg dark:bg-gray-600"
                value={filters.dateTo}
                onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                placeholder={t("to")}
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="bg-yellow-50 dark:bg-yellow-900 rounded-lg p-4">
                <p className="text-sm text-yellow-600 dark:text-yellow-300">{t("totalLoads")}</p>
                <p className="text-3xl font-bold text-yellow-700 dark:text-yellow-200">{filteredTipperLoads.length}</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
                <p className="text-sm text-blue-600 dark:text-blue-300">{t("totalQuantity")}</p>
                <p className="text-3xl font-bold text-blue-700 dark:text-blue-200">{filteredTipperLoads.reduce((sum, tl) => sum + parseFloat(tl.quantity || 0), 0).toFixed(1)} {t("tons")}</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900 rounded-lg p-4">
                <p className="text-sm text-green-600 dark:text-green-300">{t("totalRevenue")}</p>
                <p className="text-3xl font-bold text-green-700 dark:text-green-200">{filteredTipperLoads.reduce((sum, tl) => sum + parseFloat(tl.totalCost || 0), 0).toLocaleString()} IQD</p>
              </div>
            </div>

            {filteredTipperLoads.length === 0 ? (
              <EmptyState
                type="tipperLoads"
                darkMode={darkMode}
              />
            ) : (
              <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm">{t("tipperName")}</th>
                    <th className="px-4 py-3 text-left text-sm">{t("number")}</th>
                    <th className="px-4 py-3 text-left text-sm">{t("loadType")}</th>
                    <th className="px-4 py-3 text-left text-sm">{t("quantity")}</th>
                    <th className="px-4 py-3 text-left text-sm">{t("destination")}</th>
                    <th className="px-4 py-3 text-left text-sm">{t("totalCost")}</th>
                    <th className="px-4 py-3 text-left text-sm">{t("date")}</th>
                    <th className="px-4 py-3 text-left text-sm">{t("by")}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTipperLoads.slice().reverse().map(load => (
                    <tr key={load.id} className="border-t hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-4 py-3 font-medium">{load.tipperName}</td>
                      <td className="px-4 py-3 font-mono text-sm">{load.tipperNumber}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs capitalize">
                          {load.loadType}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-blue-600">{load.quantity} {load.unit}</td>
                      <td className="px-4 py-3 text-sm">{load.destination || 'N/A'}</td>
                      <td className="px-4 py-3 font-bold text-green-600">{parseFloat(load.totalCost || 0).toLocaleString()} IQD</td>
                      <td className="px-4 py-3 text-sm">{new Date(load.date).toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm">{load.submittedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={tipperLoadsPage}
              totalPages={tipperLoadsTotalPages}
              onPageChange={(page) => setTipperLoadsPage(page)}
              pageSize={tipperLoadsPageSize}
              onPageSizeChange={(size) => {
                setTipperLoadsPageSize(size);
                setTipperLoadsPage(1);
              }}
              totalItems={filteredTipperLoads.length}
            />
            </>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">{t("users")}</h2>
              <div className="flex gap-2">
                <button onClick={() => handleExportUsers('excel')} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition">
                  <Download className="w-4 h-4" />{t('exportToExcel')}
                </button>
                <button onClick={() => handleExportUsers('pdf')} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
                  <Download className="w-4 h-4" />{t('exportToPDF')}
                </button>
                <button onClick={() => {
                setEditingUser(null);
                setNewUser({
                  username: '', password: '', name: '', email: '', role: 'user',
                  permissions: { canScanMachines: true, canScanEmployees: true, canScanTools: true, canScanTippers: true, canGenerateQR: false, canManageItems: false, canViewHistory: true, canLogWorkHours: true, canManageUsers: false, canExportData: false, canManageTippers: false, canLogTipperLoads: true }
                });
                setShowUserForm(true);
              }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg">
                <UserPlus className="w-4 h-4" />{t("createUser")}
              </button>
              </div>
            </div>
            {data.users.length === 0 ? (
              <EmptyState
                type="users"
                onAction={() => {
                  setEditingUser(null);
                  setNewUser({
                    username: '', password: '', name: '', email: '', role: 'user',
                    permissions: { canScanMachines: true, canScanEmployees: true, canScanTools: true, canScanTippers: true, canGenerateQR: false, canManageItems: false, canViewHistory: true, canLogWorkHours: true, canManageUsers: false, canExportData: false, canManageTippers: false, canLogTipperLoads: true }
                  });
                  setShowUserForm(true);
                }}
                actionText={t("createUser")}
                darkMode={darkMode}
              />
            ) : (
              <>
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm">{t("username")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("name")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("email")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("role")}</th>
                  <th className="px-4 py-3 text-left text-sm">{t("actions")}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map(user => (
                  <tr key={user.id} className="border-t">
                    <td className="px-4 py-3">{user.username}</td>
                    <td className="px-4 py-3">{user.name}</td>
                    <td className="px-4 py-3 text-sm">{user.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-3 py-1 rounded-full text-xs ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingUser(user);
                            setNewUser(user);
                            setShowUserForm(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteUser(user.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <Pagination
              currentPage={usersPage}
              totalPages={usersTotalPages}
              onPageChange={(page) => setUsersPage(page)}
              pageSize={usersPageSize}
              onPageSizeChange={(size) => {
                setUsersPageSize(size);
                setUsersPage(1);
              }}
              totalItems={data.users.length}
            />
            </>
            )}
          </div>
        )}

        {activeTab === 'auditlog' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <h2 className="text-2xl font-bold mb-6">Audit Log</h2>

            <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
              <p>Total audit entries: <strong>{data.auditLogs?.length || 0}</strong></p>
            </div>

            <div className="overflow-x-auto">
              {data.auditLogs && data.auditLogs.length > 0 ? (
                <table className="w-full">
                  <thead className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">Timestamp</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Action</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">User</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Role</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.auditLogs.slice().reverse().slice(0, 100).map((log, index) => (
                      <tr key={index} className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                        <td className="px-4 py-3 text-sm">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getActionColor(log.action)}`}>
                            {getActionDisplayName(log.action)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">{log.user}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`px-2 py-1 rounded text-xs ${log.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                            {log.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                          {JSON.stringify(log.details)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <EmptyState
                  type="reports"
                  darkMode={darkMode}
                  message="No audit logs yet. Actions will be logged here."
                />
              )}
            </div>

            {data.auditLogs && data.auditLogs.length > 100 && (
              <div className="mt-4 text-center text-sm text-gray-500">
                Showing last 100 entries out of {data.auditLogs.length} total
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <h2 className="text-2xl font-bold mb-6">{t("systemSettings")}</h2>

            <div className="space-y-6">
              <div className="border-2 rounded-lg p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-600" />
                  Tipper Load Settings
                </h3>
                <div className="space-y-4">
                  <label className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600">
                    <input
                      type="checkbox"
                      checked={settings.requireOriginDestination}
                      onChange={(e) => setSettings({...settings, requireOriginDestination: e.target.checked})}
                      className="w-5 h-5 rounded"
                    />
                    <div>
                      <span className="font-medium block">{t("requireOriginDestination")}</span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {t("requireOriginDestinationDesc")}
                      </span>
                    </div>
                  </label>

                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <label className="font-medium block mb-2">{t("defaultUnitForTipperLoads")}</label>
                    <select
                      className="w-full px-4 py-2 border rounded-lg dark:bg-gray-600"
                      value={settings.defaultTipperLoadUnit}
                      onChange={(e) => setSettings({...settings, defaultTipperLoadUnit: e.target.value})}
                    >
                      <option value="tons">{t("tons")}</option>
                      <option value="cubic meters">{t("cubicMeters")}</option>
                      <option value="loads">{t("loads")}</option>
                    </select>
                    <span className="text-sm text-gray-600 dark:text-gray-400 mt-2 block">
                      {t("defaultUnitDesc")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-2 rounded-lg p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Download className="w-5 h-5 text-green-600" />
                  Backup & Restore
                </h3>
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-sm mb-4 text-gray-700 dark:text-gray-300">
                      Create a backup of all your data (items, users, scans, work hours, tipper loads). You can restore this backup later if needed.
                    </p>
                    <button
                      onClick={handleCreateBackup}
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg flex items-center justify-center gap-2 transition"
                    >
                      <Download className="w-5 h-5" />
                      Create Backup
                    </button>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-sm mb-4 text-gray-700 dark:text-gray-300">
                      Restore data from a previous backup file. This will replace all current data.
                    </p>
                    <label className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition">
                      <Upload className="w-5 h-5" />
                      Restore Backup
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleRestoreBackup}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  {t("settingsNote")}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <UserPlus className="w-6 h-6 text-blue-600" />
              My Profile
            </h2>

            {/* Profile Info */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Left Column - Profile Details */}
              <div className="space-y-6">
                <div className={`p-6 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className="font-bold text-lg mb-4">Profile Information</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-gray-600 dark:text-gray-400">Username</label>
                      <p className="font-semibold text-lg">{currentUser?.username}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600 dark:text-gray-400">Name</label>
                      <p className="font-semibold">{currentUser?.name || 'Not set'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600 dark:text-gray-400">Email</label>
                      <p className="font-semibold">{currentUser?.email || 'Not set'}</p>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600 dark:text-gray-400">Role</label>
                      <span className={`inline-block px-3 py-1 rounded text-sm ${currentUser?.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                        {currentUser?.role}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Change Email */}
                <div className={`p-6 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className="font-bold text-lg mb-4">Update Email</h3>
                  <input
                    type="email"
                    placeholder="New email address"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                    className="w-full px-4 py-2 border rounded-lg mb-3"
                  />
                  <button
                    onClick={handleUpdateEmail}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Update Email
                  </button>
                </div>
              </div>

              {/* Right Column - Statistics & Actions */}
              <div className="space-y-6">
                {/* Personal Statistics */}
                <div className={`p-6 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className="font-bold text-lg mb-4">My Activity</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">My Scans</span>
                      <span className="font-bold text-green-600 text-xl">
                        {data.scans.filter(s => s.submittedBy === currentUser.username).length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Work Hours Logged</span>
                      <span className="font-bold text-blue-600 text-xl">
                        {data.workHours.filter(wh => wh.submittedBy === currentUser.username).reduce((sum, wh) => sum + wh.hours, 0)}h
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Tipper Loads</span>
                      <span className="font-bold text-yellow-600 text-xl">
                        {data.tipperLoads.filter(tl => tl.submittedBy === currentUser.username).length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t">
                      <span className="text-gray-600 dark:text-gray-400">Member Since</span>
                      <span className="font-semibold">
                        {new Date().toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Change Password */}
                <div className={`p-6 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <h3 className="font-bold text-lg mb-4">Security</h3>
                  {!showChangePassword ? (
                    <button
                      onClick={() => setShowChangePassword(true)}
                      className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition"
                    >
                      Change Password
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <input
                        type="password"
                        placeholder="Current password"
                        value={profileForm.currentPassword}
                        onChange={(e) => setProfileForm({...profileForm, currentPassword: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                      <input
                        type="password"
                        placeholder="New password"
                        value={profileForm.newPassword}
                        onChange={(e) => setProfileForm({...profileForm, newPassword: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                      <input
                        type="password"
                        placeholder="Confirm new password"
                        value={profileForm.confirmPassword}
                        onChange={(e) => setProfileForm({...profileForm, confirmPassword: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={handleChangePassword}
                          className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => { setShowChangePassword(false); setProfileForm({...profileForm, currentPassword: '', newPassword: '', confirmPassword: ''}); }}
                          className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className={`p-6 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h3 className="font-bold text-lg mb-4">My Recent Activity</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {data.scans
                  .filter(s => s.submittedBy === currentUser.username)
                  .slice(-10)
                  .reverse()
                  .map((scan, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-white dark:bg-gray-600 rounded-lg">
                      <div>
                        <p className="font-semibold">{scan.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">#{scan.number} • {scan.action}</p>
                      </div>
                      <span className="text-xs text-gray-500">
                        {new Date(scan.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                {data.scans.filter(s => s.submittedBy === currentUser.username).length === 0 && (
                  <p className="text-center text-gray-500 py-8">No activity yet</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {showScanPopup && scannedData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">{t("scannedItem")}</h3>
              <button onClick={() => { setShowScanPopup(false); setScannedData(null); }}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <p className="font-bold text-lg">{scannedData.name}</p>
              <p className="text-sm text-gray-600">{scannedData.number}</p>
              <div className="flex gap-2 mt-2">
                <span className={`px-2 py-1 rounded text-xs ${getTypeColor(scannedData.type)}`}>{scannedData.type}</span>
                {scannedData.type === 'tipper' ? (
                  <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-800">
                    {(scannedData.pricePerLoad || 75000).toLocaleString()} IQD/load
                  </span>
                ) : (
                  <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-800">
                    {scannedData.hourlyRate.toLocaleString()} IQD/h
                  </span>
                )}
              </div>
            </div>
            <div className="space-y-3">
              <button onClick={() => submitScanAction('Check In')} className="w-full bg-green-600 text-white py-3 rounded-lg flex items-center justify-center gap-2">
                <CheckCircle className="w-5 h-5" />Check In
              </button>
              <button onClick={() => submitScanAction('Check Out')} className="w-full bg-orange-600 text-white py-3 rounded-lg flex items-center justify-center gap-2">
                <XCircle className="w-5 h-5" />Check Out
              </button>
              
              {scannedData.type === 'tipper' && currentUser?.permissions?.canLogTipperLoads ? (
                <div className="border-2 border-yellow-200 bg-yellow-50 rounded-lg p-4">
                  <h4 className="font-bold text-yellow-800 mb-3 flex items-center gap-2">
                    <Package className="w-5 h-5" />
                    Log Tipper Load
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium mb-1">{t("loadType")}</label>
                      <select className="w-full px-3 py-2 border rounded-lg" value={tipperLoadType} onChange={(e) => setTipperLoadType(e.target.value)}>
                        <option value="soil">{t("soil")}</option>
                        <option value="sand">{t("sand")}</option>
                        <option value="gravel">{t("gravel")}</option>
                        <option value="rocks">{t("rocks")}</option>
                        <option value="debris">{t("debris")}</option>
                        <option value="concrete">{t("concrete")}</option>
                        <option value="asphalt">{t("asphalt")}</option>
                        <option value="other">{t("other")}</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-sm font-medium mb-1">{t("quantity")}</label>
                        <input type="number" step="0.1" className="w-full px-3 py-2 border rounded-lg" value={tipperLoadQuantity} onChange={(e) => setTipperLoadQuantity(e.target.value)} placeholder="0.0" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">{t("unit")}</label>
                        <select className="w-full px-3 py-2 border rounded-lg" value={tipperLoadUnit} onChange={(e) => setTipperLoadUnit(e.target.value)}>
                          <option value="tons">{t("tons")}</option>
                          <option value="cubic meters">{t("cubicMeters")}</option>
                          <option value="loads">{t("loads")}</option>
                        </select>
                      </div>
                    </div>
                    {settings.requireOriginDestination && (
                      <>
                        <div>
                          <label className="block text-sm font-medium mb-1">{t("origin")}</label>
                          <input type="text" className="w-full px-3 py-2 border rounded-lg" value={tipperOrigin} onChange={(e) => setTipperOrigin(e.target.value)} placeholder={t("origin")} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-1">{t("destination")}</label>
                          <input type="text" className="w-full px-3 py-2 border rounded-lg" value={tipperDestination} onChange={(e) => setTipperDestination(e.target.value)} placeholder={t("destination")} />
                        </div>
                      </>
                    )}
                    {tipperLoadQuantity && (
                      <div className="bg-white p-2 rounded border border-yellow-300">
                        <p className="text-sm text-gray-600">{t("estimatedCost")}:</p>
                        <p className="text-lg font-bold text-green-600">
                          {(parseFloat(tipperLoadQuantity) * (scannedData.pricePerLoad || 75000)).toLocaleString()} IQD
                        </p>
                        <p className="text-xs text-gray-500">{t("price")}: {(scannedData.pricePerLoad || 75000).toLocaleString()} IQD/load</p>
                      </div>
                    )}
                    <button onClick={() => submitScanAction('tipperLoad')} className="w-full bg-yellow-600 text-white py-3 rounded-lg flex items-center justify-center gap-2 font-medium">
                      <Package className="w-5 h-5" />
                      Submit Tipper Load
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-t pt-3">
                  <label className="block font-medium mb-2">{t("logWorkHours")}</label>
                  <input type="number" step="0.5" className="w-full px-4 py-2 border rounded-lg mb-2" value={workHoursInput} onChange={(e) => setWorkHoursInput(e.target.value)} placeholder={t("enterHours")} />
                  {workHoursInput && (
                    <p className="text-sm text-gray-600 mb-2">
                      {t("pay")}: {(parseFloat(workHoursInput) * scannedData.hourlyRate).toLocaleString()} IQD ({scannedData.hourlyRate.toLocaleString()} IQD/h)
                    </p>
                  )}
                  <button onClick={() => submitScanAction('workHours')} className="w-full bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center gap-2">
                    <Clock className="w-5 h-5" />Submit Hours
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showItemForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">{editingItem ? 'Edit Item' : 'Add Item'}</h3>
              <button onClick={() => setShowItemForm(false)}><X className="w-6 h-6" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block font-medium mb-2">{t("name")}</label>
                <input
                  type="text"
                  className={`w-full px-4 py-2 border rounded-lg ${getValidationClass(formErrors.itemName, touchedFields.itemName)}`}
                  value={itemForm.name}
                  onChange={(e) => {
                    setItemForm({...itemForm, name: e.target.value});
                    const validation = validateItemName(e.target.value);
                    setFormErrors({ ...formErrors, itemName: validation });
                  }}
                  onBlur={() => setTouchedFields({ ...touchedFields, itemName: true })}
                />
                {touchedFields.itemName && !formErrors.itemName?.valid && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.itemName?.message}</p>
                )}
                {touchedFields.itemName && formErrors.itemName?.valid && (
                  <p className="text-green-500 text-sm mt-1">✓ Valid</p>
                )}
              </div>
              <div>
                <label className="block font-medium mb-2">{t("number")}</label>
                <input
                  type="text"
                  className={`w-full px-4 py-2 border rounded-lg ${getValidationClass(formErrors.itemNumber, touchedFields.itemNumber)}`}
                  value={itemForm.number}
                  onChange={(e) => {
                    setItemForm({...itemForm, number: e.target.value});
                    const existingNumbers = data.items
                      .filter(item => editingItem ? item.id !== editingItem.id : true)
                      .map(item => item.number);
                    const validation = validateItemNumber(e.target.value, existingNumbers);
                    setFormErrors({ ...formErrors, itemNumber: validation });
                  }}
                  onBlur={() => setTouchedFields({ ...touchedFields, itemNumber: true })}
                />
                {touchedFields.itemNumber && !formErrors.itemNumber?.valid && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.itemNumber?.message}</p>
                )}
                {touchedFields.itemNumber && formErrors.itemNumber?.valid && (
                  <p className="text-green-500 text-sm mt-1">✓ Valid</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-2">{t("type")}</label>
                  <select
                    className="w-full px-4 py-2 border rounded-lg"
                    value={itemForm.type}
                    onChange={(e) => {
                      console.log('Type changing from', itemForm.type, 'to', e.target.value);
                      setItemForm({...itemForm, type: e.target.value});
                    }}
                  >
                    <option value="machine">{t("machine")}</option>
                    <option value="employee">{t("employee")}</option>
                    <option value="tool">{t("tool")}</option>
                    <option value="tipper">{t("tipper")}</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-2">{t("status")}</label>
                  <select className="w-full px-4 py-2 border rounded-lg" value={itemForm.status} onChange={(e) => setItemForm({...itemForm, status: e.target.value})}>
                    <option value="active">{t("active")}</option>
                    <option value="inactive">{t("inactive")}</option>
                    <option value="maintenance">{t("maintenance")}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium mb-2">{t("location")}</label>
                <input type="text" className="w-full px-4 py-2 border rounded-lg" value={itemForm.location} onChange={(e) => setItemForm({...itemForm, location: e.target.value})} />
              </div>
              {itemForm.type === 'tipper' ? (
                <div>
                  <label className="block font-medium mb-2">{t("pricePerLoadIQD")}</label>
                  <input type="number" step="1000" className="w-full px-4 py-2 border rounded-lg" value={itemForm.pricePerLoad} onChange={(e) => setItemForm({...itemForm, pricePerLoad: parseFloat(e.target.value)})} placeholder="75000" />
                  <p className="text-xs text-gray-500 mt-1">{t("pricePerLoadDesc")}</p>
                </div>
              ) : (
                <div>
                  <label className="block font-medium mb-2">{t("hourlyRateIQD")}</label>
                  <input type="number" step="1000" className="w-full px-4 py-2 border rounded-lg" value={itemForm.hourlyRate} onChange={(e) => setItemForm({...itemForm, hourlyRate: parseFloat(e.target.value)})} placeholder="35000" />
                  <p className="text-xs text-gray-500 mt-1">{t("hourlyRateDesc")}</p>
                </div>
              )}
              <button onClick={saveItem} className="w-full bg-blue-600 text-white py-3 rounded-lg">
                {editingItem ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showUserForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">{editingUser ? t("editUser") : t("createUser")}</h3>
              <button onClick={() => {
                setShowUserForm(false);
                setEditingUser(null);
                setNewUser({
                  username: '', password: '', name: '', email: '', role: 'user',
                  permissions: { canScanMachines: true, canScanEmployees: true, canScanTools: true, canScanTippers: true, canGenerateQR: false, canManageItems: false, canViewHistory: true, canLogWorkHours: true, canManageUsers: false, canExportData: false, canManageTippers: false, canLogTipperLoads: true }
                });
              }}><X className="w-6 h-6" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block font-medium mb-2">{t("username")}</label>
                <input
                  type="text"
                  className={`w-full px-4 py-2 border rounded-lg ${getValidationClass(formErrors.username, touchedFields.username)}`}
                  value={newUser.username}
                  onChange={(e) => {
                    setNewUser({...newUser, username: e.target.value});
                    const existingUsernames = data.users
                      .filter(u => editingUser ? u.id !== editingUser.id : true)
                      .map(u => u.username.toLowerCase());
                    const validation = validateUsername(e.target.value, existingUsernames);
                    setFormErrors({ ...formErrors, username: validation });
                  }}
                  onBlur={() => setTouchedFields({ ...touchedFields, username: true })}
                />
                {touchedFields.username && !formErrors.username?.valid && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.username?.message}</p>
                )}
                {touchedFields.username && formErrors.username?.valid && (
                  <p className="text-green-500 text-sm mt-1">✓ Valid</p>
                )}
              </div>
              <div>
                <label className="block font-medium mb-2">
                  {t("password")} {editingUser && <span className="text-gray-500 text-sm">(leave blank to keep current)</span>}
                </label>
                <input
                  type="password"
                  className={`w-full px-4 py-2 border rounded-lg ${getValidationClass(formErrors.password, touchedFields.password)}`}
                  value={newUser.password || ''}
                  placeholder={editingUser ? "Leave blank to keep current password" : "Enter password"}
                  onChange={(e) => {
                    setNewUser({...newUser, password: e.target.value});
                    // Only validate password if it's not empty or if we're creating a new user
                    if (e.target.value || !editingUser) {
                      const validation = validatePassword(e.target.value);
                      setFormErrors({ ...formErrors, password: validation });
                    } else {
                      // Clear password validation error when editing and field is empty
                      setFormErrors({ ...formErrors, password: { valid: true } });
                    }
                  }}
                  onBlur={() => setTouchedFields({ ...touchedFields, password: true })}
                />
                {formErrors.password && touchedFields.password && (
                  <div className="mt-2">
                    <div className="h-2 bg-gray-200 rounded overflow-hidden">
                      <div
                        className={`h-full transition-all ${formErrors.password.strengthColor?.replace('text-', 'bg-')}`}
                        style={{ width: `${(formErrors.password.strength / 5) * 100}%` }}
                      />
                    </div>
                    <p className={`text-sm mt-1 ${formErrors.password.strengthColor}`}>
                      {formErrors.password.strengthLabel}
                    </p>
                  </div>
                )}
              </div>
              <div>
                <label className="block font-medium mb-2">{t("name")}</label>
                <input type="text" className="w-full px-4 py-2 border rounded-lg" value={newUser.name} onChange={(e) => setNewUser({...newUser, name: e.target.value})} />
              </div>
              <div>
                <label className="block font-medium mb-2">{t("email")}</label>
                <input
                  type="email"
                  className={`w-full px-4 py-2 border rounded-lg ${getValidationClass(formErrors.email, touchedFields.email)}`}
                  value={newUser.email}
                  onChange={(e) => {
                    setNewUser({...newUser, email: e.target.value});
                    const validation = validateEmail(e.target.value);
                    setFormErrors({ ...formErrors, email: validation });
                  }}
                  onBlur={() => setTouchedFields({ ...touchedFields, email: true })}
                />
                {touchedFields.email && !formErrors.email?.valid && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.email?.message}</p>
                )}
                {touchedFields.email && formErrors.email?.valid && (
                  <p className="text-green-500 text-sm mt-1">✓ Valid</p>
                )}
              </div>
              <div>
                <label className="block font-medium mb-2">{t("role")}</label>
                <select className="w-full px-4 py-2 border rounded-lg" value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value})}>
                  <option value="user">{t("user")}</option>
                  <option value="admin">{t("admin")}</option>
                </select>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-bold mb-3">{t("permissions")}</h4>
                <div className="space-y-2">
                  <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                    <p className="text-sm font-semibold mb-2">{t("scanPermissions")}</p>
                    <div className="space-y-2 ml-2">
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={newUser?.permissions?.canScanMachines || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canScanMachines: e.target.checked}})} className="w-4 h-4" />
                        <span className="text-sm">{t("canScanMachines")}</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={newUser?.permissions?.canScanEmployees || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canScanEmployees: e.target.checked}})} className="w-4 h-4" />
                        <span className="text-sm">{t("canScanEmployees")}</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={newUser?.permissions?.canScanTools || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canScanTools: e.target.checked}})} className="w-4 h-4" />
                        <span className="text-sm">{t("canScanTools")}</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input type="checkbox" checked={newUser?.permissions?.canScanTippers || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canScanTippers: e.target.checked}})} className="w-4 h-4" />
                        <span className="text-sm">{t("canScanTippers")}</span>
                      </label>
                    </div>
                  </div>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={newUser?.permissions?.canGenerateQR || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canGenerateQR: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">{t("canGenerateQR")}</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={newUser?.permissions?.canManageItems || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canManageItems: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">{t("canManageItems")}</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={newUser?.permissions?.canViewHistory || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canViewHistory: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">{t("canViewHistory")}</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={newUser?.permissions?.canLogWorkHours || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canLogWorkHours: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">{t("canLogWorkHours")}</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={newUser?.permissions?.canManageUsers || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canManageUsers: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">{t("canManageUsers")}</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={newUser?.permissions?.canExportData || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canExportData: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">{t("canExportData")}</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={newUser?.permissions?.canManageTippers || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canManageTippers: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">{t("canManageTippers")}</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={newUser?.permissions?.canLogTipperLoads || false} onChange={(e) => setNewUser({...newUser, permissions: {...newUser.permissions, canLogTipperLoads: e.target.checked}})} className="w-4 h-4" />
                    <span className="text-sm">{t("canLogTipperLoads")}</span>
                  </label>
                </div>
              </div>
              <button onClick={createUser} className="w-full bg-blue-600 text-white py-3 rounded-lg">{editingUser ? t("update") : t("createUser")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help Modal */}
      {showShortcutsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-blue-600" />
                Keyboard Shortcuts
              </h3>
              <button onClick={() => setShowShortcutsModal(false)} className="hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-lg">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Use these keyboard shortcuts to work faster and more efficiently!
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="font-medium">Global Search</span>
                  <kbd className="px-3 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded shadow-sm font-mono text-sm">Ctrl + K</kbd>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="font-medium">Create New Item</span>
                  <kbd className="px-3 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded shadow-sm font-mono text-sm">Ctrl + N</kbd>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="font-medium">Save Current Form</span>
                  <kbd className="px-3 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded shadow-sm font-mono text-sm">Ctrl + S</kbd>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="font-medium">Close Modal / Cancel</span>
                  <kbd className="px-3 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded shadow-sm font-mono text-sm">Escape</kbd>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="font-medium">Export Current Data</span>
                  <kbd className="px-3 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded shadow-sm font-mono text-sm">Ctrl + E</kbd>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="font-medium">Toggle Dark Mode</span>
                  <kbd className="px-3 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded shadow-sm font-mono text-sm">Ctrl + D</kbd>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="font-medium">Show This Help</span>
                  <kbd className="px-3 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded shadow-sm font-mono text-sm">Ctrl + H</kbd>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="font-medium">Navigate Form Fields</span>
                  <kbd className="px-3 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded shadow-sm font-mono text-sm">Tab</kbd>
                </div>

                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <span className="font-medium">Submit Form</span>
                  <kbd className="px-3 py-1 bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded shadow-sm font-mono text-sm">Enter</kbd>
                </div>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900 rounded-lg p-4 mt-4">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  <strong>Note:</strong> On Mac, use <kbd className="px-2 py-1 bg-white dark:bg-gray-700 rounded text-xs">Cmd</kbd> instead of <kbd className="px-2 py-1 bg-white dark:bg-gray-700 rounded text-xs">Ctrl</kbd>
                </p>
              </div>

              <button
                onClick={() => setShowShortcutsModal(false)}
                className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg transition"
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      {showGlobalSearch && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center p-4 z-50 pt-20">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-6 w-full max-w-3xl max-h-[80vh] overflow-y-auto`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Search className="w-6 h-6 text-blue-600" />
                Global Search
              </h3>
              <button onClick={() => setShowGlobalSearch(false)} className="hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-lg">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Search Input */}
            <input
              type="text"
              value={globalSearchQuery}
              onChange={(e) => setGlobalSearchQuery(e.target.value)}
              placeholder="Search items, scans, users, work hours, tipper loads..."
              className={`w-full px-4 py-3 border-2 rounded-lg mb-6 text-lg ${darkMode ? 'bg-gray-700 border-gray-600' : 'border-gray-300'}`}
              autoFocus
            />

            {globalSearchQuery.length < 2 ? (
              <div className="text-center py-12 text-gray-500">
                <Search className="w-16 h-16 mx-auto mb-4 opacity-20" />
                <p>Type at least 2 characters to search</p>
                <p className="text-sm mt-2">Search across all items, scans, users, work hours, and tipper loads</p>
              </div>
            ) : (
              <div className="space-y-6">
                {(() => {
                  const results = globalSearchResults();
                  const hasResults = results.items.length > 0 || results.scans.length > 0 || results.users.length > 0 || results.workHours.length > 0 || results.tipperLoads.length > 0;

                  if (!hasResults) {
                    return (
                      <div className="text-center py-12 text-gray-500">
                        <Search className="w-16 h-16 mx-auto mb-4 opacity-20" />
                        <p>No results found for "{globalSearchQuery}"</p>
                      </div>
                    );
                  }

                  return (
                    <>
                      {/* Items Results */}
                      {results.items.length > 0 && (
                        <div>
                          <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                            <Package className="w-5 h-5 text-blue-600" />
                            Items ({results.items.length})
                          </h4>
                          <div className="space-y-2">
                            {results.items.map(item => (
                              <div
                                key={item.id}
                                onClick={() => { setActiveTab('items'); setFilters({...filters, search: item.number}); setShowGlobalSearch(false); }}
                                className={`p-3 rounded-lg cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
                              >
                                <div className="flex justify-between items-center">
                                  <div>
                                    <p className="font-semibold">{item.name}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">#{item.number} • {item.type}</p>
                                  </div>
                                  <span className={`px-2 py-1 rounded text-xs ${getTypeColor(item.type)}`}>{item.type}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Scans Results */}
                      {results.scans.length > 0 && (
                        <div>
                          <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                            <QrCode className="w-5 h-5 text-green-600" />
                            Recent Scans ({results.scans.length})
                          </h4>
                          <div className="space-y-2">
                            {results.scans.map((scan, idx) => (
                              <div
                                key={idx}
                                onClick={() => { setActiveTab('history'); setShowGlobalSearch(false); }}
                                className={`p-3 rounded-lg cursor-pointer hover:bg-green-50 dark:hover:bg-green-900 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
                              >
                                <div className="flex justify-between items-center">
                                  <div>
                                    <p className="font-semibold">{scan.name}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">#{scan.number} • {scan.action}</p>
                                  </div>
                                  <span className="text-xs text-gray-500">{new Date(scan.timestamp).toLocaleDateString()}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Users Results */}
                      {results.users.length > 0 && currentUser?.role === 'admin' && (
                        <div>
                          <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                            <Users className="w-5 h-5 text-purple-600" />
                            Users ({results.users.length})
                          </h4>
                          <div className="space-y-2">
                            {results.users.map(user => (
                              <div
                                key={user.id}
                                onClick={() => { setActiveTab('users'); setShowGlobalSearch(false); }}
                                className={`p-3 rounded-lg cursor-pointer hover:bg-purple-50 dark:hover:bg-purple-900 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
                              >
                                <div className="flex justify-between items-center">
                                  <div>
                                    <p className="font-semibold">{user.username}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">{user.email}</p>
                                  </div>
                                  <span className={`px-2 py-1 rounded text-xs ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                                    {user.role}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Work Hours Results */}
                      {results.workHours.length > 0 && (
                        <div>
                          <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-yellow-600" />
                            Work Hours ({results.workHours.length})
                          </h4>
                          <div className="space-y-2">
                            {results.workHours.map((wh, idx) => (
                              <div
                                key={idx}
                                onClick={() => { setActiveTab('workhours'); setShowGlobalSearch(false); }}
                                className={`p-3 rounded-lg cursor-pointer hover:bg-yellow-50 dark:hover:bg-yellow-900 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
                              >
                                <div className="flex justify-between items-center">
                                  <div>
                                    <p className="font-semibold">{wh.name}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">#{wh.number} • {wh.hours}h</p>
                                  </div>
                                  <span className="text-xs text-gray-500">{new Date(wh.date).toLocaleDateString()}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Tipper Loads Results */}
                      {results.tipperLoads.length > 0 && (
                        <div>
                          <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                            <Truck className="w-5 h-5 text-orange-600" />
                            Tipper Loads ({results.tipperLoads.length})
                          </h4>
                          <div className="space-y-2">
                            {results.tipperLoads.map((load, idx) => (
                              <div
                                key={idx}
                                onClick={() => { setActiveTab('tipperloads'); setShowGlobalSearch(false); }}
                                className={`p-3 rounded-lg cursor-pointer hover:bg-orange-50 dark:hover:bg-orange-900 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}
                              >
                                <div className="flex justify-between items-center">
                                  <div>
                                    <p className="font-semibold">{load.tipperName}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">#{load.tipperNumber} • {load.loadType}</p>
                                  </div>
                                  <span className="text-xs text-gray-500">{new Date(load.date).toLocaleDateString()}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}

            <div className="mt-6 pt-4 border-t dark:border-gray-700 text-sm text-gray-500 text-center">
              Press <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">Esc</kbd> to close or <kbd className="px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">Ctrl+K</kbd> to open
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QRManagementSystem;