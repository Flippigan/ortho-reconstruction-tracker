# Ortho Reconstruction Limit Tracker - File Structure

## Root Directory Structure

```
/workspace/
├── .claude/
│   └── CLAUDE.md (Project instructions)
├── .devcontainer/
│   └── (Development container config)
├── src/
│   ├── models/
│   │   ├── abstract/
│   │   │   ├── ImagePackage.ts
│   │   │   └── OutputProduct.ts
│   │   ├── packages/
│   │   │   ├── ThermalImagePackage.ts
│   │   │   └── NonThermalImagePackage.ts
│   │   ├── outputs/
│   │   │   ├── Orthomosaic.ts
│   │   │   ├── PointCloud.ts
│   │   │   └── Mesh3D.ts
│   │   ├── SurveyMission.ts
│   │   └── DroneProgram.ts
│   ├── services/
│   │   ├── StorageService.ts
│   │   ├── CostCalculationService.ts
│   │   └── ValidationService.ts
│   ├── types/
│   │   ├── enums.ts
│   │   └── interfaces.ts
│   ├── ui/
│   │   ├── components/
│   │   │   ├── forms/
│   │   │   │   ├── MissionForm.ts
│   │   │   │   └── MissionFormValidator.ts
│   │   │   ├── dashboard/
│   │   │   │   ├── Dashboard.ts
│   │   │   │   ├── AggregateDisplay.ts
│   │   │   │   ├── MissionHistory.ts
│   │   │   │   └── CapacityGauge.ts
│   │   │   ├── mission/
│   │   │   │   ├── MissionDetail.ts
│   │   │   │   └── MissionSummary.ts
│   │   │   └── common/
│   │   │       ├── Navigation.ts
│   │   │       ├── Modal.ts
│   │   │       └── ConfirmDialog.ts
│   │   ├── App.ts
│   │   ├── Router.ts
│   │   └── PageManager.ts
│   ├── styles/
│   │   ├── base.css
│   │   ├── components.css
│   │   ├── responsive.css
│   │   ├── variables.css
│   │   └── theme.css
│   ├── utils/
│   │   ├── DateUtils.ts
│   │   ├── FormatUtils.ts
│   │   ├── DOMUtils.ts
│   │   └── StorageUtils.ts
│   ├── index.ts
│   └── main.css
├── public/
│   ├── index.html
│   ├── manifest.json
│   └── assets/
│       ├── icons/
│       └── images/
├── tests/
│   ├── unit/
│   │   ├── models/
│   │   │   ├── DroneProgram.test.ts
│   │   │   ├── SurveyMission.test.ts
│   │   │   ├── ThermalImagePackage.test.ts
│   │   │   ├── NonThermalImagePackage.test.ts
│   │   │   └── OutputProducts.test.ts
│   │   └── services/
│   │       ├── StorageService.test.ts
│   │       ├── CostCalculationService.test.ts
│   │       └── ValidationService.test.ts
│   ├── integration/
│   │   ├── MissionWorkflow.test.ts
│   │   └── DashboardIntegration.test.ts
│   └── setup.ts
├── build/
│   └── (Compiled output)
├── dist/
│   └── (Distribution/bundled output)
├── .gitignore
├── package.json
├── tsconfig.json
├── webpack.config.js
├── jest.config.js
├── README.md
└── ARCHITECTURE.md
```

## File Purpose Guide

### Source Files (`/src`)

#### Models Layer (`/src/models`)

**Abstract Classes:**
- `ImagePackage.ts` - Base class defining interface for all image packages
- `OutputProduct.ts` - Base class for all output product types

**Concrete Image Packages:**
- `ThermalImagePackage.ts` - Thermal imaging implementation (inherits ImagePackage)
- `NonThermalImagePackage.ts` - RGB imaging implementation (inherits ImagePackage)

**Concrete Output Products:**
- `Orthomosaic.ts` - Orthomosaic output (inherits OutputProduct)
- `PointCloud.ts` - Point cloud output (inherits OutputProduct)
- `Mesh3D.ts` - 3D mesh output (inherits OutputProduct)

**Domain Models:**
- `SurveyMission.ts` - Represents individual drone survey mission
- `DroneProgram.ts` - Main controller managing all missions and aggregates

#### Services Layer (`/src/services`)

- `StorageService.ts` - Handles localStorage persistence and data retrieval
- `CostCalculationService.ts` - Business logic for cost calculations and aggregations
- `ValidationService.ts` - Input validation and error handling

#### Types & Enums (`/src/types`)

- `enums.ts` - FrequencyEnum, OutputTypeEnum, etc.
- `interfaces.ts` - TypeScript interfaces for type safety

#### UI Layer (`/src/ui`)

**Page Components:**
- `App.ts` - Main application component
- `Router.ts` - Client-side routing logic
- `PageManager.ts` - Page lifecycle management

**Form Components:**
- `MissionForm.ts` - Mission input form UI
- `MissionFormValidator.ts` - Client-side form validation

**Dashboard Components:**
- `Dashboard.ts` - Main dashboard page container
- `AggregateDisplay.ts` - Yearly aggregates display
- `MissionHistory.ts` - Mission list and filtering
- `CapacityGauge.ts` - Visual progress indicator for image allotment

**Mission Detail Components:**
- `MissionDetail.ts` - Full mission details view
- `MissionSummary.ts` - Compact mission summary card

**Common Components:**
- `Navigation.ts` - Navigation bar/menu
- `Modal.ts` - Generic modal dialog
- `ConfirmDialog.ts` - Confirmation dialog for delete actions

#### Styles (`/src/styles`)

- `base.css` - Base styling, typography, resets
- `components.css` - Component-specific styles
- `responsive.css` - Responsive design breakpoints (mobile, tablet, desktop)
- `variables.css` - CSS custom properties (colors, spacing, fonts)
- `theme.css` - Theme-specific styling

#### Utilities (`/src/utils`)

- `DateUtils.ts` - Date manipulation and formatting
- `FormatUtils.ts` - Currency, number, and time formatting
- `DOMUtils.ts` - DOM manipulation helpers
- `StorageUtils.ts` - LocalStorage wrapper utilities

### Public Assets (`/public`)

- `index.html` - Main HTML entry point
- `manifest.json` - PWA manifest for offline capability
- `assets/icons/` - Application icons and favicons
- `assets/images/` - Static images and illustrations

### Tests (`/tests`)

**Unit Tests:**
- Model tests for each class
- Service tests for business logic

**Integration Tests:**
- End-to-end workflow tests
- Dashboard functionality tests

### Configuration Files

- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `webpack.config.js` - Module bundling configuration
- `jest.config.js` - Testing framework configuration
- `.gitignore` - Git ignore rules
- `README.md` - Project documentation
- `ARCHITECTURE.md` - Detailed architecture documentation

## Key Architecture Decisions

### 1. Layered Architecture
- **Models**: Domain objects (business logic)
- **Services**: Business operations and calculations
- **UI**: User interface and interactions
- **Utils**: Cross-cutting utilities

### 2. OOP Design (APIE)
- **Abstraction**: ImagePackage and OutputProduct are abstract base classes
- **Polymorphism**: Image package types and output products handled uniformly
- **Inheritance**: Concrete classes extend abstract bases
- **Encapsulation**: Internal complexity hidden; clean public interfaces

### 3. Data Persistence
- **localStorage**: Store missions, settings, and user preferences
- **JSON serialization**: Serialize models for storage
- **Version migration**: Support schema evolution

### 4. Responsive Design
- **Mobile-first**: Base styles for mobile, enhanced for larger screens
- **CSS Grid/Flexbox**: Flexible layouts for tablets and desktops
- **Breakpoints**: Mobile (<768px), Tablet (768-1024px), Desktop (>1024px)

### 5. Offline Capability
- **PWA Manifest**: Enable app installation
- **Service Worker**: Cache static assets
- **localStorage**: All data persists locally
- **No external dependencies**: Calculations work offline

### 6. Type Safety
- **TypeScript**: Full type coverage
- **Interfaces & Enums**: Clear contracts
- **No 'any' types**: Strict mode enabled

## Class Relationships

```
DroneProgram (main controller)
├── missions: SurveyMission[]
│   ├── imagePackages: ImagePackage[]
│   │   ├── ThermalImagePackage
│   │   └── NonThermalImagePackage
│   └── desiredOutputs: OutputProduct[]
│       ├── Orthomosaic
│       ├── PointCloud
│       └── Mesh3D
└── Calculations:
    ├── CostCalculationService
    └── ValidationService

UI Layer
├── Dashboard (main view)
│   ├── AggregateDisplay
│   ├── CapacityGauge
│   ├── MissionHistory
│   └── MissionSummary[]
├── MissionForm (create/edit)
└── MissionDetail (view)

Services
├── StorageService (persistence)
├── CostCalculationService (business logic)
└── ValidationService (input validation)
```

## Data Flow

```
User Input
   ↓
MissionForm (UI)
   ↓
ValidationService (validate)
   ↓
SurveyMission + ImagePackage + OutputProduct (models)
   ↓
DroneProgram.addMission() (controller)
   ↓
CostCalculationService.calculateAggregates() (business logic)
   ↓
StorageService.saveMission() (persistence)
   ↓
Dashboard (UI update)
```

## Deployment Structure

- **Development**: Run with webpack dev server
- **Production**: Webpack builds to `/dist/`
- **Static Hosting**: Serve `/dist/` + `/public/` from static host
- **PWA**: `manifest.json` enables offline installation

## Key Features by File

| Feature | Primary Files |
|---------|---------------|
| Mission Creation | MissionForm.ts, SurveyMission.ts, ValidationService.ts |
| Cost Calculation | CostCalculationService.ts, ImagePackage subclasses |
| Image Tracking | DroneProgram.ts, CostCalculationService.ts |
| Dashboard Display | Dashboard.ts, AggregateDisplay.ts, CapacityGauge.ts |
| Mission History | MissionHistory.ts, StorageService.ts |
| Data Persistence | StorageService.ts, StorageUtils.ts, manifest.json |
| Responsive UI | All CSS files, responsive breakpoints |
| Offline Support | manifest.json, service-worker (if added), localStorage |
