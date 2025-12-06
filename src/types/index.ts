// Core Data Models for Akedo Shopping Assistant

// ============================================================================
// Inventory Types
// ============================================================================

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string; // 'pieces', 'lbs', 'oz', etc.
  addedDate: Date;
  lastUpdated: Date;
  expirationDate?: Date;
  averageConsumptionRate?: number; // units per day
  source: 'manual' | 'ocr' | 'api';
  metadata?: Record<string, unknown>;
}

export interface ManualItemInput {
  name: string;
  category: string;
  quantity: number;
  unit: string;
  expirationDate?: Date;
}

export interface ValidationResult {
  valid: boolean;
  errors?: string[];
}

// ============================================================================
// Prediction Types
// ============================================================================

export interface PredictionResult {
  itemId: string;
  predictedRunOutDate: Date;
  confidence: number; // 0-1
  daysRemaining: number;
  recommendedReorderDate: Date;
  reasoning: string;
  historicalAccuracy?: number;
}

export interface ConsumptionHistory {
  itemId: string;
  date: Date;
  quantityConsumed: number;
  quantityRemaining: number;
}

export interface UsagePattern {
  patternId: string;
  itemIds: string[];
  averageConsumptionRate: number;
  variance: number;
  confidence: number;
}

// ============================================================================
// Shopping Cart Types
// ============================================================================

export type Vendor = 'amazon' | 'walmart';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  vendor: Vendor;
  category: string;
  inStock: boolean;
  imageUrl?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  inventoryItemId?: string; // link back to inventory
}

export interface ShoppingCart {
  id: string;
  vendor: Vendor;
  items: CartItem[];
  totalCost: number;
  createdDate: Date;
  status: 'pending' | 'approved' | 'rejected' | 'purchased';
  approvalId?: string;
}

export interface CartConstraints {
  maxSpend: number;
  allowedVendors: Vendor[];
  priorityItems?: string[]; // item IDs that must be included
  excludedCategories?: string[];
  preferredBrands?: string[];
}

export interface CartModification {
  type: 'add' | 'remove' | 'update';
  itemId: string;
  quantity?: number;
}

// ============================================================================
// Approval Workflow Types
// ============================================================================

export type ApprovalStatus = 
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'modified'
  | 'purchased';

export interface ApprovalRecord {
  id: string;
  cartId: string;
  status: ApprovalStatus;
  submittedDate: Date;
  reviewedDate?: Date;
  reviewedBy?: string;
  rejectionReason?: string;
  modifications?: CartModification[];
}

// ============================================================================
// Vendor Integration Types
// ============================================================================

export interface VendorCredentials {
  apiKey: string;
  apiSecret: string;
  sandboxMode: boolean;
}

export interface OrderConfirmation {
  orderId: string;
  vendor: Vendor;
  totalCost: number;
  estimatedDelivery?: Date;
  trackingNumber?: string;
  orderDate: Date;
}

// ============================================================================
// Audit Log Types
// ============================================================================

export type ActionType = 
  | 'inventory_add'
  | 'inventory_remove'
  | 'inventory_update'
  | 'prediction_generated'
  | 'cart_created'
  | 'cart_approved'
  | 'cart_rejected'
  | 'cart_modified'
  | 'purchase_completed'
  | 'settings_changed';

export interface AuditAction {
  id: string;
  timestamp: Date;
  type: ActionType;
  actor: 'user' | 'system';
  description: string;
  details: Record<string, unknown>;
  relatedEntityId?: string;
  relatedEntityType?: string;
}

export interface AuditFilter {
  startDate?: Date;
  endDate?: Date;
  types?: ActionType[];
  actor?: 'user' | 'system';
  relatedEntityId?: string;
}

// ============================================================================
// Settings Types
// ============================================================================

export interface UserSettings {
  spendCap: number;
  allowedVendors: Vendor[];
  autoApprovalEnabled: boolean;
  autoApprovalThreshold: number; // max cart value for auto-approval
  reorderThreshold: number; // days before predicted run-out to reorder
  notificationsEnabled: boolean;
  encryptionSalt: string; // stored, but key is derived from password
}

// ============================================================================
// Encryption Types
// ============================================================================

export interface EncryptedData {
  ciphertext: string;
  iv: string;
  salt: string;
}

// ============================================================================
// Error Handling Types
// ============================================================================

export interface ErrorResult<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
    recoverable: boolean;
  };
}

// ============================================================================
// OCR Types
// ============================================================================

export interface OCRResult {
  text: string;
  confidence: number;
  items: InventoryItem[];
}
