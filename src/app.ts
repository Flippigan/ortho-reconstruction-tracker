import { DroneProgram } from './models/DroneProgram.js';
import { SurveyMission, Frequency } from './models/SurveyMission.js';
import { ThermalImagePackage, NonThermalImagePackage } from './models/ImagePackage.js';
import { Orthomosaic, PointCloud, Mesh3D } from './models/OutputProduct.js';
import { StorageService } from './services/StorageService.js';
import { ValidationService, MissionFormData } from './services/ValidationService.js';

class App {
  private program: DroneProgram;
  private editingMissionId: string | null = null;
  private missionToDelete: string | null = null;

  constructor() {
    this.program = StorageService.loadProgram();
    this.initializeEventListeners();
    this.updateDashboard();
    this.renderMissionList();
  }

  private initializeEventListeners(): void {
    const form = document.getElementById('mission-form') as HTMLFormElement;
    form.addEventListener('submit', (e) => this.handleFormSubmit(e));

    const cancelBtn = document.getElementById('cancel-btn') as HTMLButtonElement;
    cancelBtn.addEventListener('click', () => this.cancelEdit());

    const filterFrequency = document.getElementById('filter-frequency') as HTMLSelectElement;
    filterFrequency.addEventListener('change', () => this.renderMissionList());

    const filterOutput = document.getElementById('filter-output') as HTMLSelectElement;
    filterOutput.addEventListener('change', () => this.renderMissionList());

    const cancelDelete = document.getElementById('cancel-delete') as HTMLButtonElement;
    cancelDelete.addEventListener('click', () => this.hideDeleteModal());

    const confirmDelete = document.getElementById('confirm-delete') as HTMLButtonElement;
    confirmDelete.addEventListener('click', () => this.confirmDeleteMission());
  }

  private handleFormSubmit(e: Event): void {
    e.preventDefault();
    this.clearErrors();

    const formData = this.getFormData();
    const validation = ValidationService.validateMissionForm(formData);

    if (!validation.isValid) {
      this.showErrors(validation.errors);
      return;
    }

    if (this.editingMissionId) {
      this.updateMission(formData);
    } else {
      this.createMission(formData);
    }
  }

  private getFormData(): MissionFormData {
    const frequency = (document.getElementById('frequency') as HTMLSelectElement).value;
    const squareFeet = parseFloat((document.getElementById('square-feet') as HTMLInputElement).value) || 0;
    const timeComplete = parseFloat((document.getElementById('time-complete') as HTMLInputElement).value) || 0;
    const thermalImages = parseInt((document.getElementById('thermal-images') as HTMLInputElement).value) || 0;
    const nonThermalImages = parseInt((document.getElementById('non-thermal-images') as HTMLInputElement).value) || 0;

    const outputCheckboxes = document.querySelectorAll('input[name="outputs"]:checked');
    const outputs: string[] = [];
    outputCheckboxes.forEach((cb) => {
      outputs.push((cb as HTMLInputElement).value);
    });

    return {
      frequency,
      squareFeetSurveyed: squareFeet,
      timeToComplete: timeComplete,
      thermalImages,
      nonThermalImages,
      outputs
    };
  }

  private createMission(formData: MissionFormData): void {
    const mission = new SurveyMission(
      this.generateId(),
      formData.frequency as Frequency,
      formData.squareFeetSurveyed,
      formData.timeToComplete
    );

    if (formData.thermalImages > 0) {
      mission.addPackage(new ThermalImagePackage(formData.thermalImages));
    }

    if (formData.nonThermalImages > 0) {
      mission.addPackage(new NonThermalImagePackage(formData.nonThermalImages));
    }

    formData.outputs.forEach((output) => {
      if (output === 'Orthomosaic') mission.addOutput(new Orthomosaic());
      if (output === 'Point Cloud') mission.addOutput(new PointCloud());
      if (output === '3D Mesh') mission.addOutput(new Mesh3D());
    });

    this.program.addMission(mission);
    this.saveAndRefresh();
    this.resetForm();
  }

  private updateMission(formData: MissionFormData): void {
    if (!this.editingMissionId) return;

    this.program.removeMission(this.editingMissionId);

    const mission = new SurveyMission(
      this.editingMissionId,
      formData.frequency as Frequency,
      formData.squareFeetSurveyed,
      formData.timeToComplete
    );

    if (formData.thermalImages > 0) {
      mission.addPackage(new ThermalImagePackage(formData.thermalImages));
    }

    if (formData.nonThermalImages > 0) {
      mission.addPackage(new NonThermalImagePackage(formData.nonThermalImages));
    }

    formData.outputs.forEach((output) => {
      if (output === 'Orthomosaic') mission.addOutput(new Orthomosaic());
      if (output === 'Point Cloud') mission.addOutput(new PointCloud());
      if (output === '3D Mesh') mission.addOutput(new Mesh3D());
    });

    this.program.addMission(mission);
    this.saveAndRefresh();
    this.cancelEdit();
  }

  private editMission(missionId: string): void {
    const mission = this.program.getMissionById(missionId);
    if (!mission) return;

    this.editingMissionId = missionId;

    (document.getElementById('mission-id') as HTMLInputElement).value = missionId;
    (document.getElementById('frequency') as HTMLSelectElement).value = mission.frequency;
    (document.getElementById('square-feet') as HTMLInputElement).value = mission.squareFeetSurveyed.toString();
    (document.getElementById('time-complete') as HTMLInputElement).value = mission.timeToComplete.toString();

    const thermalPkg = mission.imagePackages.find(p => p.packageType === 'Thermal');
    const nonThermalPkg = mission.imagePackages.find(p => p.packageType === 'Non-Thermal');

    (document.getElementById('thermal-images') as HTMLInputElement).value = thermalPkg ? thermalPkg.numberOfImages.toString() : '0';
    (document.getElementById('non-thermal-images') as HTMLInputElement).value = nonThermalPkg ? nonThermalPkg.numberOfImages.toString() : '0';

    const outputNames = mission.desiredOutputs.map(o => o.productName);
    const checkboxes = document.querySelectorAll('input[name="outputs"]');
    checkboxes.forEach((cb) => {
      (cb as HTMLInputElement).checked = outputNames.includes((cb as HTMLInputElement).value);
    });

    (document.getElementById('form-title') as HTMLElement).textContent = 'Edit Mission';
    (document.getElementById('submit-btn') as HTMLButtonElement).textContent = 'Update Mission';
    (document.getElementById('cancel-btn') as HTMLButtonElement).style.display = 'block';

    document.getElementById('mission-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  private cancelEdit(): void {
    this.editingMissionId = null;
    this.resetForm();
    (document.getElementById('form-title') as HTMLElement).textContent = 'New Mission';
    (document.getElementById('submit-btn') as HTMLButtonElement).textContent = 'Calculate & Save';
    (document.getElementById('cancel-btn') as HTMLButtonElement).style.display = 'none';
  }

  private showDeleteModal(missionId: string): void {
    this.missionToDelete = missionId;
    (document.getElementById('delete-modal') as HTMLElement).classList.add('show');
  }

  private hideDeleteModal(): void {
    this.missionToDelete = null;
    (document.getElementById('delete-modal') as HTMLElement).classList.remove('show');
  }

  private confirmDeleteMission(): void {
    if (!this.missionToDelete) return;

    this.program.removeMission(this.missionToDelete);
    this.saveAndRefresh();
    this.hideDeleteModal();
  }

  private saveAndRefresh(): void {
    StorageService.saveProgram(this.program);
    this.updateDashboard();
    this.renderMissionList();
  }

  private updateDashboard(): void {
    const remainingImages = this.program.getRemainingImages();
    const usagePercentage = this.program.getUsagePercentage();
    const totalFlightTime = this.program.getAggregateFlightTimePerYear();
    const totalCost = this.program.getAggregateCostPerYear();
    const missionCount = this.program.missions.length;

    (document.getElementById('remaining-images') as HTMLElement).textContent =
      remainingImages.toLocaleString();
    (document.getElementById('total-flight-time') as HTMLElement).textContent =
      `${totalFlightTime.toLocaleString(undefined, { maximumFractionDigits: 1 })} hrs`;
    (document.getElementById('total-cost') as HTMLElement).textContent =
      `$${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    (document.getElementById('mission-count') as HTMLElement).textContent =
      missionCount.toString();

    const progressFill = document.getElementById('usage-progress') as HTMLElement;
    const displayPercentage = Math.min(usagePercentage, 100);
    progressFill.style.width = `${displayPercentage}%`;

    progressFill.classList.remove('warning', 'danger');
    if (usagePercentage >= 100) {
      progressFill.classList.add('danger');
    } else if (usagePercentage >= 80) {
      progressFill.classList.add('warning');
    }

    const warningAlert = document.getElementById('warning-alert') as HTMLElement;
    const dangerAlert = document.getElementById('danger-alert') as HTMLElement;

    warningAlert.classList.remove('show');
    dangerAlert.classList.remove('show');

    if (this.program.needsNewImagePacks()) {
      dangerAlert.classList.add('show');
    } else if (usagePercentage >= 80) {
      warningAlert.classList.add('show');
    }
  }

  private renderMissionList(): void {
    const container = document.getElementById('mission-list') as HTMLElement;
    const filterFrequency = (document.getElementById('filter-frequency') as HTMLSelectElement).value;
    const filterOutput = (document.getElementById('filter-output') as HTMLSelectElement).value;

    let missions = [...this.program.missions];

    if (filterFrequency) {
      missions = missions.filter(m => m.frequency === filterFrequency);
    }

    if (filterOutput) {
      missions = missions.filter(m =>
        m.desiredOutputs.some(o => o.productName === filterOutput)
      );
    }

    missions.sort((a, b) => b.createdDate.getTime() - a.createdDate.getTime());

    if (missions.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p>No missions found</p>
          <p>Create your first mission using the form</p>
        </div>
      `;
      return;
    }

    container.innerHTML = missions.map(mission => `
      <div class="mission-item" data-id="${mission.id}">
        <div class="mission-info">
          <h3>
            <span class="frequency-badge ${mission.frequency.toLowerCase()}">${mission.frequency}</span>
            ${mission.squareFeetSurveyed.toLocaleString()} sq ft
          </h3>
          <p>${mission.desiredOutputs.map(o => o.productName).join(', ')}</p>
          <p>${mission.timeToComplete} hrs/mission &middot; ${new Date(mission.createdDate).toLocaleDateString()}</p>
          <div class="mission-actions">
            <button class="btn btn-secondary edit-btn" data-id="${mission.id}">Edit</button>
            <button class="btn btn-danger delete-btn" data-id="${mission.id}">Delete</button>
          </div>
        </div>
        <div class="mission-stats">
          <div class="cost">$${mission.getAnnualizedCost().toLocaleString(undefined, { minimumFractionDigits: 2 })}/yr</div>
          <div class="images">${mission.getAnnualizedImageCount().toLocaleString()} images/yr</div>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.target as HTMLElement).dataset.id;
        if (id) this.editMission(id);
      });
    });

    container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = (e.target as HTMLElement).dataset.id;
        if (id) this.showDeleteModal(id);
      });
    });
  }

  private resetForm(): void {
    (document.getElementById('mission-form') as HTMLFormElement).reset();
    (document.getElementById('thermal-images') as HTMLInputElement).value = '0';
    (document.getElementById('non-thermal-images') as HTMLInputElement).value = '0';
    this.clearErrors();
  }

  private showErrors(errors: string[]): void {
    errors.forEach(error => {
      if (error.includes('Frequency')) {
        this.showFieldError('frequency-error', error);
      } else if (error.includes('Square feet')) {
        this.showFieldError('square-feet-error', error);
      } else if (error.includes('Time')) {
        this.showFieldError('time-complete-error', error);
      } else if (error.includes('image')) {
        this.showFieldError('images-error', error);
      } else if (error.includes('output')) {
        this.showFieldError('outputs-error', error);
      }
    });
  }

  private showFieldError(elementId: string, message: string): void {
    const el = document.getElementById(elementId);
    if (el) {
      el.textContent = message;
      el.classList.add('show');
    }
  }

  private clearErrors(): void {
    document.querySelectorAll('.error-message').forEach(el => {
      el.textContent = '';
      el.classList.remove('show');
    });
  }

  private generateId(): string {
    return `mission-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new App();
});
