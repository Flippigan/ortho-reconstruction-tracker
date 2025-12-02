import { DroneProgram } from '../models/DroneProgram.js';
import { SurveyMission, Frequency } from '../models/SurveyMission.js';
import { ThermalImagePackage, NonThermalImagePackage } from '../models/ImagePackage.js';
import { Orthomosaic, PointCloud, Mesh3D } from '../models/OutputProduct.js';

interface SerializedPackage {
  packageType: string;
  numberOfImages: number;
}

interface SerializedOutput {
  productName: string;
}

interface SerializedMission {
  id: string;
  frequency: Frequency;
  squareFeetSurveyed: number;
  timeToComplete: number;
  imagePackages: SerializedPackage[];
  desiredOutputs: SerializedOutput[];
  createdDate: string;
}

interface SerializedProgram {
  annualImageAllotment: number;
  thermalCostPerImage: number;
  nonThermalCostPerImage: number;
  missions: SerializedMission[];
}

export class StorageService {
  private static readonly STORAGE_KEY = "droneProgram";

  static saveProgram(program: DroneProgram): void {
    try {
      const serialized = JSON.stringify(program.toJSON());
      localStorage.setItem(this.STORAGE_KEY, serialized);
    } catch (error) {
      console.error("Failed to save program:", error);
    }
  }

  static loadProgram(): DroneProgram {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) {
        return new DroneProgram();
      }

      const parsed: SerializedProgram = JSON.parse(data);
      const program = new DroneProgram(
        parsed.annualImageAllotment,
        parsed.thermalCostPerImage,
        parsed.nonThermalCostPerImage
      );

      parsed.missions.forEach((missionData) => {
        const mission = this.deserializeMission(missionData);
        program.addMission(mission);
      });

      return program;
    } catch (error) {
      console.error("Failed to load program:", error);
      return new DroneProgram();
    }
  }

  private static deserializeMission(data: SerializedMission): SurveyMission {
    const mission = new SurveyMission(
      data.id,
      data.frequency,
      data.squareFeetSurveyed,
      data.timeToComplete,
      new Date(data.createdDate)
    );

    data.imagePackages.forEach((pkg) => {
      if (pkg.packageType === "Thermal") {
        mission.addPackage(new ThermalImagePackage(pkg.numberOfImages));
      } else if (pkg.packageType === "Non-Thermal") {
        mission.addPackage(new NonThermalImagePackage(pkg.numberOfImages));
      }
    });

    data.desiredOutputs.forEach((output) => {
      if (output.productName === "Orthomosaic") {
        mission.addOutput(new Orthomosaic());
      } else if (output.productName === "Point Cloud") {
        mission.addOutput(new PointCloud());
      } else if (output.productName === "3D Mesh") {
        mission.addOutput(new Mesh3D());
      }
    });

    return mission;
  }

  static clearProgram(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
