// Property-based testing generators using fast-check
import * as fc from 'fast-check';
import type {
  InventoryItem,
  ShoppingCart,
  CartItem,
  Product,
  Vendor,
  AuditAction,
  ActionType,
  ConsumptionHistory,
  UserSettings,
  PredictionResult,
} from '@/types';
import { ITEM_CATEGORIES, UNITS } from '@/constants';

// ============================================================================
// Basic Generators
// ============================================================================

export const vendorArbitrary = fc.constantFrom<Vendor>('amazon', 'walmart');

export const actionTypeArbitrary = fc.constantFrom<ActionType>(
  'inventory_add',
  'inventory_remove',
  'inventory_update',
  'prediction_generated',
  'cart_created',
  'cart_approved',
  'cart_rejected',
  'cart_modified',
  'purchase_completed',
  'settings_changed'
);

export const categoryArbitrary = fc.constantFrom(...ITEM_CATEGORIES);
export const unitArbitrary = fc.constantFrom(...UNITS);

// ============================================================================
// Inventory Item Generator
// ============================================================================

export const inventoryItemArbitrary: fc.Arbitrary<InventoryItem> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 3, maxLength: 50 }),
  category: categoryArbitrary,
  quantity: fc.integer({ min: 0, max: 100 }),
  unit: unitArbitrary,
  addedDate: fc.date({ min: new Date('2020-01-01'), max: new Date() }),
  lastUpdated: fc.date({ min: new Date('2020-01-01'), max: new Date() }),
  expirationDate: fc.option(
    fc.date({ min: new Date(), max: new Date('2025-12-31') }),
    { nil: undefined }
  ),
  averageConsumptionRate: fc.option(
    fc.double({ min: 0.01, max: 10, noNaN: true }),
    { nil: undefined }
  ),
  source: fc.constantFrom('manual', 'ocr', 'api'),
  metadata: fc.option(fc.dictionary(fc.string(), fc.anything()), {
    nil: undefined,
  }),
});

// ============================================================================
// Product Generator
// ============================================================================

export const productArbitrary: fc.Arbitrary<Product> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 3, maxLength: 50 }),
  description: fc.string({ minLength: 10, maxLength: 200 }),
  price: fc.double({ min: 0.5, max: 100, noNaN: true }),
  vendor: vendorArbitrary,
  category: categoryArbitrary,
  inStock: fc.boolean(),
  imageUrl: fc.option(fc.webUrl(), { nil: undefined }),
});

// ============================================================================
// Cart Item Generator
// ============================================================================

export const cartItemArbitrary: fc.Arbitrary<CartItem> = fc.record({
  productId: fc.uuid(),
  name: fc.string({ minLength: 3, maxLength: 50 }),
  quantity: fc.integer({ min: 1, max: 20 }),
  unitPrice: fc.double({ min: 0.5, max: 100, noNaN: true }),
  totalPrice: fc.double({ min: 0.5, max: 2000, noNaN: true }),
  inventoryItemId: fc.option(fc.uuid(), { nil: undefined }),
});

// ============================================================================
// Shopping Cart Generator
// ============================================================================

export const shoppingCartArbitrary: fc.Arbitrary<ShoppingCart> = fc.record({
  id: fc.uuid(),
  vendor: vendorArbitrary,
  items: fc.array(cartItemArbitrary, { minLength: 1, maxLength: 20 }),
  totalCost: fc.double({ min: 1, max: 1000, noNaN: true }),
  createdDate: fc.date({ min: new Date('2020-01-01'), max: new Date() }),
  status: fc.constantFrom('pending', 'approved', 'rejected', 'purchased'),
  approvalId: fc.option(fc.uuid(), { nil: undefined }),
});

// ============================================================================
// Audit Action Generator
// ============================================================================

export const auditActionArbitrary: fc.Arbitrary<AuditAction> = fc.record({
  id: fc.uuid(),
  timestamp: fc.date({ min: new Date('2020-01-01'), max: new Date() }),
  type: actionTypeArbitrary,
  actor: fc.constantFrom('user', 'system'),
  description: fc.string({ minLength: 10, maxLength: 200 }),
  details: fc.dictionary(fc.string(), fc.anything()),
  relatedEntityId: fc.option(fc.uuid(), { nil: undefined }),
  relatedEntityType: fc.option(fc.string(), { nil: undefined }),
});

// ============================================================================
// Consumption History Generator
// ============================================================================

export const consumptionHistoryArbitrary: fc.Arbitrary<ConsumptionHistory> =
  fc.record({
    itemId: fc.uuid(),
    date: fc.date({ min: new Date('2020-01-01'), max: new Date() }),
    quantityConsumed: fc.double({ min: 0, max: 10, noNaN: true }),
    quantityRemaining: fc.double({ min: 0, max: 100, noNaN: true }),
  });

// ============================================================================
// User Settings Generator
// ============================================================================

export const userSettingsArbitrary: fc.Arbitrary<UserSettings> = fc.record({
  spendCap: fc.double({ min: 10, max: 1000, noNaN: true }),
  allowedVendors: fc.array(vendorArbitrary, { minLength: 1, maxLength: 2 }),
  autoApprovalEnabled: fc.boolean(),
  autoApprovalThreshold: fc.double({ min: 10, max: 500, noNaN: true }),
  reorderThreshold: fc.integer({ min: 1, max: 30 }),
  notificationsEnabled: fc.boolean(),
  encryptionSalt: fc.string({ minLength: 32, maxLength: 32 }),
});

// ============================================================================
// Prediction Result Generator
// ============================================================================

export const predictionResultArbitrary: fc.Arbitrary<PredictionResult> =
  fc.record({
    itemId: fc.uuid(),
    predictedRunOutDate: fc.date({
      min: new Date(),
      max: new Date('2025-12-31'),
    }),
    confidence: fc.double({ min: 0, max: 1, noNaN: true }),
    daysRemaining: fc.integer({ min: 0, max: 365 }),
    recommendedReorderDate: fc.date({
      min: new Date(),
      max: new Date('2025-12-31'),
    }),
    reasoning: fc.string({ minLength: 10, maxLength: 200 }),
    historicalAccuracy: fc.option(fc.double({ min: 0, max: 1, noNaN: true }), {
      nil: undefined,
    }),
  });

// ============================================================================
// Encryption Generators
// ============================================================================

// Generator for passwords (realistic password constraints)
export const passwordArbitrary = fc.string({
  minLength: 8,
  maxLength: 128,
});

// Generator for data to encrypt (various string types)
export const encryptableDataArbitrary = fc.oneof(
  fc.string({ minLength: 0, maxLength: 1000 }), // Regular strings
  fc.json(), // JSON data
);

// Generator for salt (16 bytes as Uint8Array)
export const saltArbitrary = fc
  .array(fc.integer({ min: 0, max: 255 }), { minLength: 16, maxLength: 16 })
  .map((arr) => new Uint8Array(arr));
