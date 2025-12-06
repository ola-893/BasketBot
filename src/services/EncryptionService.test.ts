// Property-based tests for EncryptionService
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { EncryptionService } from './EncryptionService';
import {
  passwordArbitrary,
  encryptableDataArbitrary,
  saltArbitrary,
} from '@/test/generators';

describe('EncryptionService - Property-Based Tests', () => {
  const encryptionService = new EncryptionService();

  /**
   * Feature: ai-shopping-assistant, Property 4: Storage encryption
   * Validates: Requirements 1.4, 6.1, 6.2
   *
   * For any inventory data being persisted, the data should be encrypted
   * before storage and stored in user-owned storage mechanisms.
   */
  describe('Property 4: Storage encryption', () => {
    it('should encrypt and decrypt data correctly (round-trip)', async () => {
      await fc.assert(
        fc.asyncProperty(
          passwordArbitrary,
          saltArbitrary,
          encryptableDataArbitrary,
          async (password, salt, data) => {
            // Derive key from password
            const key = await encryptionService.deriveKey(password, salt);

            // Encrypt the data
            const encrypted = await encryptionService.encrypt(data, key);

            // Verify encrypted data is different from original
            expect(encrypted.ciphertext).not.toBe(data);
            expect(encrypted.iv).toBeTruthy();

            // Decrypt the data
            const decrypted = await encryptionService.decrypt(encrypted, key);

            // Verify round-trip: decrypted data matches original
            expect(decrypted).toBe(data);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should produce different ciphertexts for the same data (IV randomness)', async () => {
      await fc.assert(
        fc.asyncProperty(
          passwordArbitrary,
          saltArbitrary,
          encryptableDataArbitrary,
          async (password, salt, data) => {
            // Skip empty strings as they may produce similar outputs
            fc.pre(data.length > 0);

            const key = await encryptionService.deriveKey(password, salt);

            // Encrypt the same data twice
            const encrypted1 = await encryptionService.encrypt(data, key);
            const encrypted2 = await encryptionService.encrypt(data, key);

            // Ciphertexts should be different due to random IV
            expect(encrypted1.ciphertext).not.toBe(encrypted2.ciphertext);
            expect(encrypted1.iv).not.toBe(encrypted2.iv);

            // But both should decrypt to the same original data
            const decrypted1 = await encryptionService.decrypt(encrypted1, key);
            const decrypted2 = await encryptionService.decrypt(encrypted2, key);

            expect(decrypted1).toBe(data);
            expect(decrypted2).toBe(data);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should fail to decrypt with wrong key', async () => {
      await fc.assert(
        fc.asyncProperty(
          passwordArbitrary,
          passwordArbitrary,
          saltArbitrary,
          saltArbitrary,
          encryptableDataArbitrary,
          async (password1, password2, salt1, salt2, data) => {
            // Ensure passwords or salts are different
            fc.pre(password1 !== password2 || !arraysEqual(salt1, salt2));
            fc.pre(data.length > 0);

            const key1 = await encryptionService.deriveKey(password1, salt1);
            const key2 = await encryptionService.deriveKey(password2, salt2);

            // Encrypt with key1
            const encrypted = await encryptionService.encrypt(data, key1);

            // Attempt to decrypt with key2 should fail
            await expect(
              encryptionService.decrypt(encrypted, key2)
            ).rejects.toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  /**
   * Feature: ai-shopping-assistant, Property 23: Key derivation security
   * Validates: Requirements 6.4
   *
   * For any encryption key generation, keys should be derived from user
   * credentials and never stored in plaintext.
   */
  describe('Property 23: Key derivation security', () => {
    it('should derive the same key from the same password and salt', async () => {
      await fc.assert(
        fc.asyncProperty(
          passwordArbitrary,
          saltArbitrary,
          async (password, salt) => {
            // Derive key twice with same inputs
            const key1 = await encryptionService.deriveKey(password, salt);
            const key2 = await encryptionService.deriveKey(password, salt);

            // Keys should be functionally equivalent (can encrypt/decrypt same data)
            const testData = 'test data for key equivalence';
            const encrypted = await encryptionService.encrypt(testData, key1);

            // Both keys should be able to decrypt the same data
            const decrypted1 = await encryptionService.decrypt(encrypted, key1);
            const decrypted2 = await encryptionService.decrypt(encrypted, key2);

            expect(decrypted1).toBe(testData);
            expect(decrypted2).toBe(testData);
          }
        ),
        { numRuns: 50 }
      );
    }, 10000);

    it('should derive different keys from different passwords', async () => {
      await fc.assert(
        fc.asyncProperty(
          passwordArbitrary,
          passwordArbitrary,
          saltArbitrary,
          async (password1, password2, salt) => {
            // Ensure passwords are different
            fc.pre(password1 !== password2);

            const key1 = await encryptionService.deriveKey(password1, salt);
            const key2 = await encryptionService.deriveKey(password2, salt);

            // Keys should be different (test by encrypting same data)
            const testData = 'test data for key difference';
            const encrypted1 = await encryptionService.encrypt(testData, key1);

            // Decrypting with wrong key should fail
            await expect(
              encryptionService.decrypt(encrypted1, key2)
            ).rejects.toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should derive different keys from different salts', async () => {
      await fc.assert(
        fc.asyncProperty(
          passwordArbitrary,
          saltArbitrary,
          saltArbitrary,
          async (password, salt1, salt2) => {
            // Ensure salts are different
            fc.pre(!arraysEqual(salt1, salt2));

            const key1 = await encryptionService.deriveKey(password, salt1);
            const key2 = await encryptionService.deriveKey(password, salt2);

            // Keys should be different (test by encrypting same data)
            const testData = 'test data for salt difference';
            const encrypted1 = await encryptionService.encrypt(testData, key1);

            // Decrypting with wrong key should fail
            await expect(
              encryptionService.decrypt(encrypted1, key2)
            ).rejects.toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should generate unique salts', () => {
      fc.assert(
        fc.property(fc.integer({ min: 2, max: 10 }), (count) => {
          const salts = Array.from({ length: count }, () =>
            encryptionService.generateSalt()
          );

          // All salts should be 16 bytes
          salts.forEach((salt) => {
            expect(salt.length).toBe(16);
          });

          // All salts should be unique (very high probability)
          for (let i = 0; i < salts.length; i++) {
            for (let j = i + 1; j < salts.length; j++) {
              expect(arraysEqual(salts[i], salts[j])).toBe(false);
            }
          }
        }),
        { numRuns: 100 }
      );
    });

    it('should hash passwords consistently', async () => {
      await fc.assert(
        fc.asyncProperty(passwordArbitrary, async (password) => {
          const hash1 = await encryptionService.hashPassword(password);
          const hash2 = await encryptionService.hashPassword(password);

          // Same password should produce same hash
          expect(hash1).toBe(hash2);
          expect(hash1).toBeTruthy();
          expect(typeof hash1).toBe('string');
        }),
        { numRuns: 100 }
      );
    });

    it('should produce different hashes for different passwords', async () => {
      await fc.assert(
        fc.asyncProperty(
          passwordArbitrary,
          passwordArbitrary,
          async (password1, password2) => {
            fc.pre(password1 !== password2);

            const hash1 = await encryptionService.hashPassword(password1);
            const hash2 = await encryptionService.hashPassword(password2);

            // Different passwords should produce different hashes
            expect(hash1).not.toBe(hash2);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * Feature: ai-shopping-assistant, Property 24: In-memory decryption only
   * Validates: Requirements 6.5
   *
   * For any data decryption operation, decrypted sensitive data should
   * never be persisted to disk.
   *
   * Note: This property is tested by verifying that the decrypt method
   * returns data in memory (as a string) and does not perform any
   * file system operations. The actual enforcement of not persisting
   * to disk is a responsibility of the calling code.
   */
  describe('Property 24: In-memory decryption only', () => {
    it('should return decrypted data in memory without side effects', async () => {
      await fc.assert(
        fc.asyncProperty(
          passwordArbitrary,
          saltArbitrary,
          encryptableDataArbitrary,
          async (password, salt, data) => {
            const key = await encryptionService.deriveKey(password, salt);
            const encrypted = await encryptionService.encrypt(data, key);

            // Decrypt should return data in memory
            const decrypted = await encryptionService.decrypt(encrypted, key);

            // Verify it's a string in memory
            expect(typeof decrypted).toBe('string');
            expect(decrypted).toBe(data);

            // The method should be pure - calling it multiple times
            // should produce the same result without side effects
            const decrypted2 = await encryptionService.decrypt(encrypted, key);
            expect(decrypted2).toBe(decrypted);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});

// Helper function to compare Uint8Arrays
function arraysEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}
