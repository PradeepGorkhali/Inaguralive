import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(BACKEND_ROOT, '..');

let firebaseApp = null;

export function getFirebaseAdmin() {
  if (firebaseApp) return firebaseApp;

  let projectId = env.firebaseProjectId;
  const candidateConfigs = [
    path.join(BACKEND_ROOT, 'firebase-applet-config.json'),
    path.join(PROJECT_ROOT, 'firebase-applet-config.json'),
  ];

  if (!projectId) {
    for (const configPath of candidateConfigs) {
      if (fs.existsSync(configPath)) {
        try {
          const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
          if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
            projectId = parsed.projectId;
            break;
          }
        } catch {
          // ignore invalid config
        }
      }
    }
  }

  if (!projectId) {
    return null;
  }

  if (getApps().length > 0) {
    firebaseApp = getApp();
    return firebaseApp;
  }

  const appOptions = { projectId };
  if (env.firebaseServiceAccountJson) {
    const serviceAccount = JSON.parse(env.firebaseServiceAccountJson);
    appOptions.credential = cert(serviceAccount);
    appOptions.projectId = serviceAccount.project_id || projectId;
  }

  firebaseApp = initializeApp(appOptions);
  return firebaseApp;
}

export async function verifyFirebaseToken(idToken) {
  const app = getFirebaseAdmin();
  if (!app) {
    throw new Error('Firebase Admin SDK is not configured');
  }
  return getAuth(app).verifyIdToken(idToken);
}
