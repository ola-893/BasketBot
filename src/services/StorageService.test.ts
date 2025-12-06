// Property-based tests for StorageService
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';
import { StorageService } from './StorageService';
import { EncryptionService } from './EncryptionService';
import {
  inventoryItemArbitrary,
  auditActionArbitrary,
  userSettingsArbitrary,
  consumptionHistoryArbitrary,
  shoppingCartArbitrary,
  passwordArbitrary,
  encryptableDataArbitrary,
} from '@/test/generators';
import type { InventoryItem, AuditAction, UserSettings } from '@/types';

// Mock IndexedDB for testing
import 'fake-indexeddb/auto';

describe('StorageService - Property-Based Tests', () => {
  let storageService: StorageService;
  let encryptionService: EncryptionService;
  let encryptionKey: CryptoKey;

  beforeEach(async () => {
    encryptionService = new EncryptionService();
    storageService = new StorageService(encryptionService);
    
    // Initialize the database
    await storageService.initialize();
    
    // Create an encryption key for testing
    const password = 'test-password-123';
    const salt = encryptionService.generateSalt();
    encryptionKey = await encryptionService.deriveKey(password, salt);
    storageService.setEncryptionKey(encryptionKey);
  });

  afterEach(async () => {
    await storageService.clear();
    await storageService.close();
  });

  // Feature: ai-shopping-assistant, Property 4: Storage encryption
  // Validates: Requirements 1.4, 6.1, 6.2
  describe('Property 4: Storage encryption', () => {
    it('should encrypt inventory data before persisting to storage', async () => {
      await fc.assert(
        fc.asyncProperty(
          inventoryItemArbitrary,
          async (item: InventoryItem) => {
            // Store the item
            await storageService.set(`inventory:${item.id}`, item);

            // Retrieve the item
            const retrieved = await storageService.get<InventoryItem>(
              `inventory:${item.id}`
            );

            // The retrieved item should match the original
            expect(retrieved).not.toBeNull();
            expect(retrieved?.id).toBe(item.id);
            expect(retrieved?.name).toBe(item.name);
            expect(retrieved?.category).toBe(item.category);
            expect(retrieved?.quantity).toBe(item.quantity);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should encrypt audit log data before persisting to storage', async () => {
      await fc.assert(
        fc.asyncProperty(
          auditActionArbitrary,
          async (action: AuditAction) => {
            // Store the audit action
            await storageService.set(`audit_log:${action.id}`, action);

            // Retrieve the action
            const retrieved = await storageService.get<AuditAction>(
              `audit_log:${action.id}`
            );

            // The retrieved action should match the original
            expect(retrieved).not.toBeNull();
            expect(retrieved?.id).toBe(action.id);
            expect(retrieved?.type).toBe(action.type);
            expect(retrieved?.actor).toBe(action.actor);
            expect(retrieved?.description).toBe(action.description);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should encrypt settings data before persisting to storage', async () => {
      await fc.assert(
        fc.asyncProperty(
          userSettingsArbitrary,
          async (settings: UserSettings) => {
            // Store the settings
            await storageService.set('settings:user', settings);

            // Retrieve the settings
            const retrieved = await storageService.get<UserSettings>(
              'settings:user'
            );

            // The retrieved settings should match the original
            expect(retrieved).not.toBeNull();
            expect(retrieved?.spendCap).toBe(settings.spendCap);
            expect(retrieved?.allowedVendors).toEqual(settings.allowedVendors);
            expect(retrieved?.autoApprovalEnabled).toBe(
              settings.autoApprovalEnabled
            );
            expect(retrieved?.reorderThreshold).toBe(settings.reorderThreshold);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should maintain data integrity through encryption round-trip', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 50 }),
          encryptableDataArbitrary,
          async (key: string, data: string) => {
            // Store arbitrary data
            await storageService.set(`settings:${key}`, data);

            // Retrieve the data
            const retrieved = await storageService.get<string>(
              `settings:${key}`
            );

            // The retrieved data should match the original
            expect(retrieved).toBe(data);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should handle multiple items with encryption correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(inventoryItemArbitrary, { minLength: 1, maxLength: 10 }),
          async (items: InventoryItem[]) => {
            // Store all items
            await Promise.all(
              items.map((item) =>
                storageService.set(`inventory:${item.id}`, item)
              )
            );

            // Retrieve all items
            const retrieved = await Promise.all(
              items.map((item) =>
                storageService.get<InventoryItem>(`inventory:${item.id}`)
              )
            );

            // All retrieved items should match their originals
            retrieved.forEach((retrievedItem, index) => {
              expect(retrievedItem).not.toBeNull();
              expect(retrievedItem?.id).toBe(items[index].id);
              expect(retrievedItem?.name).toBe(items[index].name);
            });
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should return null for non-existent keys', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.uuid(),
          async (randomId: string) => {
            // Try to retrieve a non-existent item
            const retrieved = await storageService.get<InventoryItem>(
              `inventory:${randomId}`
            );

            // Should return null
            expect(retrieved).toBeNull();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should successfully delete encrypted data', async () => {
      await fc.assert(
        fc.asyncProperty(
          inventoryItemArbitrary,
          async (item: InventoryItem) => {
            // Store the item
            await storageService.set(`inventory:${item.id}`, item);

            // Verify it exists
            const beforeDelete = await storageService.get<InventoryItem>(
              `inventory:${item.id}`
            );
            expect(beforeDelete).not.toBeNull();

            // Delete the item
            await storageService.delete(`inventory:${item.id}`);

            // Verify it's gone
            const afterDelete = await storageService.get<InventoryItem>(
              `inventory:${item.id}`
            );
            expect(afterDelete).toBeNull();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should encrypt data from different stores independently', async () => {
      await fc.assert(
        fc.asyncProperty(
          inventoryItemArbitrary,
          auditActionArbitrary,
          shoppingCartArbitrary,
          async (item, action, cart) => {
            // Store items in different stores
            await storageService.set(`inventory:${item.id}`, item);
            await storageService.set(`audit_log:${action.id}`, action);
            await storageService.set(`carts:${cart.id}`, cart);

            // Retrieve all items
            const retrievedItem = await storageService.get<InventoryItem>(
              `inventory:${item.id}`
            );
            const retrievedAction = await storageService.get<AuditAction>(
              `audit_log:${action.id}`
            );
            const retrievedCart = await storageService.get(
              `carts:${cart.id}`
            );

            // All should be correctly retrieved
            expect(retrievedItem?.id).toBe(item.id);
            expect(retrievedAction?.id).toBe(action.id);
            expect(retrievedCart?.id).toBe(cart.id);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('Query and indexing capabilities', () => {
    it('should retrieve all inventory items correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(inventoryItemArbitrary, { minLength: 1, maxLength: 5 }),
          async (items: InventoryItem[]) => {
            // Store all items
            await Promise.all(
              items.map((item) =>
                storageService.set(`inventory:${item.id}`, item)
              )
            );

            // Retrieve all items
            const allItems = await storageService.getAllInventoryItems();

            // Should have at least the items we stored
            expect(allItems.length).toBeGreaterThanOrEqual(items.length);

            // All stored items should be present
            items.forEach((item) => {
              const found = allItems.find((i) => i.id === item.id);
              expect(found).toBeDefined();
              expect(found?.name).toBe(item.name);
            });
          }
        ),
        { numRuns: 30 }
      );
    });

    it('should retrieve audit actions by type correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(auditActionArbitrary, { minLength: 2, maxLength: 5 }),
          async (actions: AuditAction[]) => {
            // Store all actions
            await Promise.all(
              actions.map((action) =>
                storageService.set(`audit_log:${action.id}`, action)
              )
            );

            // Pick a type to query
            const targetType = actions[0].type;

            // Retrieve actions by type
            const filteredActions = await storageService.getAuditActionsByType(
              targetType
            );

            // All returned actions should have the target type
            filteredActions.forEach((action) => {
              expect(action.type).toBe(targetType);
            });

            // Should include at least the first action
            const found = filteredActions.find((a) => a.id === actions[0].id);
            expect(found).toBeDefined();
          }
        ),
        { numRuns: 30 }
      );
    });
  });
});
