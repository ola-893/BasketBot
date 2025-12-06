// Encryption Service - handles data encryption and key management
import type { IEncryptionService } from './interfaces';
import type { EncryptedData } from '@/types';

export class EncryptionService implements IEncryptionService {
  private readonly PBKDF2_ITERATIONS = 100000;
  private readonly KEY_LENGTH = 256;
  private readonly SALT_LENGTH = 16;
  private readonly IV_LENGTH = 12;

  /**
   * Encrypts data using AES-GCM with the provided key
   * @param data - Plain text data to encrypt
   * @param key - CryptoKey for encryption
   * @returns EncryptedData containing ciphertext, IV, and salt
   */
  async encrypt(data: string, key: CryptoKey): Promise<EncryptedData> {
    // Generate a random initialization vector
    const iv = crypto.getRandomValues(new Uint8Array(this.IV_LENGTH));
    
    // Convert string to ArrayBuffer
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);

    // Encrypt the data
    const encryptedBuffer = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      dataBuffer
    );

    // Convert to base64 for storage
    const ciphertext = this.arrayBufferToBase64(encryptedBuffer);
    const ivBase64 = this.arrayBufferToBase64(iv);

    return {
      ciphertext,
      iv: ivBase64,
      salt: '', // Salt is stored separately in user settings
    };
  }

  /**
   * Decrypts data using AES-GCM with the provided key
   * @param encryptedData - EncryptedData containing ciphertext and IV
   * @param key - CryptoKey for decryption
   * @returns Decrypted plain text string
   */
  async decrypt(
    encryptedData: EncryptedData,
    key: CryptoKey
  ): Promise<string> {
    // Convert base64 back to ArrayBuffer
    const ciphertext = this.base64ToArrayBuffer(encryptedData.ciphertext);
    const iv = this.base64ToArrayBuffer(encryptedData.iv);

    // Decrypt the data
    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      ciphertext
    );

    // Convert ArrayBuffer back to string
    const decoder = new TextDecoder();
    return decoder.decode(decryptedBuffer);
  }

  /**
   * Derives a cryptographic key from a password using PBKDF2
   * @param password - User password
   * @param salt - Salt for key derivation
   * @returns CryptoKey that can be used for encryption/decryption
   */
  async deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
    // Import the password as a key
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);

    const passwordKey = await crypto.subtle.importKey(
      'raw',
      passwordBuffer,
      'PBKDF2',
      false,
      ['deriveBits', 'deriveKey']
    );

    // Derive the actual encryption key using PBKDF2
    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: this.PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      passwordKey,
      {
        name: 'AES-GCM',
        length: this.KEY_LENGTH,
      },
      false, // Key is not extractable
      ['encrypt', 'decrypt']
    );

    return key;
  }

  /**
   * Generates a random salt for key derivation
   * @returns Uint8Array containing random salt
   */
  generateSalt(): Uint8Array {
    return crypto.getRandomValues(new Uint8Array(this.SALT_LENGTH));
  }

  /**
   * Hashes a password using SHA-256
   * @param password - Password to hash
   * @returns Base64-encoded hash
   */
  async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);

    const hashBuffer = await crypto.subtle.digest('SHA-256', passwordBuffer);

    return this.arrayBufferToBase64(hashBuffer);
  }

  /**
   * Converts ArrayBuffer to base64 string
   */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Converts base64 string to ArrayBuffer
   */
  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }
}
