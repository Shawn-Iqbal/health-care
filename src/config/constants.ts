export const API_CONFIG = {
  BASE_URL: 'https://assessment.ksensetech.com/api',
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // milliseconds
  PAGE_LIMIT: 20, // Maximum allowed
  TIMEOUT: 10000,
} as const;

export const RISK_THRESHOLDS = {
  BP: {
    NORMAL: { systolic: 120, diastolic: 80 },
    ELEVATED: { systolic: 129, diastolic: 80 },
    STAGE_1: { systolic: 139, diastolic: 89 },
  },
  TEMPERATURE: {
    NORMAL: 99.5,
    LOW_FEVER: 100.9,
  },
  AGE: {
    MIDDLE_AGE: 40,
    SENIOR: 65,
  },
  HIGH_RISK_SCORE: 4,
  FEVER_TEMP: 99.6,
} as const;

export const HTTP_STATUS = {
  OK: 200,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;
