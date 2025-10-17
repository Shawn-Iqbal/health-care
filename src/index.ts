import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import apiRoutes from './routes/api.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use((req: Request, _res: Response, next) => {
  console.info(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.get('/', (_req: Request, res: Response) => {
  res.json({
    name: 'Healthcare API Risk Scoring Assessment',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      runAssessment: 'POST /api/assessment/run',
      analyze: 'POST /api/patients/analyze',
      patients: 'GET /api/patients',
    },
  });
});

app.use('/api', apiRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

app.listen(PORT, () => {
  console.info(`Healthcare Risk Assessment API running on port ${PORT}`);
  console.info(`API Key: ${process.env.API_KEY ? 'Configured' : 'Missing'}`);
});

export default app;
