import { dataStore } from '../services/dataStore.js';

export async function listContacts(req, res) {
  try {
    const contacts = await dataStore.listContactMessages();
    return res.json({ contacts });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function createContact(req, res) {
  try {
    const { name, organization, email, phone, message, status, adminNotes } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    const created = await dataStore.createContactMessage({
      name: String(name).trim(),
      organization: organization ? String(organization).trim() : '',
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : '',
      message: String(message).trim(),
      status: ['new', 'in_progress', 'resolved'].includes(status) ? status : 'new',
      adminNotes: adminNotes ? String(adminNotes).trim() : '',
    });
    return res.status(201).json({ contact: created });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function updateContact(req, res) {
  try {
    const { id } = req.params;
    const { name, organization, email, phone, message, status, adminNotes } = req.body || {};
    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (organization !== undefined) updates.organization = String(organization).trim();
    if (email !== undefined) updates.email = String(email).trim().toLowerCase();
    if (phone !== undefined) updates.phone = String(phone).trim();
    if (message !== undefined) updates.message = String(message).trim();
    if (status !== undefined && ['new', 'in_progress', 'resolved'].includes(status)) {
      updates.status = status;
    }
    if (adminNotes !== undefined) updates.adminNotes = String(adminNotes).trim();

    const updated = await dataStore.updateContactMessage(id, updates);
    if (!updated) return res.status(404).json({ error: 'Contact inquiry not found.' });
    return res.json({ contact: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function deleteContact(req, res) {
  try {
    const ok = await dataStore.deleteContactMessage(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Contact inquiry not found.' });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
