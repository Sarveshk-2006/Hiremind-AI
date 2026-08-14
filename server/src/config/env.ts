import dotenv from 'dotenv';
import path from 'path';

// Load .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export interface AppConfig {
  port: number;
  nodeEnv: string;
  mongodbUri: string;
  clientUrl: string;
  jwtSecret: string;
  geminiApiKey: string;
}

export const env: AppConfig = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hiremind-ai',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  jwtSecret: process.env.JWT_SECRET || 'dev_jwt_secret_hiremind_ai_2026',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
};

export const validateEnv = (): void => {
  const missing: string[] = [];
  if (!process.env.MONGODB_URI && env.nodeEnv === 'production') {
    missing.push('MONGODB_URI');
  }
  if (!process.env.JWT_SECRET && env.nodeEnv === 'production') {
    missing.push('JWT_SECRET');
  }

  if (missing.length > 0) {
    console.warn(`[WARN] Missing critical production environment variables: ${missing.join(', ')}`);
  }
};
