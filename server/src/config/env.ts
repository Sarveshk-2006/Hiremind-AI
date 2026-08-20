import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Helper function to safely format & URL-encode MongoDB URIs
export function formatMongoUri(rawUri: string | undefined): string {
  if (!rawUri) return 'mongodb://127.0.0.1:27017/hiremind-ai';

  let cleanUri = rawUri.trim();
  cleanUri = cleanUri.replace(/^MONGODB_URI=\s*/i, '');

  try {
    const match = cleanUri.match(/^(mongodb(?:\+srv)?:\/\/)(.*)$/);
    if (!match) return cleanUri;

    const scheme = match[1];
    const rest = match[2];

    const lastAtIndex = rest.lastIndexOf('@');
    if (lastAtIndex === -1) return cleanUri;

    const userinfo = rest.substring(0, lastAtIndex);
    let hostAndQuery = rest.substring(lastAtIndex + 1);

    const colonIndex = userinfo.indexOf(':');
    if (colonIndex === -1) return cleanUri;

    const username = userinfo.substring(0, colonIndex);
    let password = userinfo.substring(colonIndex + 1);

    if (password.startsWith('<') && password.endsWith('>')) {
      password = password.slice(1, -1);
    }

    const decodedUser = decodeURIComponent(username);
    const decodedPass = decodeURIComponent(password);

    const encodedUser = encodeURIComponent(decodedUser);
    const encodedPass = encodeURIComponent(decodedPass);

    const hostPathSplit = hostAndQuery.split('?');
    let hostPath = hostPathSplit[0];
    const query = hostPathSplit.length > 1 ? `?${hostPathSplit.slice(1).join('?')}` : '';

    if (!hostPath.includes('/') || hostPath.endsWith('/')) {
      if (!hostPath.endsWith('/')) {
        hostPath += '/';
      }
      hostPath += 'hiremind-ai';
    }

    hostAndQuery = `${hostPath}${query}`;

    return `${scheme}${encodedUser}:${encodedPass}@${hostAndQuery}`;
  } catch {
    return cleanUri;
  }
}

// Discover and load environment variables from server/.env
const possibleEnvPaths = [
  path.resolve(process.cwd(), '.env'),
  path.resolve(process.cwd(), 'server', '.env'),
  path.resolve(__dirname, '../.env'),
  path.resolve(__dirname, '../../.env'),
];

for (const envPath of possibleEnvPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

dotenv.config();

export interface AppConfig {
  port: number;
  nodeEnv: string;
  mongodbUri: string;
  clientUrl: string;
  jwtAccessSecret: string;
  jwtRefreshSecret: string;
  jwtAccessExpiresIn: string;
  jwtRefreshExpiresIn: string;
  geminiApiKey: string;
}

export const env: AppConfig = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: formatMongoUri(process.env.MONGODB_URI),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'dev_jwt_access_secret_hiremind_2026',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_jwt_refresh_secret_hiremind_2026',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
};

export const validateEnv = (): void => {
  const missing: string[] = [];
  if (!process.env.MONGODB_URI && env.nodeEnv === 'production') {
    missing.push('MONGODB_URI');
  }

  if (missing.length > 0) {
    console.warn(`[WARN] Missing critical production environment variables: ${missing.join(', ')}`);
  }
};
