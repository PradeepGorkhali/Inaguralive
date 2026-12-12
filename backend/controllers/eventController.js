import { env } from '../config/env.js';
import { ensureOrgAccess } from '../middleware/auth.js';
import { dataStore } from '../services/dataStore.js';
import { buildGuestInauguratePath, generateQrAssets } from '../services/qrService.js';
import { emitEventUpdated, emitToEventRoom, getRoomPresenceSummary } from '../socket/inaugurationSocket.js';
import { generateConfirmToken, generateEventCode } from '../utils/crypto.js';

function getBaseUrl(req) {
  if (env.appUrl) return env.appUrl;
  if (env.nodeEnv === 'production') {
    throw new Error(
      'APP_URL must be configured with the public frontend origin to generate QR codes.'
    );
  }

  const host = req.get('x-forwarded-host') || req.get('host');
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  if (host) return `${proto}://${host}`;
  throw new Error('Unable to determine the public frontend URL to generate QR codes.');
}

export async function listEvents(req, res) {
  try {
    const { status, organizationId, search } = req.query;
    const filter = {};
    if (req.user.role !== 'super_admin') {
      filter.organizationId = req.user.organizationId;
    } else if (organizationId) {
      filter.organizationId = String(organizationId);
    }
    if (status && status !== 'All') {
      filter.status = String(status);
    }

    let events = await dataStore.listEvents(filter);
    if (search) {
      const q = String(search).toLowerCase();
      events = events.filter(
        (e) =>
          e.eventTitle.toLowerCase().includes(q) ||
          e.projectName.toLowerCase().includes(q) ||
          e.organizationName.toLowerCase().includes(q) ||
          e.eventCode.toLowerCase().includes(q) ||
          (e.chiefGuest?.name || '').toLowerCase().includes(q)
      );
    }

    return res.json({ events });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function getEventById(req, res) {
  try {
    const event = await dataStore.findEventById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    if (!ensureOrgAccess(req, event.organizationId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }
    const scans = await dataStore.listScansByEvent(event.eventCode);
    const presence = getRoomPresenceSummary(event.eventCode);
    return res.json({ event, scans, presence });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function createEvent(req, res) {
  try {
    const body = req.body || {};
    let orgId =
      req.user.role === 'super_admin'
        ? body.organizationId || req.user.organizationId
        : req.user.organizationId;

    let org = orgId ? await dataStore.findOrganizationById(orgId) : null;
    if (!org && req.user.role === 'super_admin') {
      const orgs = await dataStore.listOrganizations();
      org = orgs[0] || null;
      orgId = org?._id || null;
    }

    if (!org) {
      return res.status(400).json({
        error: 'An active organization is required to create an event.',
      });
    }

    if (
      !body.eventTitle ||
      !body.projectName ||
      !body.projectLocation ||
      !body.eventDate ||
      !body.eventTime ||
      !body.chiefGuest?.name ||
      !body.bannerImage?.url
    ) {
      return res.status(400).json({
        error:
          'Event Title, Project Name, Location, Date, Time, Chief Guest Name, and Official Banner Image are required.',
      });
    }

    const eventCode = generateEventCode();
    const confirmToken = generateConfirmToken();
    const qrCodeUrl = buildGuestInauguratePath(eventCode, confirmToken);
    const allowedDurations = [3, 5, 8, 10];
    const duration = allowedDurations.includes(Number(body.animationDuration))
      ? Number(body.animationDuration)
      : 5;

    const validStatuses = ['Draft', 'Scheduled', 'Published'];
    const initialStatus = validStatuses.includes(body.status) ? body.status : 'Draft';

    const created = await dataStore.createEvent({
      eventCode,
      confirmToken,
      organizationId: org._id,
      organizationName: body.organizationName || org.name,
      organizationLogo: body.organizationLogo !== undefined ? body.organizationLogo : org.logo || '',
      eventTitle: String(body.eventTitle).trim(),
      eventTitleNe: body.eventTitleNe ? String(body.eventTitleNe).trim() : '',
      projectName: String(body.projectName).trim(),
      projectLocation: String(body.projectLocation).trim(),
      eventDate: String(body.eventDate),
      eventTime: String(body.eventTime),
      chiefGuest: {
        name: String(body.chiefGuest.name).trim(),
        designation: body.chiefGuest.designation ? String(body.chiefGuest.designation).trim() : '',
        photoUrl: body.chiefGuest.photoUrl || '',
      },
      specialGuests: Array.isArray(body.specialGuests) ? body.specialGuests.slice(0, 10) : [],
      welcomeMessage: body.welcomeMessage ? String(body.welcomeMessage).trim() : '',
      description: body.description ? String(body.description).trim() : '',
      bannerImage: body.bannerImage,
      qrCodeUrl,
      qrActive: true,
      animationStyle: body.animationStyle || 'curtain',
      animationDuration: duration,
      status: initialStatus,
      createdBy: req.user._id,
    });

    await dataStore.logActivity({
      organizationId: org._id,
      actorId: req.user._id,
      actorName: req.user.name,
      action: initialStatus === 'Published' ? 'Event Published' : 'Event Created',
      targetType: 'event',
      targetId: created.eventCode,
      details: `${created.eventTitle} (${created.status})`,
    });

    emitEventUpdated(created);
    return res.status(201).json({ event: created });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function updateEvent(req, res) {
  try {
    const existing = await dataStore.findEventById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Event not found.' });
    if (!ensureOrgAccess(req, existing.organizationId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const body = req.body || {};
    // Preserve eventCode, confirmToken, and qrCodeUrl across updates!
    const updates = {};
    const scalarFields = [
      'organizationName',
      'organizationLogo',
      'eventTitle',
      'eventTitleNe',
      'projectName',
      'projectLocation',
      'eventDate',
      'eventTime',
      'welcomeMessage',
      'description',
      'animationStyle',
      'status',
    ];
    for (const f of scalarFields) {
      if (body[f] !== undefined) updates[f] = body[f];
    }
    if (body.animationDuration !== undefined) {
      const d = Number(body.animationDuration);
      if ([3, 5, 8, 10].includes(d)) updates.animationDuration = d;
    }
    if (body.chiefGuest) updates.chiefGuest = body.chiefGuest;
    if (body.specialGuests) updates.specialGuests = body.specialGuests;
    if (body.bannerImage?.url) updates.bannerImage = body.bannerImage;

    const updated = await dataStore.updateEvent(existing._id, updates);

    await dataStore.logActivity({
      organizationId: existing.organizationId,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Event Updated',
      targetType: 'event',
      targetId: existing.eventCode,
      details: `Updated details or banner for ${updated.eventTitle}`,
    });

    emitEventUpdated(updated);
    return res.json({ event: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function deleteEvent(req, res) {
  try {
    const existing = await dataStore.findEventById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Event not found.' });
    if (!ensureOrgAccess(req, existing.organizationId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }
    await dataStore.deleteEvent(existing._id);
    await dataStore.logActivity({
      organizationId: existing.organizationId,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Event Deleted',
      targetType: 'event',
      targetId: existing.eventCode,
      details: `Removed event ${existing.eventTitle}`,
    });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function getEventQrAssets(req, res) {
  try {
    const event = await dataStore.findEventById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    if (!ensureOrgAccess(req, event.organizationId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const baseUrl = getBaseUrl(req);
    const guestUrl = `${baseUrl}${buildGuestInauguratePath(event.eventCode, event.confirmToken)}`;
    const presentationUrl = `${baseUrl}/presentation/${event.eventCode}`;
    const qr = await generateQrAssets(guestUrl);

    return res.json({
      eventCode: event.eventCode,
      qrActive: event.qrActive,
      guestUrl,
      presentationUrl,
      pngDataUrl: qr.pngDataUrl,
      svgString: qr.svgString,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function regenerateQr(req, res) {
  try {
    const existing = await dataStore.findEventById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Event not found.' });
    if (!ensureOrgAccess(req, existing.organizationId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const confirmToken = generateConfirmToken();
    const qrCodeUrl = buildGuestInauguratePath(existing.eventCode, confirmToken);
    const updated = await dataStore.updateEvent(existing._id, {
      confirmToken,
      qrCodeUrl,
      qrActive: true,
    });

    await dataStore.logActivity({
      organizationId: existing.organizationId,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'QR Regenerated',
      targetType: 'event',
      targetId: existing.eventCode,
      details: `Generated fresh security token for ${existing.eventTitle}`,
    });

    emitEventUpdated(updated);
    return res.json({ event: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function toggleQrAccess(req, res) {
  try {
    const existing = await dataStore.findEventById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Event not found.' });
    if (!ensureOrgAccess(req, existing.organizationId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const updated = await dataStore.updateEvent(existing._id, {
      qrActive: !existing.qrActive,
    });

    await dataStore.logActivity({
      organizationId: existing.organizationId,
      actorId: req.user._id,
      actorName: req.user.name,
      action: updated.qrActive ? 'QR Activated' : 'QR Deactivated',
      targetType: 'event',
      targetId: existing.eventCode,
      details: `${updated.eventTitle} QR access ${updated.qrActive ? 'enabled' : 'disabled'}`,
    });

    emitEventUpdated(updated);
    return res.json({ event: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function previewTrigger(req, res) {
  try {
    const event = await dataStore.findEventById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    if (!ensureOrgAccess(req, event.organizationId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    emitToEventRoom(event.eventCode, 'preview_inauguration', {
      eventCode: event.eventCode,
      animationStyle: event.animationStyle,
      animationDuration: event.animationDuration,
      bannerImage: event.bannerImage,
      eventTitle: event.eventTitle,
      chiefGuest: event.chiefGuest,
      isPreview: true,
    });

    return res.json({ ok: true, message: 'Preview animation sent to big screen.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function manualTrigger(req, res) {
  try {
    const event = await dataStore.findEventById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    if (!ensureOrgAccess(req, event.organizationId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    if (event.status === 'Completed') {
      return res.status(409).json({ error: 'Event is already completed. Reset first to re-run.' });
    }

    const confirmationTimestamp = new Date().toISOString();
    const updated = await dataStore.updateEvent(event._id, {
      status: 'Live',
      confirmationTimestamp,
      confirmedByDevice: `Admin Console (${req.user.name})`,
    });

    emitToEventRoom(event.eventCode, 'inauguration_started', {
      eventCode: event.eventCode,
      animationStyle: updated.animationStyle,
      animationDuration: updated.animationDuration,
      bannerImage: updated.bannerImage,
      eventTitle: updated.eventTitle,
      chiefGuest: updated.chiefGuest,
      confirmationTimestamp,
      isPreview: false,
    });
    emitEventUpdated(updated);

    setTimeout(async () => {
      try {
        const current = await dataStore.findEventById(event._id);
        if (current && current.status === 'Live') {
          const completed = await dataStore.updateEvent(event._id, { status: 'Completed' });
          emitEventUpdated(completed);
        }
      } catch {
        // ignore timer failure
      }
    }, (Number(updated.animationDuration || 5) + 4) * 1000);

    await dataStore.logActivity({
      organizationId: event.organizationId,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Manual Inauguration Triggered',
      targetType: 'event',
      targetId: event.eventCode,
      details: `Authorized manual launch on smartboard for ${event.eventTitle}`,
    });

    return res.json({ event: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function resetPresentation(req, res) {
  try {
    const event = await dataStore.findEventById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    if (!ensureOrgAccess(req, event.organizationId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const updated = await dataStore.updateEvent(event._id, {
      status: 'Published',
      qrActive: true,
      lampIgnited: false,
      lampIgnitedAt: null,
      confirmationTimestamp: null,
      confirmedByDevice: '',
    });

    emitToEventRoom(event.eventCode, 'presentation_reset', {
      eventCode: event.eventCode,
    });
    emitEventUpdated(updated);

    await dataStore.logActivity({
      organizationId: event.organizationId,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Presentation Reset',
      targetType: 'event',
      targetId: event.eventCode,
      details: `Reset ${event.eventTitle} back to Published waiting state`,
    });

    return res.json({ event: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function cancelCeremony(req, res) {
  try {
    const event = await dataStore.findEventById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found.' });
    if (!ensureOrgAccess(req, event.organizationId)) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const updated = await dataStore.updateEvent(event._id, {
      status: 'Cancelled',
      qrActive: false,
    });

    emitToEventRoom(event.eventCode, 'ceremony_cancelled', {
      eventCode: event.eventCode,
    });
    emitEventUpdated(updated);

    await dataStore.logActivity({
      organizationId: event.organizationId,
      actorId: req.user._id,
      actorName: req.user.name,
      action: 'Ceremony Cancelled',
      targetType: 'event',
      targetId: event.eventCode,
      details: `Emergency cancellation triggered for ${event.eventTitle}`,
    });

    return res.json({ event: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
