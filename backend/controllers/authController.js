import { env } from '../config/env.js';
import { verifyFirebaseToken, getFirebaseAdmin } from '../config/firebaseAdmin.js';
import { dataStore } from '../services/dataStore.js';
import { hashPassword, signSessionToken, verifyPassword } from '../utils/crypto.js';

function setSessionCookie(res, token) {
  const isProd = env.nodeEnv === 'production' || env.appUrl.startsWith('https://');
  res.cookie('inagura_session', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    partitioned: isProd ? true : undefined,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

export async function getBootstrapStatus(req, res) {
  const count = await dataStore.countUsers();
  const firebaseEnabled = Boolean(getFirebaseAdmin());
  res.json({
    needsBootstrap: count === 0,
    firebaseEnabled,
  });
}

export async function bootstrapSuperAdmin(req, res) {
  try {
    const existingCount = await dataStore.countUsers();
    if (existingCount > 0) {
      return res.status(403).json({
        error: 'Initial Super Admin has already been configured. Please sign in.',
      });
    }

    const { name, email, password } = req.body || {};
    if (!name || !email || !password || String(password).length < 6) {
      return res.status(400).json({
        error: 'Name, valid email, and password (minimum 6 characters) are required.',
      });
    }

    const user = await dataStore.createUser({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash: hashPassword(String(password)),
      role: 'super_admin',
      organizationId: null,
      status: 'active',
    });

    await dataStore.logActivity({
      actorId: user._id,
      actorName: user.name,
      action: 'Platform Initialized',
      targetType: 'user',
      targetId: user._id,
      details: `Super Admin account registered for ${user.email}`,
    });

    const token = signSessionToken({ userId: user._id, role: user.role });
    setSessionCookie(res, token);

    return res.status(201).json({
      user: sanitizeUser(user),
      token,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to initialize admin' });
  }
}

export async function loginWithCredentials(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await dataStore.findUserByEmail(String(email));
    if (!user || !user.passwordHash || !verifyPassword(String(password), user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.status === 'pending') {
      return res.status(403).json({
        error: 'Your organization registration is awaiting Super Admin approval.',
      });
    }
    if (user.status === 'rejected') {
      return res.status(403).json({
        error: 'Your organization registration request was declined by the Super Admin.',
      });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Account is deactivated. Contact Super Admin.' });
    }

    const organization = user.organizationId
      ? await dataStore.findOrganizationById(user.organizationId)
      : null;

    if (organization && organization.status === 'pending') {
      return res.status(403).json({
        error: 'Your organization registration is awaiting Super Admin approval.',
      });
    }
    if (organization && organization.status !== 'active') {
      return res.status(403).json({
        error: `Organization status is "${organization.status}". Access requires Super Admin activation.`,
      });
    }

    const token = signSessionToken({ userId: user._id, role: user.role });
    setSessionCookie(res, token);

    return res.json({
      user: sanitizeUser(user),
      organization,
      token,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Login failed' });
  }
}

export async function loginWithFirebase(req, res) {
  try {
    const { idToken } = req.body || {};
    if (!idToken) {
      return res.status(400).json({ error: 'Firebase ID token is required.' });
    }

    const decoded = await verifyFirebaseToken(idToken);
    let user =
      (await dataStore.findUserByFirebaseUid(decoded.uid)) ||
      (decoded.email ? await dataStore.findUserByEmail(decoded.email) : null);

    if (!user) {
      const totalUsers = await dataStore.countUsers();
      if (totalUsers === 0) {
        user = await dataStore.createUser({
          name: decoded.name || decoded.email?.split('@')[0] || 'Platform Admin',
          email: decoded.email || `${decoded.uid}@firebase.local`,
          firebaseUid: decoded.uid,
          role: 'super_admin',
          organizationId: null,
          status: 'active',
        });
      } else {
        return res.status(403).json({
          error:
            'Your Firebase account is not yet provisioned as an organization administrator. Register your organization or ask your Super Admin.',
        });
      }
    } else if (!user.firebaseUid) {
      user = await dataStore.updateUser(user._id, { firebaseUid: decoded.uid });
    }

    if (user.status === 'pending') {
      return res.status(403).json({
        error: 'Your organization registration is awaiting Super Admin approval.',
      });
    }
    if (user.status === 'rejected') {
      return res.status(403).json({
        error: 'Your organization registration request was declined.',
      });
    }
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Account is deactivated.' });
    }

    const organization = user.organizationId
      ? await dataStore.findOrganizationById(user.organizationId)
      : null;

    if (organization && organization.status !== 'active') {
      return res.status(403).json({
        error: `Organization status is "${organization.status}". Access requires Super Admin activation.`,
      });
    }

    const token = signSessionToken({ userId: user._id, role: user.role });
    setSessionCookie(res, token);

    return res.json({
      user: sanitizeUser(user),
      organization,
      token,
    });
  } catch (err) {
    return res.status(401).json({ error: err.message || 'Firebase authentication failed' });
  }
}

export async function getCurrentUser(req, res) {
  const organization = req.user.organizationId
    ? await dataStore.findOrganizationById(req.user.organizationId)
    : null;
  res.json({
    user: sanitizeUser(req.user),
    organization,
  });
}

export async function updateProfile(req, res) {
  try {
    const { name, currentPassword, newPassword } = req.body || {};
    const updates = {};
    if (name && String(name).trim()) {
      updates.name = String(name).trim();
    }
    if (newPassword) {
      if (String(newPassword).length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters.' });
      }
      if (req.user.passwordHash) {
        if (!currentPassword || !verifyPassword(String(currentPassword), req.user.passwordHash)) {
          return res.status(400).json({ error: 'Current password is incorrect.' });
        }
      }
      updates.passwordHash = hashPassword(String(newPassword));
    }
    const updated = await dataStore.updateUser(req.user._id, updates);
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update profile' });
  }
}

export async function logout(req, res) {
  res.clearCookie('inagura_session', { path: '/' });
  res.json({ ok: true });
}
