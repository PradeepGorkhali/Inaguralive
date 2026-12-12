import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

const envPath = path.join(BACKEND_ROOT, '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const fallbackSessionSecret = crypto.randomBytes(32).toString('hex');
const integratedMode = process.env.INTEGRATED_MODE === 'true';
const nodeEnv = process.env.NODE_ENV || 'development';
const appUrl =
  process.env.APP_URL?.trim() || (nodeEnv === 'production' ? '' : 'http://localhost:3000');

export const env = {
  integratedMode,
  port: Number(process.env.PORT) || (integratedMode ? 3000 : 5000),
  nodeEnv,
  appUrl: appUrl.replace(/\/+$/, ''),
  mongodbUri: process.env.MONGODB_URI || '',
  sessionSecret: process.env.SESSION_SECRET || fallbackSessionSecret,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  firebaseServiceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '',
  firebaseProjectId:
    process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || '',
};

export function isCloudinaryConfigured() {
  return Boolean(
    env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
  );
}
