// Service Interfaces for Akedo Shopping Assistant

import type {
  InventoryItem,
  ManualItemInput,
  ValidationResult,
  PredictionResult,
  ConsumptionHistory,
  UsagePattern,
  ShoppingCart,
  CartConstraints,
  CartModification,
  Product,
  Vendor,
  VendorCredentials,
  OrderConfirmation,
  AuditAction,
  AuditFilter,
  ActionType,
  EncryptedData,
  OCRResult,
  ApprovalStatus,
} from '@/types';

// ============================================================================
// Inventory Service Interface
// ============================================================================

export interface IInventoryService {
  addItem(item: InventoryItem): Promise<void>;
  removeItem(itemId: string, quantity: number): Promise<void>;
  updateItem(itemId: string, updates: Partial<InventoryItem>): Promise<void>;
  getItem(itemId: string): Promise<InventoryItem | null>;
  getAllItems(): Promise<InventoryItem[]>;
  getLowStockItems(threshold: number): Promise<InventoryItem[]>;
  searchItems(query: string): Promise<InventoryItem[]>;
}

// ============================================================================
// Input Processor Interface
// ============================================================================

export interface IInputProcessor {
  processReceipt(imageData: Blob): Promise<InventoryItem[]>;
  processManualEntry(itemData: ManualItemInput): Promise<InventoryItem>;
  processSmartApplianceData(apiData: unknown): Promise<InventoryItem[]>;
  validateItem(item: Partial<InventoryItem>): ValidationResult;
}

// ============================================================================
// Consumption Predictor Interface
// ============================================================================

export interface IConsumptionPredictor {
  predictRunOutDate(itemId: string): Promise<PredictionResult>;
  trainModel(historicalData: ConsumptionHistory[]): Promise<void>;
  updatePrediction(itemId: string, actualUsage: number): Promise<void>;
  getConfidenceScore(itemId: string): Promise<number>;
  identifyPatterns(items: InventoryItem[]): Promise<UsagePattern[]>;
}

// ============================================================================
// Cart Builder Interface
// ============================================================================

export interface ICartBuilder {
  buildCart(
    lowStockItems: InventoryItem[],
    constraints: CartConstraints
  ): Promise<ShoppingCart>;
  optimizeCart(cart: ShoppingCart, budget: number): Promise<ShoppingCart>;
  searchProducts(item: InventoryItem, vendor: Vendor): Promise<Product[]>;
  calculateTotal(cart: ShoppingCart): Promise<number>;
  prioritizeItems(items: InventoryItem[]): InventoryItem[];
}

// ============================================================================
// Approval Workflow Interface
// ============================================================================

export interface IApprovalWorkflow {
  submitForApproval(cart: ShoppingCart): Promise<string>; // returns approval ID
  getApprovalStatus(approvalId: string): Promise<ApprovalStatus>;
  approveCart(approvalId: string): Promise<void>;
  rejectCart(approvalId: string, reason: string): Promise<void>;
  modifyCart(
    approvalId: string,
    modifications: CartModification[]
  ): Promise<ShoppingCart>;
  checkAutoApprovalEligibility(cart: ShoppingCart): Promise<boolean>;
}

// ============================================================================
// Vendor Integration Interface
// ============================================================================

export interface IVendorIntegration {
  authenticate(vendor: Vendor, credentials: VendorCredentials): Promise<void>;
  searchProducts(query: string, vendor: Vendor): Promise<Product[]>;
  addToCart(product: Product, quantity: number, vendor: Vendor): Promise<void>;
  getCart(vendor: Vendor): Promise<ShoppingCart>;
  checkout(cart: ShoppingCart, vendor: Vendor): Promise<OrderConfirmation>;
}

// ============================================================================
// Audit Log Interface
// ============================================================================

export interface IAuditLog {
  logAction(action: AuditAction): Promise<void>;
  getActions(filter: AuditFilter): Promise<AuditAction[]>;
  getActionsByDateRange(start: Date, end: Date): Promise<AuditAction[]>;
  getActionsByType(type: ActionType): Promise<AuditAction[]>;
  searchActions(query: string): Promise<AuditAction[]>;
}

// ============================================================================
// Encryption Service Interface
// ============================================================================

export interface IEncryptionService {
  encrypt(data: string, key: CryptoKey): Promise<EncryptedData>;
  decrypt(encryptedData: EncryptedData, key: CryptoKey): Promise<string>;
  deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey>;
  generateSalt(): Uint8Array;
  hashPassword(password: string): Promise<string>;
}

// ============================================================================
// Storage Interface
// ============================================================================

export interface IStorageService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  getAllKeys(): Promise<string[]>;
}
