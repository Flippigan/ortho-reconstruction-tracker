# Ortho Reconstruction Limit Tracker - Architecture Document

## 1. System Overview

The Ortho Reconstruction Limit Tracker is a browser-based TypeScript application designed to help plan and manage drone survey programs by tracking image usage, calculating mission costs, and providing aggregate reporting.

### Core Objectives
1. Track image usage against 150,000 annual allotment
2. Calculate per-mission and annual costs
3. Monitor aggregate flight time and costs
4. Identify when additional image packs are needed
5. Provide responsive UI for tablet field use
6. Support offline operation

## 2. Architectural Layers

### 2.1 Domain Model Layer (`/src/models`)

This layer contains the business logic and domain entities following OOP principles.

#### Class Hierarchy

```
┌─────────────────────────────────────────┐
│           DroneProgram                  │
│  (Main Controller)                      │
├─────────────────────────────────────────┤
│ - annualImageAllotment: number          │
│ - thermalCostPerImage: number           │
│ - nonThermalCostPerImage: number        │
│ - missions: SurveyMission[]             │
├─────────────────────────────────────────┤
│ + addMission(mission)                   │
│ + removeMission(id)                     │
│ + getRemainingImages()                  │
│ + getAggregates()                       │
│ + needsNewImagePacks()                  │
└─────────────────────────────────────────┘
         ▲
         │ manages
         │
┌─────────────────────────────────────────┐
│         SurveyMission                   │
│  (Individual Mission)                   │
├─────────────────────────────────────────┤
│ - id: string                            │
│ - frequency: FrequencyEnum              │
│ - squareFeetSurveyed: number            │
│ - timeToComplete: number (hours)        │
│ - createdDate: Date                     │
│ - imagePackages: ImagePackage[]         │
│ - desiredOutputs: OutputProduct[]       │
├─────────────────────────────────────────┤
│ + addPackage(package)                   │
│ + addOutput(product)                    │
│ + getTotalMissionCost()                 │
│ + getTotalMissionImages()               │
│ + getAnnualizedFlightTime()             │
│ + getAnnualizedImageCount()             │
│ + getAnnualizedCost()                   │
└─────────────────────────────────────────┘
    ▲        ▲
    │        │ contains
    │        │
    │   ┌────────────────────────────────┐
    │   │     ImagePackage (Abstract)    │
    │   ├────────────────────────────────┤
    │   │ - numberOfImages: number       │
    │   │ - costPerImage: number         │
    │   │ - packageType: string          │
    │   ├────────────────────────────────┤
    │   │ + calculateCost(): number      │
    │   │ + getPackageDetails(): object  │
    │   └────────────────────────────────┘
    │        ▲           ▲
    │        │           │
    │   ┌────┴──┐    ┌────┴──────────────┐
    │   │       │    │                   │
    │   │       │    │                   │
    │ ThermalIP  NonThermalIP        etc.
    │
    └──────────────────────────────────────┐
    │     OutputProduct (Abstract)         │
    ├─────────────────────────────────────┤
    │ - productName: string               │
    │ - storageLocation: string           │
    │ - estimatedFileSize?: number        │
    ├─────────────────────────────────────┤
    │ + getProductInfo(): object          │
    └─────────────────────────────────────┘
         ▲           ▲           ▲
         │           │           │
      Ortho       PointCloud    Mesh3D
```

#### APIE Principles Implementation

**Abstraction:**
```typescript
// ImagePackage.ts - Abstract base hides complexity
abstract class ImagePackage {
  protected numberOfImages: number;
  protected costPerImage: number;
  protected packageType: string;

  abstract calculateCost(): number;
  // Subclasses implement specific cost logic
}
```

**Polymorphism:**
```typescript
// Different package types, same interface
const packages: ImagePackage[] = [
  new ThermalImagePackage(100),
  new NonThermalImagePackage(500)
];

packages.forEach(pkg => {
  totalCost += pkg.calculateCost(); // Different implementations
});
```

**Inheritance:**
```typescript
// ThermalImagePackage extends ImagePackage
class ThermalImagePackage extends ImagePackage {
  constructor(numberOfImages: number) {
    super();
    this.costPerImage = 2.50; // Thermal-specific cost
    this.packageType = "Thermal";
  }

  calculateCost(): number {
    return this.numberOfImages * this.costPerImage;
  }
}
```

**Encapsulation:**
```typescript
// Public interface, hidden implementation
class SurveyMission {
  private imagePackages: ImagePackage[] = [];

  public addPackage(pkg: ImagePackage): void {
    this.imagePackages.push(pkg);
  }

  public getTotalMissionCost(): number {
    return this.imagePackages.reduce((sum, pkg) =>
      sum + pkg.calculateCost(), 0
    );
  }

  // Internal calculations hidden from caller
  private calculateFrequencyMultiplier(): number {
    // Implementation details
  }
}
```

### 2.2 Service Layer (`/src/services`)

Services handle business operations and cross-cutting concerns.

#### StorageService
**Responsibility**: Persist and retrieve data from localStorage
```
write(key, data) → JSON serialization → localStorage
read(key) → localStorage → JSON deserialization → objects
```

**Key Methods:**
- `saveMission(mission): void`
- `getMissions(): SurveyMission[]`
- `deleteMission(id): void`
- `saveDroneProgram(program): void`
- `loadDroneProgram(): DroneProgram | null`

#### CostCalculationService
**Responsibility**: Calculate costs and aggregates
```
Input: SurveyMission[] + pricing rules
Process: Sum costs, apply frequency multipliers
Output: Aggregates (total cost, images, flight time)
```

**Key Methods:**
- `calculateMissionCost(mission): number`
- `calculateAnnualizedValues(mission): { cost, images, flightTime }`
- `calculateAggregates(missions): AggregateData`
- `getRemainingImages(missions): number`

#### ValidationService
**Responsibility**: Validate user inputs and data integrity
```
Input: Raw user input
Process: Type checks, range validation, business rules
Output: ValidationResult { isValid, errors[] }
```

**Key Methods:**
- `validateMissionInput(input): ValidationResult`
- `validatePackageInput(input): ValidationResult`
- `validateAllotmentSufficiency(missions): boolean`

### 2.3 UI Layer (`/src/ui`)

The presentation layer handles user interaction and display.

#### Component Architecture

```
┌────────────────────────────────┐
│          App (Root)            │
│    - Initializes router        │
│    - Loads DroneProgram        │
└────────────────────────────────┘
         │
    ┌────┴────────────┐
    │                 │
┌───▼─────────┐  ┌───▼─────────┐
│  Dashboard  │  │ MissionForm  │
├─────────────┤  ├─────────────┤
│- Aggregate  │  │- Form fields│
│- Capacity   │  │- Validation │
│- History    │  │- Submit     │
└─────────────┘  └─────────────┘
```

#### Key Components

**Dashboard.ts**
- Loads and displays all mission data
- Manages tab switching (Summary, History)
- Handles mission selection/editing/deletion

**MissionForm.ts**
- Collects mission input
- Multi-step form or single form with sections
- Real-time validation feedback
- Image package selection UI

**AggregateDisplay.ts**
- Displays yearly totals
- Cost breakdown
- Flight time summary

**CapacityGauge.ts**
- Visual progress bar/circle
- Remaining images vs. allotment
- Warning states

**MissionHistory.ts**
- Sortable/filterable mission list
- Quick mission details
- Edit/delete actions

### 2.4 Type System (`/src/types`)

#### Key Enums
```typescript
enum FrequencyEnum {
  DAILY = "daily",
  WEEKLY = "weekly",
  MONTHLY = "monthly"
}

enum OutputTypeEnum {
  ORTHOMOSAIC = "orthomosaic",
  POINT_CLOUD = "pointcloud",
  MESH_3D = "mesh3d"
}
```

#### Key Interfaces
```typescript
interface IMission {
  id: string;
  frequency: FrequencyEnum;
  squareFeetSurveyed: number;
  // ...
}

interface IAggregateData {
  totalCost: number;
  totalImages: number;
  totalFlightTime: number;
  remainingImages: number;
}
```

### 2.5 Styling System (`/src/styles`)

#### CSS Architecture (BEM + Utilities)

**base.css**: Foundation
- CSS resets
- Typography (fonts, sizes, weights)
- Color palette
- Spacing scale

**variables.css**: Design tokens
```css
:root {
  --color-primary: #0066cc;
  --color-success: #10b981;
  --color-danger: #ef4444;
  --spacing-unit: 0.5rem;
  --breakpoint-tablet: 768px;
  --breakpoint-desktop: 1024px;
}
```

**components.css**: Component styles
- `.form-group`, `.form-control`
- `.card`, `.card__header`, `.card__body`
- `.button`, `.button--primary`, `.button--danger`
- `.table`, `.table__row`, `.table__cell`

**responsive.css**: Breakpoints
```css
/* Mobile-first */
.dashboard { grid-template-columns: 1fr; }

@media (min-width: 768px) {
  .dashboard { grid-template-columns: 1fr 1fr; }
}

@media (min-width: 1024px) {
  .dashboard { grid-template-columns: 1fr 1fr 1fr; }
}
```

**theme.css**: Theme customization
- Light/dark mode styles
- High contrast mode support

## 3. Data Flow Patterns

### 3.1 Creating a Mission

```
User Input (MissionForm)
    ↓
ValidationService.validateMissionInput()
    ↓ [Valid]
Create SurveyMission object
    ↓
Add ImagePackage objects
    ↓
Add OutputProduct objects
    ↓
DroneProgram.addMission(mission)
    ↓
CostCalculationService.calculateAggregates()
    ↓
StorageService.saveMission()
    ↓
Update Dashboard UI
```

### 3.2 Loading Application State

```
App.initialize()
    ↓
StorageService.loadDroneProgram()
    ↓ [Found]
Deserialize from JSON
    ↓
Reconstruct objects (DroneProgram, SurveyMission[], packages, outputs)
    ↓ [Not found]
Create default DroneProgram
    ↓
Initialize UI with data
```

### 3.3 Calculating Aggregates

```
DroneProgram.getAggregates()
    ↓
For each mission:
    ├─ mission.getTotalMissionCost()
    ├─ mission.getTotalMissionImages()
    ├─ mission.getAnnualizedFlightTime()
    └─ mission.getAnnualizedImageCount()
    ↓
CostCalculationService.sum all values
    ↓
Calculate remaining images
    ↓
Return AggregateData object
```

## 4. Persistence Strategy

### 4.1 localStorage Structure

```json
{
  "droneProgram": {
    "annualImageAllotment": 150000,
    "thermalCostPerImage": 2.50,
    "nonThermalCostPerImage": 1.25,
    "missions": [
      {
        "id": "mission-001",
        "frequency": "weekly",
        "squareFeetSurveyed": 5000,
        "timeToComplete": 2.5,
        "createdDate": "2025-12-02T...",
        "imagePackages": [
          {
            "type": "thermal",
            "numberOfImages": 150,
            "costPerImage": 2.50
          },
          {
            "type": "nonthermal",
            "numberOfImages": 500,
            "costPerImage": 1.25
          }
        ],
        "desiredOutputs": [
          { "type": "orthomosaic" },
          { "type": "pointcloud" }
        ]
      }
    ]
  }
}
```

### 4.2 Serialization/Deserialization

**Serialization** (Object → JSON):
- Use JSON.stringify() with custom replacer if needed
- Flatten nested objects for storage

**Deserialization** (JSON → Object):
- Parse JSON with JSON.parse()
- Reconstruct class instances from plain objects
- Validate data integrity

## 5. Responsive Design Strategy

### 5.1 Breakpoints

| Device | Width | Layouts |
|--------|-------|---------|
| Mobile | < 768px | Single column, stacked cards |
| Tablet | 768-1024px | Two columns, accessible spacing |
| Desktop | > 1024px | Three+ columns, full dashboard |

### 5.2 Touch-Friendly Design

- Minimum touch target: 44x44px
- Adequate spacing between interactive elements
- Large form inputs for finger input
- Responsive font sizes (readable on tablets)

### 5.3 Offline Capability

**manifest.json**:
```json
{
  "name": "Ortho Reconstruction Limit Tracker",
  "short_name": "Ortho Tracker",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#0066cc",
  "icons": [...],
  "screenshots": [...]
}
```

**Local-First Architecture**:
- All data stored in localStorage
- No required network calls
- Service worker caches static assets (optional, future enhancement)
- Works completely offline after initial load

## 6. Class Responsibilities

### DroneProgram
```typescript
class DroneProgram {
  // Central controller for the entire application
  // Owns: annual settings, mission list
  // Responsible for: mission management, aggregate calculations
  // Works with: SurveyMission, CostCalculationService
}
```

### SurveyMission
```typescript
class SurveyMission {
  // Represents single survey event
  // Owns: mission parameters, image packages, output products
  // Responsible for: mission-level calculations
  // Works with: ImagePackage, OutputProduct
}
```

### ImagePackage (Abstract)
```typescript
abstract class ImagePackage {
  // Define common interface for image package types
  // Subclasses must: implement calculateCost()
  // Provides: cost calculation contract
}
```

### ThermalImagePackage / NonThermalImagePackage
```typescript
class ThermalImagePackage extends ImagePackage {
  // Thermal imaging specific logic
  // Owns: thermal-specific cost per image
  // Responsible for: thermal cost calculations
}
```

### OutputProduct (Abstract)
```typescript
abstract class OutputProduct {
  // Define common interface for output types
  // Subclasses must: implement getProductInfo()
  // Provides: output product contract
}
```

### Orthomosaic / PointCloud / Mesh3D
```typescript
class Orthomosaic extends OutputProduct {
  // Specific output product implementation
  // Owns: output-specific metadata
}
```

## 7. Error Handling

### Validation Strategy
```
User Input → ValidationService → Error Messages
```

**Types of Validation:**
- Type validation (number, string, enum)
- Range validation (> 0, < limit)
- Business rule validation (at least one output selected)
- Data consistency validation (orphaned references)

### Error Display
- Form field-level error messages
- Toast notifications for operation feedback
- Modal dialogs for critical errors
- Console logs for debugging (development)

## 8. Testing Strategy

### Unit Tests (`/tests/unit/models`)
- Individual class behavior
- Cost calculations
- Frequency multipliers
- Edge cases (zero values, maxes)

### Unit Tests (`/tests/unit/services`)
- Service method behavior in isolation
- Input validation
- Data transformation
- Error conditions

### Integration Tests (`/tests/integration`)
- Full mission creation workflow
- Dashboard update flow
- Data persistence and loading
- Complex multi-mission scenarios

### Test Tools
- **Framework**: Jest
- **Assertion**: Built-in Jest matchers
- **Mocking**: Jest mocks for dependencies
- **Coverage**: Aim for >80% coverage

## 9. Performance Considerations

### Client-Side Optimization
- Use TypeScript for early error detection
- Lazy load components if app grows
- Debounce form input validation
- Memoize expensive calculations
- Limit DOM updates (React if refactored)

### Data Structure
- Keep missions array reasonable size (< 1000)
- Index missions by ID for quick lookup
- Batch calculations for aggregates

### Browser Optimization
- Use CSS Grid/Flexbox over floats
- Minimize reflows/repaints
- Optimize images in public/assets
- Minimize CSS/JS bundle size

## 10. Security Considerations

### Data Protection
- All data stored locally (user controlled)
- No sensitive data transmission
- No backend authentication needed
- Content Security Policy headers (if served from server)

### Input Sanitization
- Validate all user inputs
- Sanitize HTML/XSS prevention (if displaying user content)
- Type safety through TypeScript

### Privacy
- User data never leaves device
- No tracking or analytics
- Transparent data storage

## 11. Future Enhancement Points

### Phase 2 Features
1. **Export Reports**
   - PDF generation with charts
   - Excel export for budget review
   - Print-friendly dashboard

2. **Multi-Year Tracking**
   - Year selector on dashboard
   - Trend analysis and forecasting
   - Historical comparison

3. **Advanced Filtering**
   - Filter by date range
   - Filter by output type
   - Custom saved views

### Phase 3 Features
1. **Integration Points**
   - API connection for cost updates
   - Drone flight planning software integration
   - Weather API for planning

2. **Collaboration**
   - Team/project organization
   - Mission sharing
   - Approval workflows

3. **Analytics**
   - Cost per square foot analysis
   - Efficiency metrics
   - Predictive capacity planning

## 12. Deployment

### Development
```bash
npm install
npm run dev          # Webpack dev server with HMR
npm run test         # Jest test suite
```

### Production
```bash
npm run build        # Webpack builds to /dist/
# Serve /dist/ + /public/ from static host
# Enable gzip compression
# Set cache headers for versioned assets
```

### Hosting Options
- Static site hosting (Netlify, Vercel, GitHub Pages)
- CDN for global distribution
- Service worker for offline support

## 13. Summary

This architecture provides:
- **Clean Separation**: Models, Services, UI, Types clearly separated
- **Scalability**: Easy to add new image package types or output products
- **Testability**: Each layer independently testable
- **Maintainability**: Clear responsibilities and interfaces
- **Offline-First**: Works without network connection
- **Type Safety**: Full TypeScript with no `any` types
- **Responsive**: Works on mobile, tablet, desktop
- **Performance**: Efficient calculations and UI updates
