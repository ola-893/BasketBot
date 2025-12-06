// Storage Service - Encrypted IndexedDB wrapper
import { openDB, type IDBPDatabase } from 'idb';
import type { IStorageService, IEncryptionService } from './interfaces';
import type {
  InventoryItem,
  AuditAction,
  UserSettings,
  ConsumptionHistory,
  ShoppingCart,
  ApprovalRecord,
} from '@/types';

const DB_NAME = 'akedo-shopping-assistant';
const DB_VERSION = 1;

// Store names
const STORES = {
  INVENTORY: 'inventory',
  AUDIT_LOG: 'audit_log',
  SETTINGS: 'settings',
  CONSUMPTION_HISTORY: 'consumption_history',
  CARTS: 'carts',
  APPROVALS: 'approvals',
} as const;

export class StorageService implements IStorageService {
  private db: IDBPDatabase | null = null;
  private encryptionService: IEncryptionService;
  private encryptionKey: CryptoKey | null = null;

  constructor(encryptionService: IEncryptionService) {
    this.encryptionService = encryptionService;
  }

  /**
   * Initialize the database and create object stores
   * Note: We don't use keyPath because we store data as JSON strings
   */
  async initialize(): Promise<void> {
    this.db = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Inventory store - no keyPath, keys provided separately
        if (!db.objectStoreNames.contains(STORES.INVENTORY)) {
          db.createObjectStore(STORES.INVENTORY);
        }

        // Audit log store - no keyPath, keys provided separately
        if (!db.objectStoreNames.contains(STORES.AUDIT_LOG)) {
          db.createObjectStore(STORES.AUDIT_LOG);
        }

        // Settings store
        if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
          db.createObjectStore(STORES.SETTINGS);
        }

        // Consumption history store
        if (!db.objectStoreNames.contains(STORES.CONSUMPTION_HISTORY)) {
          db.createObjectStore(STORES.CONSUMPTION_HISTORY, {
            autoIncrement: true,
          });
        }

        // Shopping carts store - no keyPath, keys provided separately
        if (!db.objectStoreNames.contains(STORES.CARTS)) {
          db.createObjectStore(STORES.CARTS);
        }

        // Approvals store - no keyPath, keys provided separately
        if (!db.objectStoreNames.contains(STORES.APPROVALS)) {
          db.createObjectStore(STORES.APPROVALS);
        }
      },
    });
  }

  /**
   * Set the encryption key for encrypting/decrypting data
   */
  setEncryptionKey(key: CryptoKey): void {
    this.encryptionKey = key;
  }

  /**
   * Get a value from storage with automatic decryption
   */
  async get<T>(key: string): Promise<T | null> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      // Determine which store to use based on key prefix
      const storeName = this.getStoreNameFromKey(key);
      const actualKey = this.getActualKey(key);

      const storedData = await this.db.get(storeName, actualKey);

      if (!storedData) {
        return null;
      }

      if (typeof storedData !== 'string') {
        // Shouldn't happen with our storage approach, but handle it
        return storedData as T;
      }

      // Decrypt if encryption key is available
      if (this.encryptionKey) {
        try {
          const decrypted = await this.encryptionService.decrypt(
            JSON.parse(storedData),
            this.encryptionKey
          );
          return JSON.parse(decrypted) as T;
        } catch (error) {
          // If decryption fails, try parsing as unencrypted JSON
          return JSON.parse(storedData) as T;
        }
      }

      // Parse JSON string for unencrypted data
      return JSON.parse(storedData) as T;
    } catch (error) {
      console.error('Error getting data from storage:', error);
      throw error;
    }
  }

  /**
   * Set a value in storage with automatic encryption
   */
  async set<T>(key: string, value: T): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const storeName = this.getStoreNameFromKey(key);
      const actualKey = this.getActualKey(key);

      // Always serialize to JSON string for consistent storage
      const jsonData = JSON.stringify(value);
      
      let dataToStore: string;

      // Encrypt if encryption key is available
      if (this.encryptionKey) {
        const encrypted = await this.encryptionService.encrypt(
          jsonData,
          this.encryptionKey
        );
        dataToStore = JSON.stringify(encrypted);
      } else {
        // Store as JSON string even without encryption for consistency
        dataToStore = jsonData;
      }

      await this.db.put(storeName, dataToStore, actualKey);
    } catch (error) {
      console.error('Error setting data in storage:', error);
      throw error;
    }
  }

  /**
   * Delete a value from storage
   */
  async delete(key: string): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const storeName = this.getStoreNameFromKey(key);
      const actualKey = this.getActualKey(key);

      await this.db.delete(storeName, actualKey);
    } catch (error) {
      console.error('Error deleting data from storage:', error);
      throw error;
    }
  }

  /**
   * Clear all data from storage
   */
  async clear(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const tx = this.db.transaction(
        [
          STORES.INVENTORY,
          STORES.AUDIT_LOG,
          STORES.SETTINGS,
          STORES.CONSUMPTION_HISTORY,
          STORES.CARTS,
          STORES.APPROVALS,
        ],
        'readwrite'
      );

      await Promise.all([
        tx.objectStore(STORES.INVENTORY).clear(),
        tx.objectStore(STORES.AUDIT_LOG).clear(),
        tx.objectStore(STORES.SETTINGS).clear(),
        tx.objectStore(STORES.CONSUMPTION_HISTORY).clear(),
        tx.objectStore(STORES.CARTS).clear(),
        tx.objectStore(STORES.APPROVALS).clear(),
      ]);

      await tx.done;
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  }

  /**
   * Get all keys from a specific store
   */
  async getAllKeys(): Promise<string[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const keys: string[] = [];

      for (const storeName of Object.values(STORES)) {
        const storeKeys = await this.db.getAllKeys(storeName);
        keys.push(...storeKeys.map((k) => `${storeName}:${k}`));
      }

      return keys;
    } catch (error) {
      console.error('Error getting all keys:', error);
      throw error;
    }
  }

  /**
   * Get all items from inventory store
   */
  async getAllInventoryItems(): Promise<InventoryItem[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const items = await this.db.getAll(STORES.INVENTORY);
      
      // Decrypt and parse all items
      const parsedItems = await Promise.all(
        items.map(async (item) => {
          if (typeof item !== 'string') {
            return item as InventoryItem;
          }

          if (this.encryptionKey) {
            try {
              const decrypted = await this.encryptionService.decrypt(
                JSON.parse(item),
                this.encryptionKey
              );
              return JSON.parse(decrypted) as InventoryItem;
            } catch (error) {
              // If decryption fails, try parsing as unencrypted
              return JSON.parse(item) as InventoryItem;
            }
          }

          return JSON.parse(item) as InventoryItem;
        })
      );

      return parsedItems;
    } catch (error) {
      console.error('Error getting all inventory items:', error);
      throw error;
    }
  }

  /**
   * Get all audit actions
   */
  async getAllAuditActions(): Promise<AuditAction[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const actions = await this.db.getAll(STORES.AUDIT_LOG);
      
      // Decrypt and parse all actions
      const parsedActions = await Promise.all(
        actions.map(async (action) => {
          if (typeof action !== 'string') {
            return action as AuditAction;
          }

          if (this.encryptionKey) {
            try {
              const decrypted = await this.encryptionService.decrypt(
                JSON.parse(action),
                this.encryptionKey
              );
              return JSON.parse(decrypted) as AuditAction;
            } catch (error) {
              // If decryption fails, try parsing as unencrypted
              return JSON.parse(action) as AuditAction;
            }
          }

          return JSON.parse(action) as AuditAction;
        })
      );

      return parsedActions;
    } catch (error) {
      console.error('Error getting all audit actions:', error);
      throw error;
    }
  }

  /**
   * Query audit actions by type
   * Note: Since we store as JSON strings, we can't use indexes and must filter in memory
   */
  async getAuditActionsByType(type: string): Promise<AuditAction[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      // Get all actions and filter by type
      const allActions = await this.getAllAuditActions();
      return allActions.filter((action) => action.type === type);
    } catch (error) {
      console.error('Error getting audit actions by type:', error);
      throw error;
    }
  }

  /**
   * Get consumption history for an item
   * Note: Since we store as JSON strings, we retrieve all and filter in memory
   */
  async getConsumptionHistory(itemId: string): Promise<ConsumptionHistory[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const allHistory = await this.db.getAll(STORES.CONSUMPTION_HISTORY);
      
      // Decrypt and parse all history entries, then filter by itemId
      const parsedHistory = await Promise.all(
        allHistory.map(async (entry) => {
          if (typeof entry !== 'string') {
            return entry as ConsumptionHistory;
          }

          if (this.encryptionKey) {
            try {
              const decrypted = await this.encryptionService.decrypt(
                JSON.parse(entry),
                this.encryptionKey
              );
              return JSON.parse(decrypted) as ConsumptionHistory;
            } catch (error) {
              // If decryption fails, try parsing as unencrypted
              return JSON.parse(entry) as ConsumptionHistory;
            }
          }

          return JSON.parse(entry) as ConsumptionHistory;
        })
      );

      // Filter by itemId
      return parsedHistory.filter((entry) => entry.itemId === itemId);
    } catch (error) {
      console.error('Error getting consumption history:', error);
      throw error;
    }
  }

  /**
   * Get all shopping carts
   */
  async getAllCarts(): Promise<ShoppingCart[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const carts = await this.db.getAll(STORES.CARTS);
      
      // Decrypt and parse all carts
      const parsedCarts = await Promise.all(
        carts.map(async (cart) => {
          if (typeof cart !== 'string') {
            return cart as ShoppingCart;
          }

          if (this.encryptionKey) {
            try {
              const decrypted = await this.encryptionService.decrypt(
                JSON.parse(cart),
                this.encryptionKey
              );
              return JSON.parse(decrypted) as ShoppingCart;
            } catch (error) {
              // If decryption fails, try parsing as unencrypted
              return JSON.parse(cart) as ShoppingCart;
            }
          }

          return JSON.parse(cart) as ShoppingCart;
        })
      );

      return parsedCarts;
    } catch (error) {
      console.error('Error getting all carts:', error);
      throw error;
    }
  }

  /**
   * Get carts by status
   * Note: Since we store as JSON strings, we retrieve all and filter in memory
   */
  async getCartsByStatus(status: string): Promise<ShoppingCart[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      // Get all carts and filter by status
      const allCarts = await this.getAllCarts();
      return allCarts.filter((cart) => cart.status === status);
    } catch (error) {
      console.error('Error getting carts by status:', error);
      throw error;
    }
  }

  /**
   * Helper: Determine store name from key
   */
  private getStoreNameFromKey(key: string): string {
    if (key.includes(':')) {
      const [storeName] = key.split(':');
      return storeName;
    }

    // Default to settings store for simple keys
    return STORES.SETTINGS;
  }

  /**
   * Helper: Extract actual key from prefixed key
   */
  private getActualKey(key: string): string {
    if (key.includes(':')) {
      const parts = key.split(':');
      return parts.slice(1).join(':');
    }
    return key;
  }

  /**
   * Close the database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}
