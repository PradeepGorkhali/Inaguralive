import mongoose from 'mongoose';

const bannerImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    width: { type: Number, default: 1920 },
    height: { type: Number, default: 1080 },
    format: { type: String, default: 'jpg' },
    aspectRatio: { type: String, default: '16:9' },
  },
  { _id: false }
);

const chiefGuestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    designation: { type: String, trim: true, maxlength: 180, default: '' },
    photoUrl: { type: String, default: '' },
  },
  { _id: false }
);

const specialGuestSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 140 },
    designation: { type: String, trim: true, maxlength: 160 },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    eventCode: { type: String, required: true, unique: true, index: true },
    confirmToken: { type: String, required: true, index: true },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    organizationName: { type: String, required: true, trim: true },
    organizationLogo: { type: String, default: '' },
    eventTitle: { type: String, required: true, trim: true, maxlength: 220 },
    eventTitleNe: { type: String, trim: true, maxlength: 260, default: '' },
    projectName: { type: String, required: true, trim: true, maxlength: 220 },
    projectLocation: { type: String, required: true, trim: true, maxlength: 240 },
    eventDate: { type: String, required: true },
    eventTime: { type: String, required: true },
    chiefGuest: { type: chiefGuestSchema, required: true },
    specialGuests: { type: [specialGuestSchema], default: [] },
    welcomeMessage: { type: String, trim: true, maxlength: 600, default: '' },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    bannerImage: { type: bannerImageSchema, required: true },
    qrCodeUrl: { type: String, default: '' },
    qrActive: { type: Boolean, default: true },
    animationStyle: {
      type: String,
      enum: [
        'curtain',
        'curtain_waving',
        'ribbon',
        'horizontal_slide',
        'vertical_reveal',
        'golden_light',
      ],
      default: 'curtain',
    },
    animationDuration: {
      type: Number,
      enum: [3, 5, 8, 10],
      default: 5,
    },
    status: {
      type: String,
      enum: ['Draft', 'Scheduled', 'Published', 'Live', 'Completed', 'Cancelled'],
      default: 'Draft',
      index: true,
    },
    scanCount: { type: Number, default: 0 },
    uniqueVisitors: { type: Number, default: 0 },
    lampIgnited: { type: Boolean, default: false },
    lampIgnitedAt: { type: Date, default: null },
    confirmationTimestamp: { type: Date, default: null },
    confirmedByDevice: { type: String, default: '' },
    createdBy: { type: String, default: '' },
  },
  { timestamps: true }
);

eventSchema.index({ organizationId: 1, status: 1, createdAt: -1 });

export const EventModel = mongoose.models.Event || mongoose.model('Event', eventSchema);
