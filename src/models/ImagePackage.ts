export abstract class ImagePackage {
  abstract packageType: string;
  abstract costPerImage: number;
  numberOfImages: number;

  constructor(numberOfImages: number) {
    this.numberOfImages = numberOfImages;
  }

  calculateCost(): number {
    return this.numberOfImages * this.costPerImage;
  }

  abstract getPackageDetails(): object;

  toJSON(): object {
    return {
      packageType: this.packageType,
      numberOfImages: this.numberOfImages,
      costPerImage: this.costPerImage
    };
  }
}

export class ThermalImagePackage extends ImagePackage {
  packageType = "Thermal";
  costPerImage = 2.50;
  temperatureRange: string;
  resolution: string;

  constructor(numberOfImages: number, temperatureRange = "up to 500C", resolution = "640x480") {
    super(numberOfImages);
    this.temperatureRange = temperatureRange;
    this.resolution = resolution;
  }

  getPackageDetails(): object {
    return {
      type: this.packageType,
      images: this.numberOfImages,
      cost: this.calculateCost(),
      temperatureRange: this.temperatureRange,
      resolution: this.resolution
    };
  }
}

export class NonThermalImagePackage extends ImagePackage {
  packageType = "Non-Thermal";
  costPerImage = 1.25;
  resolution: string;
  colorDepth: number;

  constructor(numberOfImages: number, resolution = "4K", colorDepth = 24) {
    super(numberOfImages);
    this.resolution = resolution;
    this.colorDepth = colorDepth;
  }

  getPackageDetails(): object {
    return {
      type: this.packageType,
      images: this.numberOfImages,
      cost: this.calculateCost(),
      resolution: this.resolution,
      colorDepth: this.colorDepth
    };
  }
}
