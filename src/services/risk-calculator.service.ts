import { RISK_THRESHOLDS } from '../config/constants';
import { isValidNumber, isValidString, parseNumericString, isEmptyValue } from '../utils/validators';
import { Patient, PatientRiskProfile, RiskScores, BloodPressureReading } from '../types';

export class RiskCalculatorService {
  calculatePatientRisk(patient: Patient): PatientRiskProfile {
    const bpReading = this.parseBloodPressure(patient.blood_pressure);
    const temperature = this.parseTemperature(patient.temperature);
    const age = this.parseAge(patient.age);

    const scores: RiskScores = {
      bloodPressure: this.calculateBPRisk(bpReading),
      temperature: this.calculateTemperatureRisk(temperature),
      age: this.calculateAgeRisk(age),
      total: 0,
    };

    scores.total = scores.bloodPressure + scores.temperature + scores.age;

    const hasDataQualityIssues = this.hasDataQualityIssues(patient);
    const hasFever = temperature !== null && temperature >= RISK_THRESHOLDS.FEVER_TEMP;
    const isHighRisk = scores.total >= RISK_THRESHOLDS.HIGH_RISK_SCORE;

    return {
      patientId: patient.patient_id,
      scores,
      hasDataQualityIssues,
      hasFever,
      isHighRisk,
    };
  }

  private parseBloodPressure(bp: string | null | undefined): BloodPressureReading {
    if (isEmptyValue(bp) || !isValidString(bp)) {
      return { systolic: null, diastolic: null, isValid: false };
    }

    const trimmed = bp.trim();
    if (trimmed === 'INVALID' || trimmed === 'N/A' || !trimmed.includes('/')) {
      return { systolic: null, diastolic: null, isValid: false };
    }

    const parts = trimmed.split('/');
    if (parts.length !== 2) {
      return { systolic: null, diastolic: null, isValid: false };
    }

    const [systolicStr, diastolicStr] = parts;

    if (isEmptyValue(systolicStr) || isEmptyValue(diastolicStr)) {
      return { systolic: null, diastolic: null, isValid: false };
    }

    const systolic = parseNumericString(systolicStr);
    const diastolic = parseNumericString(diastolicStr);

    if (systolic === null || diastolic === null) {
      return { systolic: null, diastolic: null, isValid: false };
    }

    return { systolic, diastolic, isValid: true };
  }

  private calculateBPRisk(reading: BloodPressureReading): number {
    if (!reading.isValid || reading.systolic === null || reading.diastolic === null) {
      return 0;
    }

    const { systolic, diastolic } = reading;
    const { NORMAL, ELEVATED, STAGE_1 } = RISK_THRESHOLDS.BP;

    let systolicRisk = 0;
    let diastolicRisk = 0;

    if (systolic >= STAGE_1.systolic) {
      systolicRisk = 3;
    } else if (systolic >= ELEVATED.systolic) {
      systolicRisk = 2;
    } else if (systolic >= NORMAL.systolic) {
      systolicRisk = 1;
    }

    if (diastolic >= STAGE_1.diastolic) {
      diastolicRisk = 3;
    } else if (diastolic >= ELEVATED.diastolic) {
      diastolicRisk = 2;
    } else if (diastolic >= NORMAL.diastolic) {
      diastolicRisk = 1;
    }

    return Math.max(systolicRisk, diastolicRisk);
  }

  private parseTemperature(temp: number | string | null | undefined): number | null {
    if (isEmptyValue(temp)) {
      return null;
    }

    if (isValidNumber(temp)) {
      return temp;
    }

    if (isValidString(temp)) {
      return parseNumericString(temp);
    }

    return null;
  }

  private calculateTemperatureRisk(temp: number | null): number {
    if (temp === null) {
      return 0;
    }

    if (temp > RISK_THRESHOLDS.TEMPERATURE.LOW_FEVER) {
      return 2;
    }

    if (temp > RISK_THRESHOLDS.TEMPERATURE.NORMAL) {
      return 1;
    }

    return 0;
  }

  private parseAge(age: number | string | null | undefined): number | null {
    if (isEmptyValue(age)) {
      return null;
    }

    if (isValidNumber(age)) {
      return age;
    }

    if (isValidString(age)) {
      return parseNumericString(age);
    }

    return null;
  }

  private calculateAgeRisk(age: number | null): number {
    if (age === null) {
      return 0;
    }

    if (age >= RISK_THRESHOLDS.AGE.SENIOR) {
      return 2;
    }

    if (age >= RISK_THRESHOLDS.AGE.MIDDLE_AGE) {
      return 1;
    }

    return 0;
  }

  private hasDataQualityIssues(patient: Patient): boolean {
    const bpReading = this.parseBloodPressure(patient.blood_pressure);
    const temperature = this.parseTemperature(patient.temperature);
    const age = this.parseAge(patient.age);

    return !bpReading.isValid || temperature === null || age === null;
  }
}
