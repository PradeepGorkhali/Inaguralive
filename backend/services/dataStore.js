import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isMongoConnected } from '../config/db.js';
import { UserModel } from '../models/User.js';
import { OrganizationModel } from '../models/Organization.js';
import { EventModel } from '../models/Event.js';
import { EventScanModel } from '../models/EventScan.js';
import { ActivityLogModel } from '../models/ActivityLog.js';
import { ContactMessageModel } from '../models/ContactMessage.js';
import { generateConfirmToken, generateId } from '../utils/crypto.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../.inagura-data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function createSeedData() {
  const org1Id = '670000000000000000000101';
  const org2Id = '670000000000000000000102';
  const org3Id = '670000000000000000000103';
  const now = new Date().toISOString();

  return {
    users: [],
    organizations: [
      {
        _id: org1Id,
        name: 'Lalitpur Metropolitan City',
        nameNe: 'ललितपुर महानगरपालिका',
        type: 'Municipality',
        logo: '',
        address: 'Pulchowk, Lalitpur, Bagmati Province, Nepal',
        contactEmail: 'info@lalitpurmun.gov.np',
        contactPhone: '+977-1-5521234',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        _id: org2Id,
        name: 'Kaski Regional Health Authority',
        nameNe: 'कास्की क्षेत्रीय स्वास्थ्य प्राधिकरण',
        type: 'Hospital',
        logo: '',
        address: 'Pokhara-11, Gandaki Province, Nepal',
        contactEmail: 'director@kaskihealth.gov.np',
        contactPhone: '+977-61-520411',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        _id: org3Id,
        name: 'Himalayan Polytechnic & Digital Campus',
        nameNe: 'हिमालयन बहुप्राविधिक तथा डिजिटल क्याम्पस',
        type: 'School / College',
        logo: '',
        address: 'Dhulikhel, Kavrepalanchok, Nepal',
        contactEmail: 'principal@himalayanpoly.edu.np',
        contactPhone: '+977-11-490220',
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
    ],
    events: [
      {
        _id: '670000000000000000000201',
        eventCode: 'EVENT-2026-LMC1',
        confirmToken: 'demo_token_lmc_bridge_2026',
        organizationId: org1Id,
        organizationName: 'Lalitpur Metropolitan City',
        organizationLogo: '',
        eventTitle: 'Bagmati Heritage Cable Bridge Inauguration',
        eventTitleNe: 'वाग्मती सम्पदा केबल पुल समुद्घाटन समारोह',
        projectName: 'Bagmati Corridor Civic Connectivity Project',
        projectLocation: 'Pulchowk - Kupondole Corridor, Lalitpur',
        eventDate: '2026-12-18',
        eventTime: '10:30',
        chiefGuest: {
          name: 'Hon. Chiribabu Maharjan',
          designation: 'Mayor, Lalitpur Metropolitan City',
          photoUrl: '/src/assets/images/chief_guest_portrait_1797003297039.jpg',
        },
        specialGuests: [
          { name: 'Er. Ramesh Thapa', designation: 'Chief Municipal Engineer' },
          { name: 'Sita Gurung', designation: 'Provincial Infrastructure Secretary' },
        ],
        welcomeMessage:
          'We warmly welcome our Chief Guest and distinguished citizens to the digital dedication of the Bagmati Heritage Cable Bridge.',
        description:
          'Official municipal inauguration of the 240-meter pedestrian and light-transit cable-stayed bridge enhancing urban mobility across Ward 1 and Ward 10.',
        bannerImage: {
          url: '/src/assets/images/civic_bridge_banner_1797003299178.jpg',
          publicId: '',
          width: 1920,
          height: 1080,
          format: 'jpg',
          aspectRatio: '16:9',
        },
        qrCodeUrl: '/inaugurate/EVENT-2026-LMC1?token=demo_token_lmc_bridge_2026',
        qrActive: true,
        animationStyle: 'curtain',
        animationDuration: 5,
        status: 'Published',
        scanCount: 42,
        uniqueVisitors: 31,
        confirmationTimestamp: null,
        confirmedByDevice: '',
        createdBy: 'system',
        createdAt: now,
        updatedAt: now,
      },
      {
        _id: '670000000000000000000202',
        eventCode: 'EVENT-2026-KRH2',
        confirmToken: 'demo_token_krh_hospital_2026',
        organizationId: org2Id,
        organizationName: 'Kaski Regional Health Authority',
        organizationLogo: '',
        eventTitle: 'Gandaki Maternal & Trauma Wing Opening',
        eventTitleNe: 'गण्डकी मातृ तथा ट्रमा उपचार कक्ष समुद्घाटन',
        projectName: 'Regional Emergency & Diagnostics Expansion',
        projectLocation: 'Pokhara Metropolitan Ward 11',
        eventDate: '2026-12-22',
        eventTime: '11:00',
        chiefGuest: {
          name: 'Dr. Prakash Raj Poudel',
          designation: 'Minister for Social Development & Health',
          photoUrl: '/src/assets/images/chief_guest_portrait_1797003297039.jpg',
        },
        specialGuests: [
          { name: 'Dr. Anjana Adhikari', designation: 'Hospital Director' },
        ],
        welcomeMessage:
          'Dedicated to serving 450,000 residents across Gandaki Province with 24-hour critical care and digital diagnostics.',
        description:
          'Inauguration of the 120-bed maternal care and emergency trauma facility equipped with solar microgrid backup.',
        bannerImage: {
          url: '/src/assets/images/smart_hospital_banner_1797003296548.jpg',
          publicId: '',
          width: 1920,
          height: 1080,
          format: 'jpg',
          aspectRatio: '16:9',
        },
        qrCodeUrl: '/inaugurate/EVENT-2026-KRH2?token=demo_token_krh_hospital_2026',
        qrActive: true,
        animationStyle: 'golden_light',
        animationDuration: 8,
        status: 'Published',
        scanCount: 19,
        uniqueVisitors: 14,
        confirmationTimestamp: null,
        confirmedByDevice: '',
        createdBy: 'system',
        createdAt: now,
        updatedAt: now,
      },
      {
        _id: '670000000000000000000203',
        eventCode: 'EVENT-2026-HPC3',
        confirmToken: 'demo_token_hpc_library_2026',
        organizationId: org3Id,
        organizationName: 'Himalayan Polytechnic & Digital Campus',
        organizationLogo: '',
        eventTitle: 'E-Library & Robotics Innovation Center',
        eventTitleNe: 'ई-पुस्तकालय तथा रोबोटिक्स नवप्रवर्तन केन्द्र',
        projectName: 'Smart Campus Digital Learning Block',
        projectLocation: 'Dhulikhel Academic Complex',
        eventDate: '2026-11-28',
        eventTime: '09:45',
        chiefGuest: {
          name: 'Prof. Dr. Bishnu Prasad Khanal',
          designation: 'Vice Chancellor, Technical Education Council',
          photoUrl: '/src/assets/images/chief_guest_portrait_1797003297039.jpg',
        },
        specialGuests: [],
        welcomeMessage:
          'Opening new pathways for hands-on engineering and digital literacy for regional students.',
        description:
          'Completed ceremony inaugurating 180 digital workstations, open-access research archive, and fabrication lab.',
        bannerImage: {
          url: '/src/assets/images/digital_school_banner_1797003297128.jpg',
          publicId: '',
          width: 1920,
          height: 1080,
          format: 'jpg',
          aspectRatio: '16:9',
        },
        qrCodeUrl: '/inaugurate/EVENT-2026-HPC3?token=demo_token_hpc_library_2026',
        qrActive: false,
        animationStyle: 'ribbon',
        animationDuration: 5,
        status: 'Completed',
        scanCount: 118,
        uniqueVisitors: 86,
        confirmationTimestamp: '2026-11-28T04:12:18.000Z',
        confirmedByDevice: 'iPhone / Safari',
        createdBy: 'system',
        createdAt: '2026-11-20T06:00:00.000Z',
        updatedAt: '2026-11-28T04:15:00.000Z',
      },
    ],
    scans: [
      {
        _id: generateId(),
        eventId: '670000000000000000000203',
        eventCode: 'EVENT-2026-HPC3',
        scanTimestamp: '2026-11-28T04:10:00.000Z',
        visitorSessionId: 'vis-seed-1',
        deviceType: 'mobile',
        userAgent: 'iOS Safari',
      },
    ],
    activities: [
      {
        _id: generateId(),
        organizationId: org3Id,
        actorId: 'system',
        actorName: 'Prof. Dr. Bishnu Prasad Khanal',
        action: 'Inauguration Completed',
        targetType: 'event',
        targetId: 'EVENT-2026-HPC3',
        details: 'E-Library & Robotics Innovation Center inaugurated via mobile QR confirmation.',
        createdAt: '2026-11-28T04:12:18.000Z',
      },
      {
        _id: generateId(),
        organizationId: org1Id,
        actorId: 'system',
        actorName: 'Municipal Secretariat',
        action: 'Event Published',
        targetType: 'event',
        targetId: 'EVENT-2026-LMC1',
        details: 'Bagmati Heritage Cable Bridge Inauguration QR code published for smartboard display.',
        createdAt: now,
      },
    ],
    contacts: [],
  };
}

function readLocalStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2));
    return seed;
  }
  try {
    return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
  } catch {
    const seed = createSeedData();
    fs.writeFileSync(STORE_PATH, JSON.stringify(seed, null, 2));
    return seed;
  }
}

function writeLocalStore(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2));
}

function serializeDoc(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  if (obj._id) obj._id = String(obj._id);
  if (obj.organizationId) obj.organizationId = String(obj.organizationId);
  if (obj.eventId) obj.eventId = String(obj.eventId);
  return obj;
}

export const dataStore = {
  // ---- USERS ----
  async countUsers() {
    if (isMongoConnected()) return UserModel.countDocuments();
    return readLocalStore().users.length;
  },

  async findUserById(id) {
    if (isMongoConnected()) return serializeDoc(await UserModel.findById(id).lean());
    return readLocalStore().users.find((u) => u._id === String(id)) || null;
  },

  async findUserByEmail(email) {
    const normalized = String(email).trim().toLowerCase();
    if (isMongoConnected()) return serializeDoc(await UserModel.findOne({ email: normalized }).lean());
    return readLocalStore().users.find((u) => u.email === normalized) || null;
  },

  async findUserByFirebaseUid(firebaseUid) {
    if (isMongoConnected()) return serializeDoc(await UserModel.findOne({ firebaseUid }).lean());
    return readLocalStore().users.find((u) => u.firebaseUid === firebaseUid) || null;
  },

  async listUsers(filter = {}) {
    if (isMongoConnected()) {
      const query = {};
      if (filter.organizationId) query.organizationId = filter.organizationId;
      const rows = await UserModel.find(query).select('-passwordHash').sort({ createdAt: -1 }).lean();
      return rows.map(serializeDoc);
    }
    const store = readLocalStore();
    return store.users
      .filter((u) => (!filter.organizationId ? true : u.organizationId === String(filter.organizationId)))
      .map(({ passwordHash, ...rest }) => rest);
  },

  async createUser(payload) {
    if (isMongoConnected()) {
      const created = await UserModel.create(payload);
      return serializeDoc(created);
    }
    const store = readLocalStore();
    const now = new Date().toISOString();
    const user = {
      _id: generateId(),
      name: payload.name,
      email: String(payload.email).trim().toLowerCase(),
      firebaseUid: payload.firebaseUid || '',
      passwordHash: payload.passwordHash || '',
      role: payload.role || 'org_admin',
      organizationId: payload.organizationId ? String(payload.organizationId) : null,
      status: payload.status || 'active',
      createdAt: now,
      updatedAt: now,
    };
    store.users.unshift(user);
    writeLocalStore(store);
    return user;
  },

  async updateUser(id, updates) {
    if (isMongoConnected()) {
      const updated = await UserModel.findByIdAndUpdate(id, updates, { new: true }).lean();
      return serializeDoc(updated);
    }
    const store = readLocalStore();
    const idx = store.users.findIndex((u) => u._id === String(id));
    if (idx === -1) return null;
    store.users[idx] = { ...store.users[idx], ...updates, updatedAt: new Date().toISOString() };
    writeLocalStore(store);
    return store.users[idx];
  },

  async updateUsersByOrganization(organizationId, updates) {
    if (isMongoConnected()) {
      await UserModel.updateMany({ organizationId }, updates);
      return true;
    }
    const store = readLocalStore();
    const now = new Date().toISOString();
    store.users = store.users.map((u) =>
      u.organizationId === String(organizationId) ? { ...u, ...updates, updatedAt: now } : u
    );
    writeLocalStore(store);
    return true;
  },

  async deleteUser(id) {
    if (isMongoConnected()) {
      const deleted = await UserModel.findByIdAndDelete(id).lean();
      return Boolean(deleted);
    }
    const store = readLocalStore();
    const before = store.users.length;
    store.users = store.users.filter((u) => u._id !== String(id));
    writeLocalStore(store);
    return store.users.length < before;
  },

  // ---- ORGANIZATIONS ----
  async listOrganizations() {
    if (isMongoConnected()) {
      const rows = await OrganizationModel.find().sort({ createdAt: -1 }).lean();
      return rows.map(serializeDoc);
    }
    return readLocalStore().organizations;
  },

  async findOrganizationById(id) {
    if (!id) return null;
    if (isMongoConnected()) return serializeDoc(await OrganizationModel.findById(id).lean());
    return readLocalStore().organizations.find((o) => o._id === String(id)) || null;
  },

  async createOrganization(payload) {
    if (isMongoConnected()) {
      const created = await OrganizationModel.create(payload);
      return serializeDoc(created);
    }
    const store = readLocalStore();
    const now = new Date().toISOString();
    const org = {
      _id: generateId(),
      name: payload.name,
      nameNe: payload.nameNe || '',
      type: payload.type || 'Municipality',
      logo: payload.logo || '',
      address: payload.address || '',
      contactEmail: payload.contactEmail || '',
      contactPhone: payload.contactPhone || '',
      status: payload.status || 'active',
      createdAt: now,
      updatedAt: now,
    };
    store.organizations.unshift(org);
    writeLocalStore(store);
    return org;
  },

  async updateOrganization(id, updates) {
    if (isMongoConnected()) {
      const updated = await OrganizationModel.findByIdAndUpdate(id, updates, { new: true }).lean();
      return serializeDoc(updated);
    }
    const store = readLocalStore();
    const idx = store.organizations.findIndex((o) => o._id === String(id));
    if (idx === -1) return null;
    store.organizations[idx] = {
      ...store.organizations[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeLocalStore(store);
    return store.organizations[idx];
  },

  async deleteOrganization(id) {
    if (isMongoConnected()) {
      const deleted = await OrganizationModel.findByIdAndDelete(id).lean();
      if (deleted) {
        await UserModel.deleteMany({ organizationId: id });
        await EventModel.deleteMany({ organizationId: id });
      }
      return Boolean(deleted);
    }
    const store = readLocalStore();
    const before = store.organizations.length;
    store.organizations = store.organizations.filter((o) => o._id !== String(id));
    store.users = store.users.filter((u) => u.organizationId !== String(id));
    store.events = store.events.filter((e) => e.organizationId !== String(id));
    writeLocalStore(store);
    return store.organizations.length < before;
  },

  // ---- EVENTS ----
  async listEvents(filter = {}) {
    if (isMongoConnected()) {
      const query = {};
      if (filter.organizationId) query.organizationId = filter.organizationId;
      if (filter.status) query.status = filter.status;
      const rows = await EventModel.find(query).sort({ createdAt: -1 }).lean();
      return rows.map(serializeDoc);
    }
    const store = readLocalStore();
    return store.events
      .filter((e) => {
        if (filter.organizationId && e.organizationId !== String(filter.organizationId)) return false;
        if (filter.status && e.status !== filter.status) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async findEventById(id) {
    if (isMongoConnected()) return serializeDoc(await EventModel.findById(id).lean());
    return readLocalStore().events.find((e) => e._id === String(id)) || null;
  },

  async findEventByCode(eventCode) {
    if (isMongoConnected()) return serializeDoc(await EventModel.findOne({ eventCode }).lean());
    return readLocalStore().events.find((e) => e.eventCode === eventCode) || null;
  },

  async createEvent(payload) {
    if (isMongoConnected()) {
      const created = await EventModel.create(payload);
      return serializeDoc(created);
    }
    const store = readLocalStore();
    const now = new Date().toISOString();
    const evt = {
      _id: generateId(),
      ...payload,
      confirmToken: payload.confirmToken || generateConfirmToken(),
      scanCount: 0,
      uniqueVisitors: 0,
      confirmationTimestamp: null,
      confirmedByDevice: '',
      createdAt: now,
      updatedAt: now,
    };
    store.events.unshift(evt);
    writeLocalStore(store);
    return evt;
  },

  async updateEvent(id, updates) {
    if (isMongoConnected()) {
      const updated = await EventModel.findByIdAndUpdate(id, updates, { new: true }).lean();
      return serializeDoc(updated);
    }
    const store = readLocalStore();
    const idx = store.events.findIndex((e) => e._id === String(id));
    if (idx === -1) return null;
    store.events[idx] = {
      ...store.events[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeLocalStore(store);
    return store.events[idx];
  },

  async deleteEvent(id) {
    if (isMongoConnected()) {
      await EventModel.findByIdAndDelete(id);
      return true;
    }
    const store = readLocalStore();
    const before = store.events.length;
    store.events = store.events.filter((e) => e._id !== String(id));
    writeLocalStore(store);
    return store.events.length < before;
  },

  // ---- SCANS ----
  async recordEventScan({ eventId, eventCode, visitorSessionId, deviceType, userAgent }) {
    if (isMongoConnected()) {
      const existing = await EventScanModel.findOne({ eventCode, visitorSessionId }).lean();
      await EventScanModel.create({
        eventId,
        eventCode,
        visitorSessionId,
        deviceType,
        userAgent,
        scanTimestamp: new Date(),
      });
      const inc = existing ? { scanCount: 1 } : { scanCount: 1, uniqueVisitors: 1 };
      const updated = await EventModel.findByIdAndUpdate(eventId, { $inc: inc }, { new: true }).lean();
      return serializeDoc(updated);
    }
    const store = readLocalStore();
    const existing = store.scans.some(
      (s) => s.eventCode === eventCode && s.visitorSessionId === visitorSessionId
    );
    store.scans.push({
      _id: generateId(),
      eventId: String(eventId),
      eventCode,
      scanTimestamp: new Date().toISOString(),
      visitorSessionId,
      deviceType: deviceType || 'mobile',
      userAgent: userAgent || '',
    });
    const idx = store.events.findIndex((e) => e._id === String(eventId));
    if (idx !== -1) {
      store.events[idx].scanCount = (store.events[idx].scanCount || 0) + 1;
      if (!existing) {
        store.events[idx].uniqueVisitors = (store.events[idx].uniqueVisitors || 0) + 1;
      }
    }
    writeLocalStore(store);
    return idx !== -1 ? store.events[idx] : null;
  },

  async listScansByEvent(eventCode) {
    if (isMongoConnected()) {
      const rows = await EventScanModel.find({ eventCode }).sort({ scanTimestamp: -1 }).limit(100).lean();
      return rows.map(serializeDoc);
    }
    return readLocalStore()
      .scans.filter((s) => s.eventCode === eventCode)
      .slice(-100)
      .reverse();
  },

  // ---- ACTIVITIES ----
  async logActivity({ organizationId, actorId, actorName, action, targetType, targetId, details }) {
    if (isMongoConnected()) {
      const row = await ActivityLogModel.create({
        organizationId: organizationId || null,
        actorId: actorId || '',
        actorName: actorName || 'System',
        action,
        targetType: targetType || 'event',
        targetId: targetId || '',
        details: details || '',
      });
      return serializeDoc(row);
    }
    const store = readLocalStore();
    const item = {
      _id: generateId(),
      organizationId: organizationId || null,
      actorId: actorId || '',
      actorName: actorName || 'System',
      action,
      targetType: targetType || 'event',
      targetId: targetId || '',
      details: details || '',
      createdAt: new Date().toISOString(),
    };
    store.activities.unshift(item);
    store.activities = store.activities.slice(0, 200);
    writeLocalStore(store);
    return item;
  },

  async listActivities(organizationId = null, limitCount = 20) {
    if (isMongoConnected()) {
      const query = organizationId ? { organizationId } : {};
      const rows = await ActivityLogModel.find(query).sort({ createdAt: -1 }).limit(limitCount).lean();
      return rows.map(serializeDoc);
    }
    const store = readLocalStore();
    return store.activities
      .filter((a) => (!organizationId ? true : a.organizationId === String(organizationId)))
      .slice(0, limitCount);
  },

  // ---- CONTACT MESSAGES ----
  async listContactMessages() {
    if (isMongoConnected()) {
      const rows = await ContactMessageModel.find().sort({ createdAt: -1 }).lean();
      return rows.map(serializeDoc);
    }
    return readLocalStore().contacts || [];
  },

  async createContactMessage(payload) {
    if (isMongoConnected()) {
      const row = await ContactMessageModel.create({
        ...payload,
        status: payload.status || 'new',
        adminNotes: payload.adminNotes || '',
      });
      return serializeDoc(row);
    }
    const store = readLocalStore();
    const now = new Date().toISOString();
    const item = {
      _id: generateId(),
      ...payload,
      status: payload.status || 'new',
      adminNotes: payload.adminNotes || '',
      createdAt: now,
      updatedAt: now,
    };
    store.contacts.unshift(item);
    writeLocalStore(store);
    return item;
  },

  async updateContactMessage(id, updates) {
    if (isMongoConnected()) {
      const updated = await ContactMessageModel.findByIdAndUpdate(id, updates, { new: true }).lean();
      return serializeDoc(updated);
    }
    const store = readLocalStore();
    const idx = store.contacts.findIndex((c) => c._id === String(id));
    if (idx === -1) return null;
    store.contacts[idx] = {
      ...store.contacts[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeLocalStore(store);
    return store.contacts[idx];
  },

  async deleteContactMessage(id) {
    if (isMongoConnected()) {
      const deleted = await ContactMessageModel.findByIdAndDelete(id).lean();
      return Boolean(deleted);
    }
    const store = readLocalStore();
    const before = store.contacts.length;
    store.contacts = store.contacts.filter((c) => c._id !== String(id));
    writeLocalStore(store);
    return store.contacts.length < before;
  },

  async ensureSeedData() {
    if (!isMongoConnected()) return;
    try {
      const orgCount = await OrganizationModel.countDocuments();
      const eventCount = await EventModel.countDocuments();
      if (orgCount > 0 || eventCount > 0) return;

      const seed = createSeedData();
      await OrganizationModel.insertMany(seed.organizations);
      await EventModel.insertMany(seed.events);
      await ActivityLogModel.insertMany(seed.activities);
      console.log('[DB] Seeded initial civic showcase organizations and events into MongoDB.');
    } catch (err) {
      console.warn('[DB] Showcase seed skipped:', err.message);
    }
  },
};
