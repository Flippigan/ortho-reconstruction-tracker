import { ImagePackage } from './ImagePackage.js';
import { OutputProduct } from './OutputProduct.js';

export enum Frequency {
  DAILY = "DAILY",
  WEEKLY = "WEEKLY",
  MONTHLY = "MONTHLY"
}

export const FREQUENCY_MULTIPLIERS: Record<Frequency, number> = {
  [Frequency.DAILY]: 365,
  [Frequency.WEEKLY]: 52,
  [Frequency.MONTHLY]: 12
};

export class SurveyMission {
  id: string;
  frequency: Frequency;
  squareFeetSurveyed: number;
  timeToComplete: number;
  imagePackages: ImagePackage[];
  desiredOutputs: OutputProduct[];
  createdDate: Date;

  constructor(
    id: string,
    frequency: Frequency,
    squareFeetSurveyed: number,
    timeToComplete: number,
    createdDate?: Date
  ) {
    this.id = id;
    this.frequency = frequency;
    this.squareFeetSurveyed = squareFeetSurveyed;
    this.timeToComplete = timeToComplete;
    this.imagePackages = [];
    this.desiredOutputs = [];
    this.createdDate = createdDate || new Date();
  }

  addPackage(pkg: ImagePackage): void {
    this.imagePackages.push(pkg);
  }

  addOutput(product: OutputProduct): void {
    this.desiredOutputs.push(product);
  }

  getTotalMissionCost(): number {
    return this.imagePackages.reduce((sum, pkg) => sum + pkg.calculateCost(), 0);
  }

  getTotalMissionImages(): number {
    return this.imagePackages.reduce((sum, pkg) => sum + pkg.numberOfImages, 0);
  }

  getAnnualizedFlightTime(): number {
    return this.timeToComplete * FREQUENCY_MULTIPLIERS[this.frequency];
  }

  getAnnualizedImageCount(): number {
    return this.getTotalMissionImages() * FREQUENCY_MULTIPLIERS[this.frequency];
  }

  getAnnualizedCost(): number {
    return this.getTotalMissionCost() * FREQUENCY_MULTIPLIERS[this.frequency];
  }

  toJSON(): object {
    return {
      id: this.id,
      frequency: this.frequency,
      squareFeetSurveyed: this.squareFeetSurveyed,
      timeToComplete: this.timeToComplete,
      imagePackages: this.imagePackages.map(pkg => pkg.toJSON()),
      desiredOutputs: this.desiredOutputs.map(out => out.toJSON()),
      createdDate: this.createdDate.toISOString()
    };
  }
}
