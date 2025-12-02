export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface MissionFormData {
  frequency: string;
  squareFeetSurveyed: number;
  timeToComplete: number;
  thermalImages: number;
  nonThermalImages: number;
  outputs: string[];
}

export class ValidationService {
  static validateMissionForm(data: MissionFormData): ValidationResult {
    const errors: string[] = [];

    if (!data.frequency) {
      errors.push("Frequency is required");
    }

    if (!data.squareFeetSurveyed || data.squareFeetSurveyed <= 0) {
      errors.push("Square feet surveyed must be greater than 0");
    }

    if (!data.timeToComplete || data.timeToComplete <= 0) {
      errors.push("Time to complete must be greater than 0");
    }

    if (data.thermalImages < 0 || !Number.isInteger(data.thermalImages)) {
      errors.push("Thermal images must be a non-negative integer");
    }

    if (data.nonThermalImages < 0 || !Number.isInteger(data.nonThermalImages)) {
      errors.push("Non-thermal images must be a non-negative integer");
    }

    if (data.thermalImages === 0 && data.nonThermalImages === 0) {
      errors.push("At least one image package must be added");
    }

    if (!data.outputs || data.outputs.length === 0) {
      errors.push("At least one output product must be selected");
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  static validatePositiveNumber(value: number, fieldName: string): string | null {
    if (isNaN(value) || value <= 0) {
      return `${fieldName} must be a positive number`;
    }
    return null;
  }

  static validateNonNegativeInteger(value: number, fieldName: string): string | null {
    if (isNaN(value) || value < 0 || !Number.isInteger(value)) {
      return `${fieldName} must be a non-negative integer`;
    }
    return null;
  }
}
