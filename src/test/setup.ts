// Test setup for Vitest
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock Web Crypto API for Node environment
if (typeof global.crypto === 'undefined') {
  const { webcrypto } = require('crypto');
  global.crypto = webcrypto as Crypto;
}

// Mock IndexedDB for testing
if (typeof global.indexedDB === 'undefined') {
  // Will be properly mocked in individual tests as needed
  global.indexedDB = {} as IDBFactory;
}
