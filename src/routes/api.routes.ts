import { Router, Request, Response } from 'express';
import { AssessmentController } from '../controllers/assessment.controller';
import { ApiService } from '../services/api.service';
import { RiskCalculatorService } from '../services/risk-calculator.service';

const router = Router();

router.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

router.get('/patients', (req: Request, res: Response) => {
  void (async (): Promise<void> => {
    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        res.status(500).json({ success: false, error: 'API_KEY not configured' });
        return;
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 5, 20);

      const apiService = new ApiService(apiKey);
      const response = await apiService.fetchPatientsPageCustom(page, limit);

      res.json({ success: true, ...response });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch patients';
      res.status(500).json({ success: false, error: errorMessage });
    }
  })();
});

router.get('/patients/all', (_req: Request, res: Response) => {
  void (async (): Promise<void> => {
    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        res.status(500).json({ success: false, error: 'API_KEY not configured' });
        return;
      }

      const apiService = new ApiService(apiKey);
      const patients = await apiService.fetchAllPatients();

      res.json({ success: true, data: patients, total: patients.length });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch patients';
      res.status(500).json({ success: false, error: errorMessage });
    }
  })();
});

router.post('/patients/analyze', (_req: Request, res: Response) => {
  void (async (): Promise<void> => {
    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        res.status(500).json({ success: false, error: 'API_KEY not configured' });
        return;
      }

      const apiService = new ApiService(apiKey);
      const riskCalculator = new RiskCalculatorService();
      
      const patients = await apiService.fetchAllPatients();
      const riskProfiles = patients.map((patient) =>
        riskCalculator.calculatePatientRisk(patient)
      );

      const highRiskPatients = riskProfiles.filter((p) => p.isHighRisk).map((p) => p.patientId);
      const feverPatients = riskProfiles.filter((p) => p.hasFever).map((p) => p.patientId);
      const dataQualityIssues = riskProfiles.filter((p) => p.hasDataQualityIssues).map((p) => p.patientId);

      res.json({
        success: true,
        analysis: {
          totalPatients: patients.length,
          highRiskPatients: { count: highRiskPatients.length, ids: highRiskPatients },
          feverPatients: { count: feverPatients.length, ids: feverPatients },
          dataQualityIssues: { count: dataQualityIssues.length, ids: dataQualityIssues },
        },
        riskProfiles: riskProfiles.map((p) => ({
          patientId: p.patientId,
          totalScore: p.scores.total,
          isHighRisk: p.isHighRisk,
          hasFever: p.hasFever,
          hasDataQualityIssues: p.hasDataQualityIssues,
        })),
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to analyze patients';
      res.status(500).json({ success: false, error: errorMessage });
    }
  })();
});

router.post('/submit-assessment', (req: Request, res: Response) => {
  void (async (): Promise<void> => {
    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        res.status(500).json({ success: false, error: 'API_KEY not configured' });
        return;
      }

      const requestBody = req.body as {
        high_risk_patients?: unknown;
        fever_patients?: unknown;
        data_quality_issues?: unknown;
      };

      const { high_risk_patients, fever_patients, data_quality_issues } = requestBody;

      if (!Array.isArray(high_risk_patients) || 
          !Array.isArray(fever_patients) || 
          !Array.isArray(data_quality_issues)) {
        res.status(400).json({
          success: false,
          error: 'Invalid request: expected arrays for high_risk_patients, fever_patients, data_quality_issues',
        });
        return;
      }

      const apiService = new ApiService(apiKey);
      const result = await apiService.submitAssessment({
        high_risk_patients,
        fever_patients,
        data_quality_issues,
      });

      res.json(result);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit assessment';
      res.status(500).json({ success: false, error: errorMessage });
    }
  })();
});

router.post('/assessment/run', (_req: Request, res: Response) => {
  void (async (): Promise<void> => {
    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        res.status(500).json({ success: false, error: 'API_KEY not configured' });
        return;
      }

      const controller = new AssessmentController(apiKey);
      const result = await controller.runAssessment();

      res.json({ success: true, data: result });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Assessment failed';
      res.status(500).json({ success: false, error: errorMessage });
    }
  })();
});

export default router;
