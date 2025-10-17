// Patient API Response Types (matching actual API response structure)
export interface Patient {
  patient_id: string;
  name: string;
  age?: number | string | null;
  gender?: string;
  blood_pressure?: string | null;
  temperature?: number | string | null;
  visit_date?: string;
  diagnosis?: string;
  medications?: string;
}

export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface PatientsResponse {
  data: Patient[];
  pagination: PaginationMetadata;
  metadata?: {
    timestamp: string;
    version: string;
    requestId: string;
  };
}

// Risk Calculation Types
export interface RiskScores {
  bloodPressure: number;
  temperature: number;
  age: number;
  total: number;
}

export interface BloodPressureReading {
  systolic: number | null;
  diastolic: number | null;
  isValid: boolean;
}

export interface PatientRiskProfile {
  patientId: string;
  scores: RiskScores;
  hasDataQualityIssues: boolean;
  hasFever: boolean;
  isHighRisk: boolean;
}

// Submission Types
export interface AssessmentSubmission {
  high_risk_patients: string[];
  fever_patients: string[];
  data_quality_issues: string[];
}

export interface SubmissionResponse {
  success: boolean;
  message: string;
  results: {
    score: number;
    percentage: number;
    status: string;
    breakdown: Record<string, unknown>;
  };
}

// Utility Types
export interface ApiError {
  message: string;
  statusCode?: number;
  context?: string;
}
