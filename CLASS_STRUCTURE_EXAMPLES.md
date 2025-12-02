# Class Structure Examples - Exact Implementation Templates

This document provides detailed TypeScript templates for the exact implementation of each class file.

## Domain Models

### 1. ImagePackage.ts (Abstract Base Class)

**Location**: `/src/models/abstract/ImagePackage.ts`

```typescript
/**
 * Abstract base class for all image package types.
 * Defines the interface that all image packages must implement.
 * Encapsulates image-related properties and cost calculations.
 */
export abstract class ImagePackage {
  protected numberOfImages: number;
  protected costPerImage: number;
  protected packageType: string;

  /**
   * Initialize image package with number of images.
   * Subclasses must set costPerImage and packageType.
   */
  constructor(numberOfImages: number) {
    this.numberOfImages = numberOfImages;
  }

  /**
   * Calculate total cost for this package.
   * Polymorphic method - each subclass provides specific implementation.
   */
  abstract calculateCost(): number;

  /**
   * Get detailed information about this package.
   */
  abstract getPackageDetails(): object;

  // Getters for encapsulated properties
  public getNumberOfImages(): number {
    return this.numberOfImages;
  }

  public getCostPerImage(): number {
    return this.costPerImage;
  }

  public getPackageType(): string {
    return this.packageType;
  }

  /**
   * Serialize to JSON-compatible object for storage.
   */
  public toJSON(): object {
    return {
      type: this.packageType,
      numberOfImages: this.numberOfImages,
      costPerImage: this.costPerImage
    };
  }
}
```

### 2. ThermalImagePackage.ts (Concrete Implementation)

**Location**: `/src/models/packages/ThermalImagePackage.ts`

```typescript
import { ImagePackage } from '../abstract/ImagePackage';

/**
 * Thermal image package implementation.
 * Extends ImagePackage with thermal-specific cost and properties.
 * Handles thermal imagery used for temperature analysis.
 */
export class ThermalImagePackage extends ImagePackage {
  private temperatureRange: string = "-40°C to 550°C";
  private resolution: string = "320x256";

  constructor(numberOfImages: number) {
    super(numberOfImages);
    this.costPerImage = 2.50; // Thermal images cost more
    this.packageType = "Thermal";
  }

  /**
   * Calculate cost using thermal-specific pricing.
   * Implements abstract method from ImagePackage.
   */
  public calculateCost(): number {
    return this.numberOfImages * this.costPerImage;
  }

  /**
   * Return thermal-specific package information.
   */
  public getPackageDetails(): object {
    return {
      packageType: this.packageType,
      numberOfImages: this.numberOfImages,
      costPerImage: this.costPerImage,
      totalCost: this.calculateCost(),
      temperatureRange: this.temperatureRange,
      resolution: this.resolution
    };
  }

  // Thermal-specific getters
  public getTemperatureRange(): string {
    return this.temperatureRange;
  }

  public getResolution(): string {
    return this.resolution;
  }
}
```

### 3. NonThermalImagePackage.ts (Concrete Implementation)

**Location**: `/src/models/packages/NonThermalImagePackage.ts`

```typescript
import { ImagePackage } from '../abstract/ImagePackage';

/**
 * Non-thermal (RGB) image package implementation.
 * Extends ImagePackage with standard RGB imaging specifications.
 * Used for visual orthomosaics and point clouds.
 */
export class NonThermalImagePackage extends ImagePackage {
  private resolution: string = "4000x3000";
  private colorDepth: number = 24;

  constructor(numberOfImages: number) {
    super(numberOfImages);
    this.costPerImage = 1.25; // Standard RGB images
    this.packageType = "Non-Thermal";
  }

  /**
   * Calculate cost using standard RGB pricing.
   * Implements abstract method from ImagePackage.
   */
  public calculateCost(): number {
    return this.numberOfImages * this.costPerImage;
  }

  /**
   * Return RGB-specific package information.
   */
  public getPackageDetails(): object {
    return {
      packageType: this.packageType,
      numberOfImages: this.numberOfImages,
      costPerImage: this.costPerImage,
      totalCost: this.calculateCost(),
      resolution: this.resolution,
      colorDepth: this.colorDepth
    };
  }

  // RGB-specific getters
  public getResolution(): string {
    return this.resolution;
  }

  public getColorDepth(): number {
    return this.colorDepth;
  }
}
```

### 4. OutputProduct.ts (Abstract Base Class)

**Location**: `/src/models/abstract/OutputProduct.ts`

```typescript
/**
 * Abstract base class for all output products.
 * Defines the interface for different survey output types.
 * Encapsulates output-related properties and metadata.
 */
export abstract class OutputProduct {
  protected productName: string;
  protected storageLocation: string;
  protected estimatedFileSize?: number; // in MB, optional

  /**
   * Initialize output product with product name.
   * Subclasses must set storageLocation.
   */
  constructor(productName: string) {
    this.productName = productName;
    this.storageLocation = "Common Database"; // Default location
  }

  /**
   * Get detailed information about this output product.
   * Polymorphic method - each subclass provides specific info.
   */
  abstract getProductInfo(): object;

  // Getters for encapsulated properties
  public getProductName(): string {
    return this.productName;
  }

  public getStorageLocation(): string {
    return this.storageLocation;
  }

  public getEstimatedFileSize(): number | undefined {
    return this.estimatedFileSize;
  }

  /**
   * Set estimated file size for this output.
   */
  public setEstimatedFileSize(sizeInMB: number): void {
    this.estimatedFileSize = sizeInMB;
  }

  /**
   * Serialize to JSON-compatible object for storage.
   */
  public toJSON(): object {
    return {
      productName: this.productName,
      storageLocation: this.storageLocation,
      estimatedFileSize: this.estimatedFileSize
    };
  }
}
```

### 5. Orthomosaic.ts (Concrete Implementation)

**Location**: `/src/models/outputs/Orthomosaic.ts`

```typescript
import { OutputProduct } from '../abstract/OutputProduct';

/**
 * Orthomosaic output product.
 * Represents stitched, geometrically corrected aerial imagery.
 */
export class Orthomosaic extends OutputProduct {
  private resolution: string = "0.5cm/pixel";

  constructor() {
    super("Orthomosaic");
    this.storageLocation = "Common Database";
  }

  /**
   * Get orthomosaic-specific product information.
   */
  public getProductInfo(): object {
    return {
      productName: this.productName,
      storageLocation: this.storageLocation,
      type: "Georeferenced Image",
      resolution: this.resolution,
      format: "GeoTIFF / PNG",
      estimatedFileSize: this.estimatedFileSize
    };
  }

  public getResolution(): string {
    return this.resolution;
  }
}
```

### 6. PointCloud.ts (Concrete Implementation)

**Location**: `/src/models/outputs/PointCloud.ts`

```typescript
import { OutputProduct } from '../abstract/OutputProduct';

/**
 * Point cloud output product.
 * Represents 3D point cloud data from photogrammetry.
 */
export class PointCloud extends OutputProduct {
  private pointDensity: string = "~50 points/m²";
  private format: string = "LAS / LAZ";

  constructor() {
    super("Point Cloud");
    this.storageLocation = "Common Database";
  }

  /**
   * Get point cloud-specific product information.
   */
  public getProductInfo(): object {
    return {
      productName: this.productName,
      storageLocation: this.storageLocation,
      type: "3D Point Data",
      pointDensity: this.pointDensity,
      format: this.format,
      estimatedFileSize: this.estimatedFileSize
    };
  }

  public getPointDensity(): string {
    return this.pointDensity;
  }

  public getFormat(): string {
    return this.format;
  }
}
```

### 7. Mesh3D.ts (Concrete Implementation)

**Location**: `/src/models/outputs/Mesh3D.ts`

```typescript
import { OutputProduct } from '../abstract/OutputProduct';

/**
 * 3D Mesh output product.
 * Represents 3D mesh surface generated from point cloud.
 */
export class Mesh3D extends OutputProduct {
  private triangulation: string = "Delaunay";
  private format: string = "OBJ / COLLADA";

  constructor() {
    super("3D Mesh");
    this.storageLocation = "Common Database";
  }

  /**
   * Get 3D mesh-specific product information.
   */
  public getProductInfo(): object {
    return {
      productName: this.productName,
      storageLocation: this.storageLocation,
      type: "3D Mesh Surface",
      triangulation: this.triangulation,
      format: this.format,
      estimatedFileSize: this.estimatedFileSize
    };
  }

  public getTriangulation(): string {
    return this.triangulation;
  }

  public getFormat(): string {
    return this.format;
  }
}
```

### 8. SurveyMission.ts (Domain Entity)

**Location**: `/src/models/SurveyMission.ts`

```typescript
import { ImagePackage } from './abstract/ImagePackage';
import { OutputProduct } from './abstract/OutputProduct';
import { FrequencyEnum } from '../types/enums';
import { generateUUID } from '../utils/DateUtils';

/**
 * SurveyMission represents a single drone survey mission.
 * Encapsulates mission parameters, image packages, and output products.
 * Responsible for mission-level calculations.
 */
export class SurveyMission {
  private id: string;
  private frequency: FrequencyEnum;
  private squareFeetSurveyed: number;
  private timeToComplete: number; // in hours
  private imagePackages: ImagePackage[] = [];
  private desiredOutputs: OutputProduct[] = [];
  private createdDate: Date;

  constructor(
    frequency: FrequencyEnum,
    squareFeetSurveyed: number,
    timeToComplete: number
  ) {
    this.id = generateUUID();
    this.frequency = frequency;
    this.squareFeetSurveyed = squareFeetSurveyed;
    this.timeToComplete = timeToComplete;
    this.createdDate = new Date();
  }

  // ==================== Package Management ====================

  public addPackage(imagePackage: ImagePackage): void {
    this.imagePackages.push(imagePackage);
  }

  public removePackage(index: number): void {
    if (index >= 0 && index < this.imagePackages.length) {
      this.imagePackages.splice(index, 1);
    }
  }

  public getPackages(): ImagePackage[] {
    return [...this.imagePackages]; // Return copy
  }

  // ==================== Output Management ====================

  public addOutput(outputProduct: OutputProduct): void {
    this.desiredOutputs.push(outputProduct);
  }

  public removeOutput(index: number): void {
    if (index >= 0 && index < this.desiredOutputs.length) {
      this.desiredOutputs.splice(index, 1);
    }
  }

  public getOutputs(): OutputProduct[] {
    return [...this.desiredOutputs]; // Return copy
  }

  // ==================== Cost Calculations ====================

  public getTotalMissionCost(): number {
    return this.imagePackages.reduce((sum, pkg) =>
      sum + pkg.calculateCost(), 0
    );
  }

  public getTotalMissionImages(): number {
    return this.imagePackages.reduce((sum, pkg) =>
      sum + pkg.getNumberOfImages(), 0
    );
  }

  // ==================== Frequency-based Calculations ====================

  private getFrequencyMultiplier(): number {
    switch (this.frequency) {
      case FrequencyEnum.DAILY:
        return 365;
      case FrequencyEnum.WEEKLY:
        return 52;
      case FrequencyEnum.MONTHLY:
        return 12;
      default:
        return 0;
    }
  }

  public getAnnualizedFlightTime(): number {
    return this.timeToComplete * this.getFrequencyMultiplier();
  }

  public getAnnualizedImageCount(): number {
    return this.getTotalMissionImages() * this.getFrequencyMultiplier();
  }

  public getAnnualizedCost(): number {
    return this.getTotalMissionCost() * this.getFrequencyMultiplier();
  }

  // ==================== Getters ====================

  public getId(): string {
    return this.id;
  }

  public getFrequency(): FrequencyEnum {
    return this.frequency;
  }

  public getSquareFeetSurveyed(): number {
    return this.squareFeetSurveyed;
  }

  public getTimeToComplete(): number {
    return this.timeToComplete;
  }

  public getCreatedDate(): Date {
    return this.createdDate;
  }

  // ==================== Serialization ====================

  public toJSON(): object {
    return {
      id: this.id,
      frequency: this.frequency,
      squareFeetSurveyed: this.squareFeetSurveyed,
      timeToComplete: this.timeToComplete,
      createdDate: this.createdDate.toISOString(),
      imagePackages: this.imagePackages.map(pkg => pkg.toJSON()),
      desiredOutputs: this.desiredOutputs.map(output => output.toJSON())
    };
  }

  // ==================== Static Factory ====================

  public static fromJSON(json: any): SurveyMission {
    const mission = new SurveyMission(
      json.frequency,
      json.squareFeetSurveyed,
      json.timeToComplete
    );
    mission.id = json.id;
    mission.createdDate = new Date(json.createdDate);
    // Note: Deserialization of packages/outputs handled by StorageService
    return mission;
  }
}
```

### 9. DroneProgram.ts (Main Controller)

**Location**: `/src/models/DroneProgram.ts`

```typescript
import { SurveyMission } from './SurveyMission';

/**
 * DroneProgram is the main controller for the entire application.
 * Manages all missions, annual settings, and aggregate calculations.
 * Central point for all business logic coordination.
 */
export class DroneProgram {
  private annualImageAllotment: number = 150000; // Default: 150K images/year
  private thermalCostPerImage: number = 2.50;
  private nonThermalCostPerImage: number = 1.25;
  private missions: SurveyMission[] = [];

  // ==================== Mission Management ====================

  public addMission(mission: SurveyMission): void {
    this.missions.push(mission);
  }

  public removeMission(missionId: string): boolean {
    const index = this.missions.findIndex(m => m.getId() === missionId);
    if (index !== -1) {
      this.missions.splice(index, 1);
      return true;
    }
    return false;
  }

  public getMission(missionId: string): SurveyMission | undefined {
    return this.missions.find(m => m.getId() === missionId);
  }

  public getMissions(): SurveyMission[] {
    return [...this.missions]; // Return copy
  }

  // ==================== Aggregate Calculations ====================

  public getTotalAnnualCost(): number {
    return this.missions.reduce((sum, mission) =>
      sum + mission.getAnnualizedCost(), 0
    );
  }

  public getTotalAnnualFlightTime(): number {
    return this.missions.reduce((sum, mission) =>
      sum + mission.getAnnualizedFlightTime(), 0
    );
  }

  public getProjectedAnnualImageUsage(): number {
    return this.missions.reduce((sum, mission) =>
      sum + mission.getAnnualizedImageCount(), 0
    );
  }

  public getRemainingImages(): number {
    const usedImages = this.getProjectedAnnualImageUsage();
    return Math.max(0, this.annualImageAllotment - usedImages);
  }

  public needsNewImagePacks(): boolean {
    return this.getRemainingImages() < 10000; // Warn if < 10K remaining
  }

  // ==================== Settings Management ====================

  public setAnnualImageAllotment(allotment: number): void {
    if (allotment > 0) {
      this.annualImageAllotment = allotment;
    }
  }

  public getAnnualImageAllotment(): number {
    return this.annualImageAllotment;
  }

  public setThermalCostPerImage(cost: number): void {
    if (cost > 0) {
      this.thermalCostPerImage = cost;
    }
  }

  public getThermalCostPerImage(): number {
    return this.thermalCostPerImage;
  }

  public setNonThermalCostPerImage(cost: number): void {
    if (cost > 0) {
      this.nonThermalCostPerImage = cost;
    }
  }

  public getNonThermalCostPerImage(): number {
    return this.nonThermalCostPerImage;
  }

  // ==================== Aggregate Data Object ====================

  public getAggregates(): object {
    return {
      totalAnnualCost: this.getTotalAnnualCost(),
      totalAnnualFlightTime: this.getTotalAnnualFlightTime(),
      projectedAnnualImageUsage: this.getProjectedAnnualImageUsage(),
      remainingImages: this.getRemainingImages(),
      allotment: this.annualImageAllotment,
      needsNewImagePacks: this.needsNewImagePacks(),
      missionCount: this.missions.length
    };
  }

  // ==================== Serialization ====================

  public toJSON(): object {
    return {
      annualImageAllotment: this.annualImageAllotment,
      thermalCostPerImage: this.thermalCostPerImage,
      nonThermalCostPerImage: this.nonThermalCostPerImage,
      missions: this.missions.map(m => m.toJSON())
    };
  }

  public static fromJSON(json: any): DroneProgram {
    const program = new DroneProgram();
    program.annualImageAllotment = json.annualImageAllotment;
    program.thermalCostPerImage = json.thermalCostPerImage;
    program.nonThermalCostPerImage = json.nonThermalCostPerImage;
    // Note: Mission deserialization handled by StorageService
    return program;
  }
}
```

## Service Layer Examples

### 10. StorageService.ts (Persistence)

**Location**: `/src/services/StorageService.ts`

```typescript
import { DroneProgram } from '../models/DroneProgram';
import { SurveyMission } from '../models/SurveyMission';

const STORAGE_KEY_PROGRAM = 'droneProgram_v1';

/**
 * StorageService handles all persistence operations.
 * Manages JSON serialization/deserialization for localStorage.
 */
export class StorageService {
  /**
   * Save complete DroneProgram to localStorage.
   */
  public static saveDroneProgram(program: DroneProgram): void {
    try {
      const json = JSON.stringify(program.toJSON());
      localStorage.setItem(STORAGE_KEY_PROGRAM, json);
    } catch (error) {
      console.error('Failed to save DroneProgram:', error);
      throw new Error('Failed to save data to local storage');
    }
  }

  /**
   * Load DroneProgram from localStorage.
   * Returns null if not found or on error.
   */
  public static loadDroneProgram(): DroneProgram | null {
    try {
      const json = localStorage.getItem(STORAGE_KEY_PROGRAM);
      if (!json) {
        return null;
      }
      const data = JSON.parse(json);
      // Reconstruct program from JSON
      const program = new DroneProgram();
      program.setAnnualImageAllotment(data.annualImageAllotment);
      program.setThermalCostPerImage(data.thermalCostPerImage);
      program.setNonThermalCostPerImage(data.nonThermalCostPerImage);
      // Reconstruct missions (simplified - full implementation in actual code)
      return program;
    } catch (error) {
      console.error('Failed to load DroneProgram:', error);
      return null;
    }
  }

  /**
   * Clear all stored data.
   */
  public static clearAll(): void {
    try {
      localStorage.removeItem(STORAGE_KEY_PROGRAM);
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  }

  /**
   * Export data as JSON string (for user backup).
   */
  public static exportAsJSON(program: DroneProgram): string {
    return JSON.stringify(program.toJSON(), null, 2);
  }

  /**
   * Import data from JSON string (for user restore).
   */
  public static importFromJSON(jsonString: string): DroneProgram | null {
    try {
      const data = JSON.parse(jsonString);
      return this.loadDroneProgram(); // or reconstruct from data
    } catch (error) {
      console.error('Failed to import data:', error);
      return null;
    }
  }
}
```

## Type Definitions

### 11. enums.ts

**Location**: `/src/types/enums.ts`

```typescript
/**
 * Mission frequency enumeration.
 */
export enum FrequencyEnum {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly'
}

/**
 * Output product type enumeration.
 */
export enum OutputTypeEnum {
  ORTHOMOSAIC = 'orthomosaic',
  POINT_CLOUD = 'pointcloud',
  MESH_3D = 'mesh3d'
}

/**
 * Image package type enumeration.
 */
export enum ImagePackageTypeEnum {
  THERMAL = 'thermal',
  NON_THERMAL = 'nonthermal'
}
```

## Summary Table

| File | Type | Purpose |
|------|------|---------|
| ImagePackage.ts | Abstract Class | Base interface for image types |
| ThermalImagePackage.ts | Concrete Class | Thermal imaging implementation |
| NonThermalImagePackage.ts | Concrete Class | RGB imaging implementation |
| OutputProduct.ts | Abstract Class | Base interface for outputs |
| Orthomosaic.ts | Concrete Class | Orthomosaic output |
| PointCloud.ts | Concrete Class | Point cloud output |
| Mesh3D.ts | Concrete Class | 3D mesh output |
| SurveyMission.ts | Domain Model | Individual mission entity |
| DroneProgram.ts | Controller | Main application controller |
| StorageService.ts | Service | Persistence layer |
| enums.ts | Types | Enumeration definitions |

All classes implement:
- Proper encapsulation with private properties
- Getters for public access
- toJSON() for serialization
- Clear, documented methods
- Single responsibility principle
- Cohesive design following APIE
