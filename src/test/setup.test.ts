// Test to verify Vitest and fast-check setup
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { inventoryItemArbitrary, vendorArbitrary } from './generators';

describe('Test Setup Verification', () => {
  it('should run basic vitest tests', () => {
    expect(true).toBe(true);
  });

  it('should generate valid inventory items with fast-check', () => {
    fc.assert(
      fc.property(inventoryItemArbitrary, (item) => {
        expect(item).toBeDefined();
        expect(item.id).toBeDefined();
        expect(item.name).toBeDefined();
        expect(item.quantity).toBeGreaterThanOrEqual(0);
        return true;
      }),
      { numRuns: 10 }
    );
  });

  it('should generate valid vendors', () => {
    fc.assert(
      fc.property(vendorArbitrary, (vendor) => {
        expect(['amazon', 'walmart']).toContain(vendor);
        return true;
      }),
      { numRuns: 10 }
    );
  });
});
