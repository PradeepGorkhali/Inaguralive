import { verifyFirebaseToken } from '../config/firebaseAdmin.js';
import { dataStore } from '../services/dataStore.js';
import { sanitizeInput, verifySessionToken } from '../utils/crypto.js';

function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader) return map;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      map[k] = v;
    }
  });
  return map;
}

export function sanitizeRequest(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeInput(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeInput(req.query);
  }
  next();
}

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const cookies = parseCookies(req.headers.cookie);
    const cookieToken = cookies.inagura_session || '';
    const token = bearer || cookieToken;

    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    // 1. Check server-signed session token first
    const sessionPayload = verifySessionToken(token);
    if (sessionPayload && sessionPayload.userId) {
      const user = await dataStore.findUserById(sessionPayload.userId);
      if (!user || user.status !== 'active') {
        return res.status(401).json({ error: 'Account inactive or not found' });
      }
      req.user = user;
      return next();
    }

    // 2. Otherwise try Firebase Admin ID token verification
    const decodedFirebase = await verifyFirebaseToken(token);
    let user =
      (await dataStore.findUserByFirebaseUid(decodedFirebase.uid)) ||
      (decodedFirebase.email ? await dataStore.findUserByEmail(decodedFirebase.email) : null);

    if (!user || user.status !== 'active') {
      return res.status(403).json({ error: 'User account not authorized for INAGURA admin access' });
    }

    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired authentication token' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions for this action' });
    }
    next();
  };
}

export function ensureOrgAccess(req, targetOrgId) {
  if (!req.user) return false;
  if (req.user.role === 'super_admin') return true;
  return Boolean(req.user.organizationId && String(req.user.organizationId) === String(targetOrgId));
}
