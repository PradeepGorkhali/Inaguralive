import { ensureOrgAccess } from '../middleware/auth.js';
import { dataStore } from '../services/dataStore.js';
import { hashPassword } from '../utils/crypto.js';

export async function listOrganizations(req, res) {
  try {
    const all = await dataStore.listOrganizations();
    if (req.user.role === 'super_admin') {
      return res.json({ organizations: all });
    }
    const filtered = all.filter((o) => String(o._id) === String(req.user.organizationId));
    return res.json({ organizations: filtered });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function createOrganization(req, res) {
  try {
    const { name, nameNe, type, logo, address, contactEmail, contactPhone, status } =
      req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Organization name is required.' });
    }

    const allowedStatuses = ['active', 'inactive', 'pending', 'rejected'];
    const org = await dataStore.createOrganization({
      name: String(name).trim(),
      nameNe: nameNe ? String(nameNe).trim() : '',
      type: type || 'Municipality',
      logo: logo || '',
      address: address || '',
      contactEmail: contactEmail || '',
      contactPhone: contactPhone || '',
      status: allowedStatuses.includes(status) ? status : 'active',
    });

    await dataStore.logActivity({
      organizationId: org._id,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Organization Created',
      targetType: 'organization',
      targetId: org._id,
      details: `Registered organization: ${org.name}`,
    });

    return res.status(201).json({ organization: org });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function updateOrganization(req, res) {
  try {
    const { id } = req.params;
    if (!ensureOrgAccess(req, id)) {
      return res.status(403).json({ error: 'Access denied for this organization.' });
    }

    const existing = await dataStore.findOrganizationById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Organization not found.' });
    }

    const {
      name,
      nameNe,
      type,
      logo,
      address,
      contactEmail,
      contactPhone,
      status,
      approvalNote,
    } = req.body || {};
    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (nameNe !== undefined) updates.nameNe = String(nameNe).trim();
    if (type !== undefined) updates.type = type;
    if (logo !== undefined) updates.logo = logo;
    if (address !== undefined) updates.address = address;
    if (contactEmail !== undefined) updates.contactEmail = contactEmail;
    if (contactPhone !== undefined) updates.contactPhone = contactPhone;
    if (approvalNote !== undefined && req.user.role === 'super_admin') {
      updates.approvalNote = String(approvalNote).trim();
    }
    if (status !== undefined && req.user.role === 'super_admin') {
      if (['active', 'inactive', 'pending', 'rejected'].includes(status)) {
        updates.status = status;
      }
    }

    const updated = await dataStore.updateOrganization(id, updates);

    await dataStore.logActivity({
      organizationId: id,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Organization Updated',
      targetType: 'organization',
      targetId: id,
      details: `Updated profile for ${updated.name}`,
    });

    return res.json({ organization: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function deleteOrganization(req, res) {
  try {
    const { id } = req.params;
    const existing = await dataStore.findOrganizationById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Organization not found.' });
    }
    if (req.user.organizationId && String(req.user.organizationId) === String(id)) {
      return res.status(400).json({ error: 'You cannot delete your own active organization.' });
    }

    await dataStore.deleteOrganization(id);
    await dataStore.logActivity({
      organizationId: null,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Organization Deleted',
      targetType: 'organization',
      targetId: id,
      details: `Deleted organization: ${existing.name}`,
    });

    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function approveOrganization(req, res) {
  try {
    const { id } = req.params;
    const existing = await dataStore.findOrganizationById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Organization not found.' });
    }

    const updated = await dataStore.updateOrganization(id, {
      status: 'active',
      approvalNote: req.body?.approvalNote || 'Approved by Super Admin',
    });
    await dataStore.updateUsersByOrganization(id, { status: 'active' });

    await dataStore.logActivity({
      organizationId: id,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Organization Approved',
      targetType: 'organization',
      targetId: id,
      details: `Approved registration request for ${updated.name}`,
    });

    return res.json({ organization: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function rejectOrganization(req, res) {
  try {
    const { id } = req.params;
    const existing = await dataStore.findOrganizationById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Organization not found.' });
    }

    const note = req.body?.approvalNote || 'Registration declined by Super Admin';
    const updated = await dataStore.updateOrganization(id, {
      status: 'rejected',
      approvalNote: note,
    });
    await dataStore.updateUsersByOrganization(id, { status: 'rejected' });

    await dataStore.logActivity({
      organizationId: id,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Organization Rejected',
      targetType: 'organization',
      targetId: id,
      details: `Rejected registration request for ${updated.name}: ${note}`,
    });

    return res.json({ organization: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function listOrgUsers(req, res) {
  try {
    const filter =
      req.user.role === 'super_admin' ? {} : { organizationId: req.user.organizationId };
    const users = await dataStore.listUsers(filter);
    return res.json({ users });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function createOrgAdminUser(req, res) {
  try {
    const { name, email, password, organizationId, role } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({
        error: 'Name and email are required.',
      });
    }
    if (password && String(password).length < 6) {
      return res.status(400).json({
        error: 'Password must be at least 6 characters when provided.',
      });
    }

    const assignedRole = role === 'super_admin' ? 'super_admin' : 'org_admin';
    if (assignedRole === 'org_admin' && !organizationId) {
      return res.status(400).json({ error: 'Please select an organization for Organization Admin.' });
    }

    const existing = await dataStore.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'A user with this email already exists.' });
    }

    const created = await dataStore.createUser({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash: password ? hashPassword(String(password)) : '',
      role: assignedRole,
      organizationId: assignedRole === 'org_admin' ? organizationId : null,
      status: 'active',
    });

    await dataStore.logActivity({
      organizationId: created.organizationId,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Admin Account Created',
      targetType: 'user',
      targetId: created._id,
      details: `Created ${assignedRole === 'super_admin' ? 'Super Admin' : 'Organization Admin'} (${created.email})`,
    });

    const { passwordHash, ...safeUser } = created;
    return res.status(201).json({ user: safeUser });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function updateOrgAdminUser(req, res) {
  try {
    const { id } = req.params;
    const target = await dataStore.findUserById(id);
    if (!target) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const { name, email, password, organizationId, role, status } = req.body || {};
    const updates = {};

    if (name !== undefined && String(name).trim()) {
      updates.name = String(name).trim();
    }
    if (email !== undefined && String(email).trim()) {
      const normalized = String(email).trim().toLowerCase();
      if (normalized !== target.email) {
        const duplicate = await dataStore.findUserByEmail(normalized);
        if (duplicate) {
          return res.status(409).json({ error: 'Another user with this email already exists.' });
        }
        updates.email = normalized;
      }
    }
    if (password && String(password).length > 0) {
      if (String(password).length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
      }
      updates.passwordHash = hashPassword(String(password));
    }
    if (role !== undefined) {
      if (String(target._id) === String(req.user._id) && role !== 'super_admin') {
        return res.status(400).json({ error: 'You cannot downgrade your own Super Admin role.' });
      }
      updates.role = role === 'super_admin' ? 'super_admin' : 'org_admin';
    }
    if (organizationId !== undefined) {
      const effectiveRole = updates.role || target.role;
      updates.organizationId = effectiveRole === 'org_admin' ? organizationId || null : null;
    }
    if (status !== undefined && ['active', 'inactive', 'pending', 'rejected'].includes(status)) {
      if (String(target._id) === String(req.user._id) && status !== 'active') {
        return res.status(400).json({ error: 'You cannot deactivate your own account.' });
      }
      updates.status = status;
    }

    const updated = await dataStore.updateUser(id, updates);
    const { passwordHash, ...safe } = updated;

    await dataStore.logActivity({
      organizationId: safe.organizationId,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Admin Account Updated',
      targetType: 'user',
      targetId: id,
      details: `Updated user account ${safe.email}`,
    });

    return res.json({ user: safe });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function deleteOrgAdminUser(req, res) {
  try {
    const { id } = req.params;
    const target = await dataStore.findUserById(id);
    if (!target) {
      return res.status(404).json({ error: 'User not found.' });
    }
    if (String(target._id) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot delete your own account.' });
    }

    await dataStore.deleteUser(id);
    await dataStore.logActivity({
      organizationId: target.organizationId,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Admin Account Deleted',
      targetType: 'user',
      targetId: id,
      details: `Deleted user account ${target.email}`,
    });

    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function toggleUserStatus(req, res) {
  try {
    const { id } = req.params;
    const target = await dataStore.findUserById(id);
    if (!target) {
      return res.status(404).json({ error: 'User not found.' });
    }
    if (String(target._id) === String(req.user._id)) {
      return res.status(400).json({ error: 'You cannot deactivate your own account.' });
    }
    const nextStatus = target.status === 'active' ? 'inactive' : 'active';
    const updated = await dataStore.updateUser(id, { status: nextStatus });
    const { passwordHash, ...safe } = updated;
    return res.json({ user: safe });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
