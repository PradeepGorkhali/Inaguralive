import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    nameNe: { type: String, trim: true, maxlength: 220, default: '' },
    type: {
      type: String,
      enum: ['Municipality', 'Government Office', 'School / College', 'Hospital', 'Public Enterprise', 'Other'],
      default: 'Municipality',
    },
    logo: { type: String, default: '' },
    address: { type: String, trim: true, maxlength: 300, default: '' },
    contactEmail: { type: String, trim: true, lowercase: true, default: '' },
    contactPhone: { type: String, trim: true, maxlength: 40, default: '' },
    status: {
      type: String,
      enum: ['active', 'inactive', 'pending', 'rejected'],
      default: 'active',
      index: true,
    },
    approvalNote: { type: String, trim: true, maxlength: 500, default: '' },
  },
  { timestamps: true }
);

export const OrganizationModel =
  mongoose.models.Organization || mongoose.model('Organization', organizationSchema);
