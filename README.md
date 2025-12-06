# BasketBot

**Your Autonomous Grocery Shopping Assistant**

BasketBot is a privacy-first autonomous shopping agent that manages your grocery shopping through Amazon and Walmart integrations. It tracks household inventory, predicts when you'll run out of items using machine learning, and automatically builds shopping carts with your approval—all while keeping your data encrypted and processing everything on your device.

## Features

### 🏠 Smart Inventory Management
- Track groceries from multiple sources: receipt OCR, manual entry, or smart appliance APIs
- Real-time inventory dashboard showing what you have at home
- Automatic categorization and organization

### 🤖 ML-Powered Predictions
- Machine learning consumption forecasting using TensorFlow.js
- Predicts when items will run out based on your usage patterns
- Adapts to changing consumption habits over time
- Confidence scores and reasoning for every prediction

### 🛒 Intelligent Cart Building
- Automatically generates shopping carts when items run low
- Respects your budget with configurable spend caps
- Filters by your preferred vendors (Amazon, Walmart)
- Prioritizes urgent items when budget is tight

### ✅ User-Controlled Approval
- Review and approve every cart before purchase
- Modify carts during approval process
- Optional auto-approval for carts under a threshold
- Complete purchase history and tracking

### 🔒 Privacy-First Design
- All data encrypted before storage using Web Crypto API
- On-device OCR processing (no images sent to servers)
- Local-only ML training and predictions
- User-owned storage with IndexedDB
- Keys derived from your credentials, never stored in plaintext

### 📊 Complete Audit Trail
- Immutable log of all system actions
- Track every purchase, prediction, and inventory change
- Searchable and filterable history
- Full transparency into what the agent does

## Technology Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS
- **Storage**: IndexedDB with encryption (Web Crypto API)
- **Machine Learning**: TensorFlow.js (on-device)
- **OCR**: Tesseract.js (on-device)
- **Testing**: Vitest + fast-check (property-based testing)
- **Vendor APIs**: Amazon & Walmart sandbox environments

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- Modern browser with IndexedDB and Web Crypto API support

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd basketbot

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

### Environment Setup

Create a `.env.local` file for vendor API credentials:

```env
# Amazon Product Advertising API (Sandbox)
NEXT_PUBLIC_AMAZON_API_KEY=your_key_here
NEXT_PUBLIC_AMAZON_API_SECRET=your_secret_here

# Walmart Open API (Sandbox)
NEXT_PUBLIC_WALMART_API_KEY=your_key_here
```

## Project Structure

```
basketbot/
├── src/
│   ├── app/              # Next.js app router pages
│   │   ├── page.tsx      # Dashboard
│   │   ├── cart/         # Cart approval page
│   │   ├── inventory/    # Inventory management
│   │   └── settings/     # User settings
│   ├── components/       # React components
│   ├── services/         # Business logic services
│   │   ├── InventoryService.ts
│   │   ├── ConsumptionPredictor.ts
│   │   ├── CartBuilder.ts
│   │   ├── ApprovalWorkflow.ts
│   │   ├── VendorIntegration.ts
│   │   ├── AuditLogService.ts
│   │   ├── EncryptionService.ts
│   │   └── InputProcessor.ts
│   ├── types/            # TypeScript type definitions
│   ├── utils/            # Utility functions
│   └── test/             # Test utilities and generators
├── .kiro/
│   └── specs/            # Feature specifications
│       └── ai-shopping-assistant/
│           ├── requirements.md
│           ├── design.md
│           └── tasks.md
└── public/               # Static assets
```

## Development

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

### Testing Strategy

BasketBot uses a dual testing approach:

- **Unit Tests**: Verify specific examples and edge cases
- **Property-Based Tests**: Verify universal properties across randomly generated inputs using fast-check

All 37 correctness properties from the design document are implemented as property-based tests, each running 100+ iterations.

### Code Quality

```bash
# Lint code
npm run lint

# Type check
npx tsc --noEmit
```

## Architecture

BasketBot follows a layered architecture:

1. **Presentation Layer**: Next.js React components
2. **Business Logic Layer**: TypeScript services (inventory, prediction, cart management)
3. **ML Layer**: TensorFlow.js for on-device predictions
4. **Data Layer**: Encrypted IndexedDB storage
5. **Integration Layer**: Vendor API adapters

All sensitive operations happen client-side. No backend server required.

## Key Concepts

### Inventory Tracking
Items can be added via:
- Receipt photo upload (OCR extraction)
- Manual entry through the UI
- Smart appliance API integration

### Consumption Prediction
The ML model learns your usage patterns and predicts:
- When each item will run out
- Optimal reorder timing
- Confidence levels for predictions

### Cart Building
When items run low, BasketBot:
1. Searches vendor catalogs for matching products
2. Applies your spend cap and vendor preferences
3. Prioritizes by urgency
4. Submits cart for your approval

### Approval Workflow
You control every purchase:
- Review cart contents and total cost
- Modify quantities or remove items
- Approve to complete purchase
- Reject with reason for audit trail

## Privacy & Security

- **Encryption**: AES-GCM encryption for all stored data
- **Key Management**: Keys derived from user credentials using PBKDF2
- **On-Device Processing**: OCR and ML run entirely in your browser
- **No Tracking**: No analytics, no telemetry, no external data sharing
- **User-Owned Data**: You control your data, stored locally in your browser

## Documentation

- [Requirements Document](.kiro/specs/ai-shopping-assistant/requirements.md) - User stories and acceptance criteria
- [Design Document](.kiro/specs/ai-shopping-assistant/design.md) - Architecture and correctness properties
- [Implementation Tasks](.kiro/specs/ai-shopping-assistant/tasks.md) - Development roadmap
- [Testing Guide](TESTING.md) - Testing approach and property-based testing

## Roadmap

Current status: MVP in development

Planned features:
- Multi-household support
- Recipe integration based on inventory
- Price tracking and deal alerts
- Mobile app with barcode scanning
- Voice commands for hands-free management
- Nutrition tracking
- Waste reduction alerts for expiring items

## Contributing

This project follows spec-driven development. See `.kiro/specs/ai-shopping-assistant/` for detailed requirements, design, and implementation tasks.

## License

[Your License Here]

## Hackathon Submission

This project is being submitted to the **Akedo Hackathon**.

## Acknowledgments

Built with Next.js, TensorFlow.js, and Tesseract.js. Designed for privacy, built for convenience.
