import { SurveyMission } from './SurveyMission.js';

export class DroneProgram {
  annualImageAllotment: number;
  missions: SurveyMission[];
  thermalCostPerImage: number;
  nonThermalCostPerImage: number;

  constructor(
    annualImageAllotment = 150000,
    thermalCostPerImage = 2.50,
    nonThermalCostPerImage = 1.25
  ) {
    this.annualImageAllotment = annualImageAllotment;
    this.missions = [];
    this.thermalCostPerImage = thermalCostPerImage;
    this.nonThermalCostPerImage = nonThermalCostPerImage;
  }

  addMission(mission: SurveyMission): void {
    this.missions.push(mission);
  }

  removeMission(missionId: string): void {
    this.missions = this.missions.filter(m => m.id !== missionId);
  }

  getMissionById(missionId: string): SurveyMission | undefined {
    return this.missions.find(m => m.id === missionId);
  }

  getRemainingImages(): number {
    const usedImages = this.getProjectedAnnualUsage();
    return this.annualImageAllotment - usedImages;
  }

  getAggregateCostPerYear(): number {
    return this.missions.reduce((sum, mission) => sum + mission.getAnnualizedCost(), 0);
  }

  getAggregateFlightTimePerYear(): number {
    return this.missions.reduce((sum, mission) => sum + mission.getAnnualizedFlightTime(), 0);
  }

  needsNewImagePacks(): boolean {
    return this.getRemainingImages() < 0;
  }

  getProjectedAnnualUsage(): number {
    return this.missions.reduce((sum, mission) => sum + mission.getAnnualizedImageCount(), 0);
  }

  getUsagePercentage(): number {
    return (this.getProjectedAnnualUsage() / this.annualImageAllotment) * 100;
  }

  toJSON(): object {
    return {
      annualImageAllotment: this.annualImageAllotment,
      thermalCostPerImage: this.thermalCostPerImage,
      nonThermalCostPerImage: this.nonThermalCostPerImage,
      missions: this.missions.map(m => m.toJSON())
    };
  }
}
