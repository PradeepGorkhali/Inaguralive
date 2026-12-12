import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    organizationId: { type: String, default: null, index: true },
    actorId: { type: String, default: '' },
    actorName: { type: String, default: 'System' },
    action: { type: String, required: true },
    targetType: { type: String, default: 'event' },
    targetId: { type: String, default: '' },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

export const ActivityLogModel =
  mongoose.models.ActivityLog || mongoose.model('ActivityLog', activityLogSchema);
