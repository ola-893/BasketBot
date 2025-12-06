// Application constants

// Storage keys
export const STORAGE_KEYS = {
  INVENTORY: 'akedo_inventory',
  AUDIT_LOG: 'akedo_audit_log',
  SETTINGS: 'akedo_settings',
  CONSUMPTION_HISTORY: 'akedo_consumption_history',
  CARTS: 'akedo_carts',
  APPROVALS: 'akedo_approvals',
  ML_MODEL: 'akedo_ml_model',
} as const;

// Default settings
export const DEFAULT_SETTINGS = {
  spendCap: 200,
  allowedVendors: ['amazon', 'walmart'] as const,
  autoApprovalEnabled: false,
  autoApprovalThreshold: 50,
  reorderThreshold: 7, // days
  notificationsEnabled: true,
};

// Encryption settings
export const ENCRYPTION_CONFIG = {
  algorithm: 'AES-GCM',
  keyLength: 256,
  ivLength: 12,
  saltLength: 16,
  pbkdf2Iterations: 100000,
} as const;

// ML model settings
export const ML_CONFIG = {
  minHistoryDays: 7,
  defaultConsumptionRate: 0.1, // units per day
  confidenceThreshold: 0.7,
  trainingEpochs: 50,
  batchSize: 32,
} as const;

// OCR settings
export const OCR_CONFIG = {
  language: 'eng',
  minConfidence: 0.6,
  maxImageSize: 5 * 1024 * 1024, // 5MB
} as const;

// Vendor settings
export const VENDOR_CONFIG = {
  requestTimeout: 30000, // 30 seconds
  maxRetries: 3,
  retryDelay: 1000, // 1 second
} as const;

// UI settings
export const UI_CONFIG = {
  itemsPerPage: 20,
  searchDebounceMs: 300,
  toastDuration: 5000,
} as const;

// Item categories
export const ITEM_CATEGORIES = [
  'Produce',
  'Dairy',
  'Meat',
  'Bakery',
  'Pantry',
  'Frozen',
  'Beverages',
  'Snacks',
  'Household',
  'Personal Care',
  'Other',
] as const;

// Units of measurement
export const UNITS = [
  'pieces',
  'lbs',
  'oz',
  'kg',
  'g',
  'gallons',
  'liters',
  'ml',
  'dozen',
  'boxes',
  'cans',
  'bottles',
] as const;
