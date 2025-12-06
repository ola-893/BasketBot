# Akedo Shopping Assistant - Source Code Structure

## Overview

This directory contains the source code for Akedo, a privacy-first autonomous grocery shopping assistant.

## Directory Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── cart/              # Shopping cart approval page
│   ├── inventory/         # Inventory management page
│   ├── settings/          # User settings page
│   └── page.tsx           # Dashboard (home page)
├── components/            # React components
│   └── Sidebar.tsx        # Navigation sidebar
├── services/              # Business logic services
│   ├── InventoryService.ts       # Inventory management
│   ├── EncryptionService.ts      # Data encryption
│   ├── StorageService.ts         # IndexedDB storage
│   ├── AuditLogService.ts        # Audit logging
│   ├── InputProcessor.ts         # OCR and input handling
│   ├── ConsumptionPredictor.ts   # ML-based predictions
│   ├── CartBuilder.ts            # Shopping cart generation
│   ├── ApprovalWorkflow.ts       # Cart approval process
│   ├── VendorIntegration.ts      # Amazon/Walmart APIs
│   ├── interfaces.ts             # Service interfaces
│   └── index.ts                  # Service exports
├── types/                 # TypeScript type definitions
│   └── index.ts          # All data models and types
├── utils/                 # Utility functions
│   └── index.ts          # Helper functions
├── constants/             # Application constants
│   └── index.ts          # Configuration values
└── test/                  # Testing utilities
    ├── setup.ts          # Vitest configuration
    ├── setup.test.ts     # Setup verification tests
    └── generators.ts     # fast-check generators for PBT
```

## Key Files

### Types (`src/types/index.ts`)
Contains all TypeScript interfaces and types:
- `InventoryItem` - Grocery item data model
- `ShoppingCart` - Shopping cart structure
- `PredictionResult` - ML prediction output
- `AuditAction` - Audit log entry
- `UserSettings` - User preferences
- And many more...

### Services (`src/services/`)
Business logic layer with clear interfaces:
- Each service implements a corresponding interface
- Services are independent and composable
- All services use async/await patterns
- Error handling via `ErrorResult<T>` type

### Test Generators (`src/test/generators.ts`)
Property-based testing generators using fast-check:
- `inventoryItemArbitrary` - Generate random inventory items
- `shoppingCartArbitrary` - Generate random shopping carts
- `auditActionArbitrary` - Generate random audit actions
- And more for comprehensive property testing

## Testing

### Running Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### Test Structure

- Unit tests: Test specific functionality with concrete examples
- Property tests: Test universal properties across random inputs
- Both approaches are complementary and provide comprehensive coverage

## Development Workflow

1. **Types First**: Define data models in `src/types/`
2. **Interfaces**: Define service contracts in `src/services/interfaces.ts`
3. **Implementation**: Implement services following interfaces
4. **Testing**: Write both unit and property-based tests
5. **Integration**: Wire services together in components

## Next Steps

Follow the implementation plan in `.kiro/specs/ai-shopping-assistant/tasks.md` to build out each service incrementally.
