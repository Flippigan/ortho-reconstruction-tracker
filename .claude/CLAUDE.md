# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

An Ortho Reconstruction Limit Tracker application that helps plan and manage the costs of drone survey programs. The system tracks image usage against annual allotments, calculates mission costs, and provides aggregate reporting for budgeting and capacity planning.
Core Purpose
To plan out the cost of desired drone programs from optimal image reconstruction by tracking:

Image usage against annual limits (150,000 image allotment)
Per-mission costs based on image packages and desired outputs
Aggregate flight time and costs across all missions
Remaining capacity for additional missions

User Interface Requirements
Input Form
The application should collect the following mission parameters:

Estimated Frequency: Dropdown or radio buttons (Daily, Weekly, Monthly)
Square Feet Surveyed: Numeric input field with validation
Desired Outputs: Multi-select checkboxes (3D Mesh, Point Cloud, Orthomosaic)
Number of Images:

Thermal Images: Numeric input
Non-Thermal Images: Numeric input

Time to Complete Mission: Time input (hours/minutes)

Output Display
The application should display:

Per-Mission Summary:

Cost of current mission
Total images used
Flight time required

Aggregate Dashboard:

Remaining images from 150,000 annual allotment
Total flight time per year
Total cost per year (images + cost per image)
Visual indicator if additional image packs are needed

Mission History:

List of all missions with key details
Filter by frequency/date/output type

Technical Architecture
OOP Design Principles (APIE)

Abstraction: Hide complex calculations; present clean interfaces
Polymorphism: Different image package types handled uniformly
Inheritance: Shared behavior through base classes
Encapsulation: Internal complexity hidden from users

Class Structure

1. DroneProgram (Main Controller)
   Purpose: Central manager for the entire tracking system
   Properties:

annualImageAllotment: int (default: 150,000)
missions: List<SurveyMission>
thermalCostPerImage: double
nonThermalCostPerImage: double

Methods:

addMission(mission: SurveyMission): void
removeMission(missionId: string): void
getRemainingImages(): int
getAggregateCostPerYear(): double
getAggregateFlightTimePerYear(): double
needsNewImagePacks(): boolean
getProjectedAnnualUsage(): int (based on frequency of missions)

2. SurveyMission
   Purpose: Represents a single drone survey mission
   Properties:

id: string (unique identifier)
frequency: FrequencyEnum (DAILY, WEEKLY, MONTHLY)
squareFeetSurveyed: double
timeToComplete: double (in hours)
imagePackages: List<ImagePackage>
desiredOutputs: List<OutputProduct>
createdDate: Date

Methods:

addPackage(package: ImagePackage): void
addOutput(product: OutputProduct): void
getTotalMissionCost(): double
getTotalMissionImages(): int
getAnnualizedFlightTime(): double (based on frequency)
getAnnualizedImageCount(): int (based on frequency)
getAnnualizedCost(): double (based on frequency)

3. ImagePackage (Abstract Base Class)
   Purpose: Define common interface for all image package types
   Properties:

numberOfImages: int
costPerImage: double
packageType: string

Methods:

calculateCost(): double (returns numberOfImages \* costPerImage)
getPackageDetails(): object

4. ThermalImagePackage (extends ImagePackage)
   Purpose: Specific implementation for thermal imaging
   Constructor:

Sets packageType = "Thermal"
Applies thermal-specific costPerImage

Additional Properties (if needed):

temperatureRange: string
resolution: string

5. NonThermalImagePackage (extends ImagePackage)
   Purpose: Specific implementation for standard RGB imaging
   Constructor:

Sets packageType = "Non-Thermal"
Applies standard costPerImage

Additional Properties (if needed):

resolution: string
colorDepth: int

6. OutputProduct (Abstract Base Class)
   Purpose: Define desired output products from survey
   Properties:

productName: string
storageLocation: string
estimatedFileSize: double (optional)

Methods:

getProductInfo(): object

7. Orthomosaic (extends OutputProduct)
   Constructor:

Sets productName = "Orthomosaic"
Sets storageLocation = "Common Database"

8. PointCloud (extends OutputProduct)
   Constructor:

Sets productName = "Point Cloud"
Sets storageLocation = "Common Database"

9. Mesh3D (extends OutputProduct)
   Constructor:

Sets productName = "3D Mesh"
Sets storageLocation = "Common Database"

Key Business Logic
Image Allotment Tracking
CopyremainingImages = annualImageAllotment - sum(all missions.getTotalMissionImages())
Cost Calculation
CopymissionCost = sum(all imagePackages.calculateCost())
yearlyAggregateCost = sum(all missions.getAnnualizedCost())
Capacity Planning
Copyif getRemainingImages() < projectedNextMissionImages:
needsNewImagePacks() = true
Frequency Multipliers

DAILY: multiply by 365
WEEKLY: multiply by 52
MONTHLY: multiply by 12

Data Persistence
The application should persist:

All mission records
Current annual image allotment
Cost per image settings (thermal vs non-thermal)
User preferences

Recommended Storage:

Local: localStorage for browser-based app
Server: JSON/database for multi-user scenarios

User Workflows
Primary Workflow: Create New Mission

User navigates to "New Mission" form
User enters all required inputs
System validates inputs
User clicks "Calculate & Save"
System creates SurveyMission object with appropriate ImagePackages
System displays mission cost and updated aggregate dashboard
Mission is added to DroneProgram missions list
System checks if needsNewImagePacks() and displays alert if true

Secondary Workflow: View Dashboard

User navigates to Dashboard
System displays:

Remaining images gauge/progress bar
Yearly aggregate flight time
Yearly aggregate cost
List of recent missions

User can filter/sort missions
User can click mission to see details

Tertiary Workflow: Edit/Delete Mission

User selects mission from list
User chooses "Edit" or "Delete"
If Edit: pre-populate form with mission data
If Delete: confirm and remove from missions list
System recalculates all aggregates

Validation Rules

Square feet surveyed: Must be > 0
Number of images: Must be integers ≥ 0
Time to complete: Must be > 0
At least one image package must be added
At least one output product must be selected

Error Handling

Display clear error messages for invalid inputs
Warn when approaching image allotment limit
Alert when image allotment exceeded
Handle missing or corrupted data gracefully

Future Enhancements

Multi-year tracking and trend analysis
Export reports to PDF/Excel
Integration with drone flight planning software
Automatic cost updates from vendor API
Team/project-based mission organization
Budget approval workflows

Technical Constraints

Must work in modern browsers (Chrome, Firefox, Safari, Edge)
Responsive design for tablet use in field
Offline capability for remote locations
Fast calculations (< 100ms for aggregate updates)

Success Metrics

Accurate tracking of image usage vs. allotment
Clear visibility into per-mission and annual costs
Easy identification of when additional image packs needed
Time savings in mission planning and budgeting
