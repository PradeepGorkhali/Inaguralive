import mongoose from 'mongoose';

const eventScanSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    eventCode: { type: String, required: true, index: true },
    scanTimestamp: { type: Date, default: Date.now, index: true },
    visitorSessionId: { type: String, required: true, index: true },
    deviceType: { type: String, default: 'mobile' },
    userAgent: { type: String, default: '' },
  },
  { timestamps: false }
);

eventScanSchema.index({ eventCode: 1, visitorSessionId: 1 });

export const EventScanModel =
  mongoose.models.EventScan || mongoose.model('EventScan', eventScanSchema);
