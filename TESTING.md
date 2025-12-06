# Testing Guide for Akedo Shopping Assistant

## Overview

This project uses a dual testing approach combining unit tests and property-based tests to ensure comprehensive correctness validation.

## Testing Stack

- **Test Framework**: Vitest
- **Property-Based Testing**: fast-check
- **React Testing**: @testing-library/react
- **Coverage**: @vitest/coverage-v8

## Test Commands

```bash
# Run all tests once
npm test

# Run tests in watch mode (for development)
npm run test:watch

# Run tests with interactive UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

## Testing Philosophy

### Unit Tests
Unit tests verify specific examples and edge cases:
- Test concrete scenarios with known inputs/outputs
- Validate error handling and boundary conditions
- Test integration between components
- Quick to write and understand

### Property-Based Tests (PBT)
Property tests verify universal properties across random inputs:
- Test properties that should hold for ALL valid inputs
- Automatically discover edge cases through randomization
- Each test runs 100+ iterations with different inputs
- Catch bugs that unit tests might miss

**Both approaches are complementary and essential for correctness.**

## Property-Based Testing with fast-check

### What is Property-Based Testing?

Instead of testing specific examples, PBT tests universal properties:

```typescript
// Unit test - specific example
it('should add item to cart', () => {
  const cart = { items: [], totalCost: 0 };
  addItem(cart, { name: 'Milk', price: 3.99 });
  expect(cart.items.length).toBe(1);
});

// Property test - universal property
it('should never exceed spend cap for any cart', () => {
  fc.assert(
    fc.property(
      fc.array(inventoryItemArbitrary),
      fc.double({ min: 10, max: 1000 }),
      async (items, spendCap) => {
        const cart = await cartBuilder.buildCart(items, { maxSpend: spendCap });
        expect(cart.totalCost).toBeLessThanOrEqual(spendCap);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Using Generators

The project includes pre-built generators in `src/test/generators.ts`:

```typescript
import { inventoryItemArbitrary, shoppingCartArbitrary } from '@/test/generators';

// Generate random inventory items
fc.assert(
  fc.property(inventoryItemArbitrary, (item) => {
    // Test property with random item
    expect(item.quantity).toBeGreaterThanOrEqual(0);
  })
);
```

### Available Generators

- `inventoryItemArbitrary` - Random inventory items
- `productArbitrary` - Random products
- `cartItemArbitrary` - Random cart items
- `shoppingCartArbitrary` - Random shopping carts
- `auditActionArbitrary` - Random audit actions
- `consumptionHistoryArbitrary` - Random consumption data
- `userSettingsArbitrary` - Random user settings
- `predictionResultArbitrary` - Random predictions

### Writing Property Tests

1. **Identify the property**: What should ALWAYS be true?
2. **Choose generators**: What inputs do you need?
3. **Write the test**: Assert the property holds
4. **Tag the test**: Reference the design document property

Example:

```typescript
// Feature: ai-shopping-assistant, Property 10: Spend cap enforcement
it('should enforce spend cap for all carts', () => {
  fc.assert(
    fc.property(
      fc.array(inventoryItemArbitrary),
      fc.double({ min: 10, max: 1000 }),
      async (items, spendCap) => {
        const constraints = { maxSpend: spendCap, allowedVendors: ['amazon'] };
        const cart = await cartBuilder.buildCart(items, constraints);
        expect(cart.totalCost).toBeLessThanOrEqual(spendCap);
      }
    ),
    { numRuns: 100 }
  );
});
```

## Test Organization

### File Naming
- Unit tests: `*.test.ts` or `*.test.tsx`
- Property tests: Can be in same files or separate `*.property.test.ts`

### Test Location
- Co-locate tests with source files when possible
- Service tests: `src/services/*.test.ts`
- Component tests: `src/components/*.test.tsx`
- Integration tests: `src/test/integration/*.test.ts`

## Coverage Goals

- **Core Services**: 80%+ coverage
- **Business Logic**: 90%+ coverage
- **UI Components**: 70%+ coverage
- **Property Tests**: All 37 correctness properties implemented

## Debugging Tests

### Run specific test file
```bash
npx vitest src/services/InventoryService.test.ts
```

### Run tests matching pattern
```bash
npx vitest -t "encryption"
```

### Debug in VS Code
Add breakpoints and use the Vitest extension for debugging.

## Best Practices

1. **Write tests as you implement**: Don't leave testing for the end
2. **Test behavior, not implementation**: Focus on what, not how
3. **Use realistic data**: Avoid mocks when possible
4. **Keep tests simple**: One assertion per test when possible
5. **Name tests clearly**: Describe what is being tested
6. **Run tests frequently**: Catch issues early
7. **Review failing tests**: They often reveal real bugs

## Property Test Configuration

Default configuration in tests:
- `numRuns: 100` - Run each property 100 times
- Generators constrained to valid input ranges
- Edge cases included in generator distributions

## Continuous Integration

Tests run automatically on:
- Every commit (pre-commit hook)
- Pull requests
- Main branch merges

All tests must pass before merging.

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [fast-check Documentation](https://fast-check.dev/)
- [Testing Library](https://testing-library.com/)
- [Property-Based Testing Guide](https://fast-check.dev/docs/introduction/)
