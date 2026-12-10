// backend/src/config/index.ts
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../../.env') });
export const config = {
  port: process.env.PORT,
  host: process.env.HOST,
  mongoUri: process.env.MONGODB_URI!,
  jwtSecret: process.env.JWT_SECRET!,
  jwtExpiresIn: '100y' as const,
  env: process.env.NODE_ENV,
  analysisURL: process.env.ANALYSIS_SERVICE_URL
};