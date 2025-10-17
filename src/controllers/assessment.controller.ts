import { ApiService } from '../services/api.service';
import { RiskCalculatorService } from '../services/risk-calculator.service';
import { AssessmentSubmission, SubmissionResponse, Patient, PatientRiskProfile } from '../types';

export class AssessmentController {
  private apiService: ApiService;
  private riskCalculator: RiskCalculatorService;

  constructor(apiKey: string) {
    this.apiService = new ApiService(apiKey);
    this.riskCalculator = new RiskCalculatorService();
  }

  async runAssessment(): Promise<SubmissionResponse> {
    try {
      console.info('=== Step 1: Fetching all patients ===');
      const patients = await this.apiService.fetchAllPatients();

      if (patients.length === 0) {
        throw new Error('No patients found');
      }

      console.info('\n=== Step 2: Calculating risk scores ===');
      const riskProfiles = this.calculateRisks(patients);

      console.info('\n=== Step 3: Categorizing patients ===');
      const assessment = this.categorizePatients(riskProfiles);

      this.logAssessmentSummary(assessment);

      console.info('\n=== Step 4: Submitting assessment ===');
      const response = await this.apiService.submitAssessment(assessment);

      this.logSubmissionResults(response);

      return response;
    } catch (error) {
      console.error('Assessment failed:', error);
      throw error;
    }
  }

  private calculateRisks(patients: Patient[]): PatientRiskProfile[] {
    const profiles: PatientRiskProfile[] = [];
    const errors: Array<{ patientId: string; error: string }> = [];

    for (const patient of patients) {
      try {
        const profile = this.riskCalculator.calculatePatientRisk(patient);
        profiles.push(profile);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`Error calculating risk for patient ${patient.patient_id}:`, errorMessage);
        errors.push({ patientId: patient.patient_id, error: errorMessage });
      }
    }

    console.info(`Successfully calculated risk for ${profiles.length}/${patients.length} patients`);

    if (errors.length > 0) {
      console.warn(`Failed to calculate risk for ${errors.length} patients:`, errors);
    }

    return profiles;
  }

  private categorizePatients(profiles: PatientRiskProfile[]): AssessmentSubmission {
    const highRiskPatients: string[] = [];
    const feverPatients: string[] = [];
    const dataQualityIssues: string[] = [];

    for (const profile of profiles) {
      if (profile.isHighRisk) {
        highRiskPatients.push(profile.patientId);
      }

      if (profile.hasFever) {
        feverPatients.push(profile.patientId);
      }

      if (profile.hasDataQualityIssues) {
        dataQualityIssues.push(profile.patientId);
      }
    }

    return {
      high_risk_patients: highRiskPatients,
      fever_patients: feverPatients,
      data_quality_issues: dataQualityIssues,
    };
  }

  private logAssessmentSummary(assessment: AssessmentSubmission): void {
    console.info('\n=== Assessment Summary ===');
    console.info(`High Risk Patients: ${assessment.high_risk_patients.length}`);
    console.info(`  Patient IDs: ${this.formatPatientList(assessment.high_risk_patients)}`);
    console.info(`Fever Patients: ${assessment.fever_patients.length}`);
    console.info(`  Patient IDs: ${this.formatPatientList(assessment.fever_patients)}`);
    console.info(`Data Quality Issues: ${assessment.data_quality_issues.length}`);
    console.info(`  Patient IDs: ${this.formatPatientList(assessment.data_quality_issues)}`);
  }

  private logSubmissionResults(response: SubmissionResponse): void {
    console.info('\n=== Submission Results ===');
    console.info(`Success: ${response.success}`);
    console.info(`Message: ${response.message}`);
    console.info(`Score: ${response.results.score}`);
    console.info(`Percentage: ${response.results.percentage}%`);
    console.info(`Status: ${response.results.status}`);
    
    if (response.results.breakdown) {
      console.info('Breakdown:', JSON.stringify(response.results.breakdown, null, 2));
    }
  }

  private formatPatientList(patients: string[]): string {
    if (patients.length === 0) {
      return 'None';
    }
    if (patients.length <= 10) {
      return patients.join(', ');
    }
    return `${patients.slice(0, 10).join(', ')}... (${patients.length} total)`;
  }
}
