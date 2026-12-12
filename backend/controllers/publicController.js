import { env } from '../config/env.js';
import { dataStore } from '../services/dataStore.js';
import { buildGuestInauguratePath, generateQrAssets } from '../services/qrService.js';
import { emitEventUpdated, emitToEventRoom } from '../socket/inaugurationSocket.js';
import { hashPassword } from '../utils/crypto.js';

function getBaseUrl(req) {
  const host = req.get('x-forwarded-host') || req.get('host');
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  if (host) return `${proto}://${host}`;
  return env.appUrl;
}

function toPublicEvent(event, includeQrUrl = false) {
  if (!event) return null;
  return {
    _id: event._id,
    eventCode: event.eventCode,
    organizationId: event.organizationId,
    organizationName: event.organizationName,
    organizationLogo: event.organizationLogo,
    eventTitle: event.eventTitle,
    eventTitleNe: event.eventTitleNe,
    projectName: event.projectName,
    projectLocation: event.projectLocation,
    eventDate: event.eventDate,
    eventTime: event.eventTime,
    chiefGuest: event.chiefGuest,
    specialGuests: event.specialGuests,
    welcomeMessage: event.welcomeMessage,
    description: event.description,
    bannerImage: event.bannerImage,
    qrActive: event.qrActive,
    animationStyle: event.animationStyle,
    animationDuration: event.animationDuration,
    status: event.status,
    scanCount: event.scanCount,
    uniqueVisitors: event.uniqueVisitors,
    lampIgnited: Boolean(event.lampIgnited),
    lampIgnitedAt: event.lampIgnitedAt || null,
    confirmationTimestamp: event.confirmationTimestamp,
    ...(includeQrUrl ? { guestPath: buildGuestInauguratePath(event.eventCode, event.confirmToken) } : {}),
  };
}

export async function getShowcaseEvents(req, res) {
  try {
    const events = await dataStore.listEvents();
    const visible = events
      .filter((e) => ['Published', 'Live', 'Completed'].includes(e.status))
      .slice(0, 6)
      .map((e) => toPublicEvent(e, e.status === 'Published'));
    return res.json({ events: visible });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function getPresentationEvent(req, res) {
  try {
    const { eventCode } = req.params;
    const event = await dataStore.findEventByCode(eventCode);
    if (!event) {
      return res.status(404).json({ error: 'Inauguration event not found.' });
    }

    const baseUrl = getBaseUrl(req);
    const guestUrl = `${baseUrl}${buildGuestInauguratePath(event.eventCode, event.confirmToken)}`;
    const qr = await generateQrAssets(guestUrl);

    return res.json({
      event: toPublicEvent(event),
      qrPngDataUrl: qr.pngDataUrl,
      guestUrl,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function recordGuestScan(req, res) {
  try {
    const { eventCode } = req.params;
    const { token, visitorSessionId, deviceType } = req.body || {};

    const event = await dataStore.findEventByCode(eventCode);
    if (!event) {
      return res.status(404).json({ error: 'Inauguration event not found.' });
    }

    if (!token || token !== event.confirmToken) {
      return res.status(403).json({
        error: 'Invalid or expired QR security token. Please scan the latest QR code on the stage screen.',
      });
    }

    const updated = await dataStore.recordEventScan({
      eventId: event._id,
      eventCode: event.eventCode,
      visitorSessionId: visitorSessionId || `guest-${Date.now()}`,
      deviceType: deviceType || 'mobile',
      userAgent: req.headers['user-agent'] || '',
    });

    emitEventUpdated(updated);

    return res.json({
      event: toPublicEvent(updated),
      eligibleToConfirm:
        updated.qrActive && updated.status === 'Published' && !updated.confirmationTimestamp,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function igniteOilLamp(req, res) {
  try {
    const { eventCode } = req.params;
    const { token, deviceType } = req.body || {};

    const event = await dataStore.findEventByCode(eventCode);
    if (!event) {
      return res.status(404).json({ error: 'Inauguration event not found.' });
    }

    if (!token || token !== event.confirmToken) {
      return res.status(403).json({ error: 'Unauthorized QR security token.' });
    }

    if (!event.qrActive) {
      return res.status(403).json({ error: 'QR access has been deactivated by the administrator.' });
    }

    if (event.status === 'Cancelled' || event.status === 'Draft') {
      return res.status(400).json({
        error: `Event is currently "${event.status}" and is not active for lamp ignition.`,
      });
    }

    const alreadyLit = Boolean(event.lampIgnited);
    const lampIgnitedAt = event.lampIgnitedAt || new Date().toISOString();
    const updated = alreadyLit
      ? event
      : await dataStore.updateEvent(event._id, {
          lampIgnited: true,
          lampIgnitedAt,
        });

    emitToEventRoom(event.eventCode, 'lamp_ignited', {
      eventCode: updated.eventCode,
      lampIgnited: true,
      lampIgnitedAt: updated.lampIgnitedAt || lampIgnitedAt,
      deviceType: deviceType || 'Smartphone',
    });
    emitEventUpdated(updated);

    if (!alreadyLit) {
      await dataStore.logActivity({
        organizationId: event.organizationId,
        actorId: 'chief_guest',
        actorName: event.chiefGuest?.name || 'Chief Guest',
        action: 'Oil Lamp Lit Up',
        targetType: 'event',
        targetId: event.eventCode,
        details: `${event.chiefGuest?.name || 'Chief Guest'} lit up the ceremonial oil lamp via mobile`,
      });
    }

    return res.json({
      ok: true,
      event: toPublicEvent(updated),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function confirmInauguration(req, res) {
  try {
    const { eventCode } = req.params;
    const { token, deviceType } = req.body || {};

    const event = await dataStore.findEventByCode(eventCode);
    if (!event) {
      return res.status(404).json({ error: 'Inauguration event not found.' });
    }

    if (!token || token !== event.confirmToken) {
      return res.status(403).json({ error: 'Unauthorized confirmation token.' });
    }

    if (!event.qrActive) {
      return res.status(403).json({ error: 'QR confirmation has been deactivated by the administrator.' });
    }

    if (event.status === 'Completed' || event.status === 'Live' || event.confirmationTimestamp) {
      return res.status(409).json({
        error: 'This inauguration has already been confirmed and started.',
        event: toPublicEvent(event),
      });
    }

    if (event.status !== 'Published') {
      return res.status(400).json({
        error: `Event is currently "${event.status}" and is not open for inauguration.`,
      });
    }

    const confirmationTimestamp = new Date().toISOString();
    const updated = await dataStore.updateEvent(event._id, {
      status: 'Live',
      confirmationTimestamp,
      confirmedByDevice: deviceType || req.headers['user-agent']?.slice(0, 80) || 'Smartphone',
    });

    emitToEventRoom(event.eventCode, 'inauguration_started', {
      eventCode: updated.eventCode,
      animationStyle: updated.animationStyle,
      animationDuration: updated.animationDuration,
      bannerImage: updated.bannerImage,
      eventTitle: updated.eventTitle,
      chiefGuest: updated.chiefGuest,
      confirmationTimestamp,
      isPreview: false,
    });
    emitEventUpdated(updated);

    // Transition Live -> Completed after 3s countdown + animationDuration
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
      actorId: 'chief_guest',
      actorName: event.chiefGuest?.name || 'Chief Guest',
      action: 'Inauguration Confirmed',
      targetType: 'event',
      targetId: event.eventCode,
      details: `${event.eventTitle} confirmed via mobile QR scan`,
    });

    return res.json({
      ok: true,
      event: toPublicEvent(updated),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function submitContactMessage(req, res) {
  try {
    const { name, organization, email, phone, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    const saved = await dataStore.createContactMessage({
      name: String(name).trim(),
      organization: organization ? String(organization).trim() : '',
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : '',
      message: String(message).trim(),
    });
    return res.status(201).json({ ok: true, id: saved._id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export async function registerOrganization(req, res) {
  try {
    const {
      organizationName,
      organizationNameNe,
      organizationType,
      address,
      contactEmail,
      contactPhone,
      adminName,
      adminEmail,
      password,
    } = req.body || {};

    if (!organizationName || !adminName || !adminEmail || !password) {
      return res.status(400).json({
        error: 'Organization name, administrator name, email, and password are required.',
      });
    }
    if (String(password).length < 6) {
      return res.status(400).json({
        error: 'Password must be at least 6 characters.',
      });
    }

    const normalizedEmail = String(adminEmail).trim().toLowerCase();
    const existingUser = await dataStore.findUserByEmail(normalizedEmail);
    if (existingUser) {
      return res.status(409).json({
        error: 'An account with this administrator email already exists.',
      });
    }

    const org = await dataStore.createOrganization({
      name: String(organizationName).trim(),
      nameNe: organizationNameNe ? String(organizationNameNe).trim() : '',
      type: organizationType || 'Municipality',
      logo: '',
      address: address ? String(address).trim() : '',
      contactEmail: contactEmail ? String(contactEmail).trim().toLowerCase() : normalizedEmail,
      contactPhone: contactPhone ? String(contactPhone).trim() : '',
      status: 'pending',
    });

    const user = await dataStore.createUser({
      name: String(adminName).trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(String(password)),
      role: 'org_admin',
      organizationId: org._id,
      status: 'pending',
    });

    await dataStore.logActivity({
      organizationId: org._id,
      actorId: user._id,
      actorName: user.name,
      action: 'Organization Registration Requested',
      targetType: 'organization',
      targetId: org._id,
      details: `${org.name} requested onboarding (${normalizedEmail})`,
    });

    return res.status(201).json({
      ok: true,
      organization: org,
      message: 'Registration submitted. Awaiting Super Admin approval.',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

export function downloadIosAppProfile(req, res) {
  const baseUrl = getBaseUrl(req);
  const safeHost = baseUrl.replace(/^https?:\/\//, '').replace(/[^a-zA-Z0-9.-]/g, '');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>FullScreen</key>
      <true/>
      <key>IsRemovable</key>
      <true/>
      <key>Label</key>
      <string>INAGURA</string>
      <key>PayloadDescription</key>
      <string>Installs the INAGURA Digital Inauguration System standalone app.</string>
      <key>PayloadDisplayName</key>
      <string>INAGURA App</string>
      <key>PayloadIdentifier</key>
      <string>app.inagura.webclip.${safeHost}</string>
      <key>PayloadType</key>
      <string>com.apple.webClip.managed</string>
      <key>PayloadUUID</key>
      <string>8C4E91E2-7B3B-4E91-9A11-62B2B9D3A101</string>
      <key>PayloadVersion</key>
      <integer>1</integer>
      <key>Precomposed</key>
      <true/>
      <key>URL</key>
      <string>${baseUrl}/</string>
    </dict>
  </array>
  <key>PayloadDescription</key>
  <string>Official INAGURA Digital Inauguration System App Installer for iOS</string>
  <key>PayloadDisplayName</key>
  <string>INAGURA – Digital Inauguration System</string>
  <key>PayloadIdentifier</key>
  <string>app.inagura.profile.${safeHost}</string>
  <key>PayloadOrganization</key>
  <string>INAGURA</string>
  <key>PayloadRemovalDisallowed</key>
  <false/>
  <key>PayloadType</key>
  <string>Configuration</string>
  <key>PayloadUUID</key>
  <string>7B3A91C0-5A19-4F81-8C12-90C1E2D4B202</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
</dict>
</plist>`;

  res.setHeader('Content-Type', 'application/x-apple-aspen-config');
  res.setHeader('Content-Disposition', 'attachment; filename="INAGURA-iOS-App.mobileconfig"');
  return res.send(xml);
}

