// backend/src/config/index.ts
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../../.env') });
export const config = {
  port: process.env.PORT || 3000,
  host: process.env.HOST || '0.0.0.0',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/liar_game',
  jwtSecret: process.env.JWT_SECRET || 'your_super_secret_key_change_this_in_production',
  jwtExpiresIn: '100y' as const,
  env: process.env.NODE_ENV || 'development',
  challenge: {
    pickDuration: 60, 
    declareDuration: 300,
    decideDuration: 1800,
  },
};