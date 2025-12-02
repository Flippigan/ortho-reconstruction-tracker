export abstract class OutputProduct {
  abstract productName: string;
  storageLocation: string = "Common Database";
  estimatedFileSize?: number;

  getProductInfo(): object {
    return {
      productName: this.productName,
      storageLocation: this.storageLocation,
      estimatedFileSize: this.estimatedFileSize
    };
  }

  toJSON(): object {
    return {
      productName: this.productName,
      storageLocation: this.storageLocation
    };
  }
}

export class Orthomosaic extends OutputProduct {
  productName = "Orthomosaic";

  constructor() {
    super();
    this.storageLocation = "Common Database";
  }
}

export class PointCloud extends OutputProduct {
  productName = "Point Cloud";

  constructor() {
    super();
    this.storageLocation = "Common Database";
  }
}

export class Mesh3D extends OutputProduct {
  productName = "3D Mesh";

  constructor() {
    super();
    this.storageLocation = "Common Database";
  }
}
