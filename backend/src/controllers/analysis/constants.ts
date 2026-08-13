// backend/src/controllers/analysis/constants.ts
export const CONSTANTS = {
    ANALYSIS_SERVICE_URL: process.env.ANALYSIS_SERVICE_URL || 'http://localhost:5001',
    TIMEOUT: 30000,
    MAX_TRENDS: 20,
    SEGMENT_SIZE: 5,
} as const;