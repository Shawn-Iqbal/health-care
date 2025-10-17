import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_CONFIG } from '../config/constants';
import { retryWithBackoff } from '../utils/retry';
import {
  Patient,
  PatientsResponse,
  AssessmentSubmission,
  SubmissionResponse,
} from '../types';

export class ApiService {
  private axiosInstance: AxiosInstance;
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.axiosInstance = axios.create({
      baseURL: API_CONFIG.BASE_URL,
      timeout: API_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
      },
    });
  }

  async fetchAllPatients(): Promise<Patient[]> {
    const allPatients: Patient[] = [];
    let currentPage = 1;
    let hasMorePages = true;

    console.info('Starting to fetch all patients...');

    while (hasMorePages) {
      try {
        const response = await this.fetchPatientsPage(currentPage);

        if (!response || !response.data || !Array.isArray(response.data)) {
          throw new Error(`Invalid response structure from API for page ${currentPage}`);
        }

        allPatients.push(...response.data);

        console.info(
          `Fetched page ${currentPage}/${response.pagination.totalPages} - ` +
            `${response.data.length} patients (Total: ${allPatients.length}/${response.pagination.total})`
        );

        hasMorePages = response.pagination.hasNext;
        currentPage++;
      } catch (error) {
        console.error(`Error fetching page ${currentPage}:`, error);
        throw new Error(`Failed to fetch patients page ${currentPage}: ${this.getErrorMessage(error)}`);
      }
    }

    console.info(`Successfully fetched all ${allPatients.length} patients`);
    return allPatients;
  }

  private async fetchPatientsPage(page: number): Promise<PatientsResponse> {
    return retryWithBackoff(async () => {
      const response = await this.axiosInstance.get<PatientsResponse>('/patients', {
        params: {
          page,
          limit: API_CONFIG.PAGE_LIMIT,
        },
      });

      return response.data;
    });
  }

  /**
   * Fetches a single page of patients with custom limit
   * Public method for API routes
   */
  async fetchPatientsPageCustom(page: number, limit: number): Promise<PatientsResponse> {
    return retryWithBackoff(async () => {
      const response = await this.axiosInstance.get<PatientsResponse>('/patients', {
        params: {
          page,
          limit,
        },
      });

      return response.data;
    });
  }

  async submitAssessment(data: AssessmentSubmission): Promise<SubmissionResponse> {
    console.info('Submitting assessment...');
    console.info('Assessment data:', {
      high_risk_patients: data.high_risk_patients.length,
      fever_patients: data.fever_patients.length,
      data_quality_issues: data.data_quality_issues.length,
    });

    try {
      const response = await retryWithBackoff(async () => {
        return await this.axiosInstance.post<SubmissionResponse>(
          '/submit-assessment',
          data
        );
      });

      console.info('Assessment submitted successfully');
      return response.data;
    } catch (error) {
      console.error('Failed to submit assessment:', error);
      throw new Error(`Assessment submission failed: ${this.getErrorMessage(error)}`);
    }
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof AxiosError) {
      const responseData = error.response?.data as { message?: string } | undefined;
      return responseData?.message || error.message;
    }
    if (error instanceof Error) {
      return error.message;
    }
    return String(error);
  }
}
