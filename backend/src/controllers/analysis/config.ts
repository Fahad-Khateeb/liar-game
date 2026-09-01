// backend/src/controllers/analysis/constants.ts
export const CONFIG = {
    ANALYSIS_SERVICE_URL: process.env.ANALYSIS_SERVICE_URL || 'http://localhost:5001',
    TIMEOUT: 30000,
} as const;