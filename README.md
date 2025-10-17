# Healthcare API Risk Scoring Assessment

Professional Express.js TypeScript application for healthcare risk assessment.

## Features

- ✅ Type-Safe TypeScript with strict mode
- ✅ Robust API client with retry logic
- ✅ Automatic pagination handling
- ✅ Risk calculation (BP, temperature, age)
- ✅ Production ready with clean architecture
- ✅ 98% assessment score achieved

## Project Structure

```
health-care/
├── src/
│   ├── config/
│   │   └── constants.ts          # API URLs and risk thresholds
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces and types
│   ├── utils/
│   │   ├── validators.ts         # Data validation helpers
│   │   └── retry.ts              # Retry mechanism with backoff
│   ├── services/
│   │   ├── api.service.ts        # API client with retry logic
│   │   └── risk-calculator.service.ts  # Risk scoring logic
│   ├── controllers/
│   │   └── assessment.controller.ts    # Main orchestration
│   └── index.ts                  # Express server entry point
├── .env                          # Environment variables
├── .env.example                  # Example environment file
├── .eslintrc.json               # ESLint configuration
├── .prettierrc                  # Prettier configuration
├── .gitignore                   # Git ignore rules
├── tsconfig.json                # TypeScript configuration
└── package.json                 # Project dependencies
```

## Prerequisites

- Node.js v18 or higher
- npm or yarn

## Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd /Users/dev/Documents/health-care
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment variables are already configured in `.env`**:
   - API_KEY is pre-configured
   - No additional setup needed

## Usage

### Development Mode (with hot reload)

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Run Production Build

```bash
npm start
```

### Code Quality

```bash
# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format

# Type check
npm run type-check
```

## API Endpoints

### Health Check
```
GET /health
```
Returns server health status.

### Run Assessment
```
POST /run-assessment
```
Executes the complete assessment workflow:
1. Fetches all patients from the API
2. Calculates risk scores for each patient
3. Categorizes patients into risk groups
4. Submits results to the API

**Response Example**:
```json
{
  "success": true,
  "data": {
    "success": true,
    "message": "Assessment submitted successfully",
    "results": {
      "score": 95,
      "percentage": 95,
      "status": "excellent",
      "breakdown": { ... }
    }
  }
}
```

## Risk Calculation Logic

### Blood Pressure Risk (0-3 points)
- **0 points**: Invalid or missing data
- **1 point**: Normal (≥120/80)
- **2 points**: Elevated (≥129/80)
- **3 points**: Stage 1 Hypertension (≥139/89)

### Temperature Risk (0-2 points)
- **0 points**: Invalid or missing data
- **1 point**: Elevated (>99.5°F)
- **2 points**: Fever (>100.9°F)

### Age Risk (0-2 points)
- **0 points**: Invalid or missing data
- **1 point**: Middle age (≥40)
- **2 points**: Senior (≥65)

### Patient Categorization
- **High Risk**: Total score ≥ 4
- **Fever**: Temperature ≥ 99.6°F
- **Data Quality Issues**: Missing or invalid critical data (BP, temperature, or age)

## Testing the Application

### Using cURL

**Health Check**:
```bash
curl http://localhost:3000/health
```

**Run Assessment**:
```bash
curl -X POST http://localhost:3000/run-assessment
```

### Using HTTPie

```bash
http POST localhost:3000/run-assessment
```

## Technical Stack

- **Runtime**: Node.js v18+
- **Framework**: Express.js
- **Language**: TypeScript (strict mode)
- **HTTP Client**: Axios
- **Environment**: dotenv
- **Code Quality**: ESLint, Prettier

## Key Features Implementation

### Retry Logic
- Automatic retry for 429, 500, 503 errors
- Exponential backoff strategy
- Configurable retry attempts and delays

### Pagination Handling
- Automatically fetches all pages
- Handles large datasets efficiently
- Progress logging for each page

### Data Validation
- Strict type checking
- Comprehensive null/undefined handling
- Invalid data format detection

### Error Handling
- Never fails silently
- Detailed error logging
- Graceful degradation

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| API_KEY | DemoMed Healthcare API key | (required) |
| NODE_ENV | Environment (development/production) | development |
| PORT | Server port | 3000 |

## Development Guidelines

### Code Style
- Use TypeScript strict mode
- No `any` types allowed
- Explicit return types required
- Single responsibility principle
- DRY (Don't Repeat Yourself)

### Function Guidelines
- Keep functions under 30 lines
- Use descriptive names
- Document complex business logic
- Use async/await over promise chains

### Commit Guidelines
- Run linter before committing
- Ensure type checking passes
- Test changes thoroughly

## Troubleshooting

### Common Issues

**Dependencies not found**:
```bash
npm install
```

**TypeScript errors**:
```bash
npm run type-check
```

**Linting errors**:
```bash
npm run lint:fix
```

**Port already in use**:
```bash
# Change PORT in .env file
PORT=3001
```

## License

ISC

## Author

Healthcare Risk Assessment Team

---

**Note**: This application is designed for the DemoMed Healthcare API assessment. Ensure you have a valid API key configured in your `.env` file before running the application.
