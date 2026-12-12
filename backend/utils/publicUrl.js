import { env } from '../config/env.js';

export function getPublicAppUrl(req) {
  if (env.appUrl) return env.appUrl;
  if (env.nodeEnv === 'production') {
    throw new Error(
      'APP_URL must be configured with the public frontend origin to generate public links.'
    );
  }

  const host = req.get('x-forwarded-host') || req.get('host');
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  if (host) return `${proto}://${host}`;
  throw new Error('Unable to determine the public frontend URL.');
}
