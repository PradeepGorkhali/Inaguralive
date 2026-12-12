import mongoose from 'mongoose';
import { OrganizationModel } from '../models/Organization.js';
import { EventModel } from '../models/Event.js';
import { ActivityLogModel } from '../models/ActivityLog.js';
import { env } from './env.js';

let mongoConnected = false;

async function seedShowcaseIfEmpty() {
  try {
    const orgCount = await OrganizationModel.countDocuments();
    if (orgCount > 0) return;

    const org1Id = new mongoose.Types.ObjectId('670000000000000000000101');
    const org2Id = new mongoose.Types.ObjectId('670000000000000000000102');
    const org3Id = new mongoose.Types.ObjectId('670000000000000000000103');

    await OrganizationModel.insertMany([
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
      },
    ]);

    await EventModel.insertMany([
      {
        _id: new mongoose.Types.ObjectId('670000000000000000000201'),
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
        animationStyle: 'curtain_waving',
        animationDuration: 5,
        status: 'Published',
        scanCount: 42,
        uniqueVisitors: 31,
        createdBy: 'system',
      },
      {
        _id: new mongoose.Types.ObjectId('670000000000000000000202'),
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
        specialGuests: [{ name: 'Dr. Anjana Adhikari', designation: 'Hospital Director' }],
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
        createdBy: 'system',
      },
      {
        _id: new mongoose.Types.ObjectId('670000000000000000000203'),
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
        confirmationTimestamp: new Date('2026-11-28T04:12:18.000Z'),
        confirmedByDevice: 'iPhone / Safari',
        createdBy: 'system',
      },
    ]);

    await ActivityLogModel.create({
      organizationId: String(org1Id),
      actorId: 'system',
      actorName: 'Municipal Secretariat',
      action: 'Event Published',
      targetType: 'event',
      targetId: 'EVENT-2026-LMC1',
      details: 'Sample civic inauguration ceremonies seeded to MongoDB Atlas.',
    });

    console.log('[DB] Seeded initial civic showcase data into MongoDB.');
  } catch (err) {
    console.warn('[DB] Showcase seed skipped:', err.message);
  }
}

export async function connectDB() {
  if (!env.mongodbUri) {
    mongoConnected = false;
    console.log('[DB] MONGODB_URI not set. Using persistent local data store (.inagura-data).');
    return false;
  }

  try {
    await mongoose.connect(env.mongodbUri, {
      dbName: 'inagura',
      serverSelectionTimeoutMS: 8000,
    });
    mongoConnected = true;
    console.log('[DB] Connected to MongoDB Atlas via Mongoose (database: inagura).');
    await seedShowcaseIfEmpty();
    return true;
  } catch (err) {
    mongoConnected = false;
    console.warn('[DB] MongoDB connection failed, falling back to local data store:', err.message);
    return false;
  }
}

export function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}
