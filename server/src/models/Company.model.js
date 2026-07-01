import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    logo: { type: String, default: null },
    logoPublicId: { type: String, default: null },
    website: { type: String, default: null },
    industry: { type: String, default: null },
    size: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '500+'],
      default: '1-10',
    },
    description: { type: String, default: null },
    location: { type: String, default: null },
    members: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, enum: ['company_admin', 'recruiter', 'interviewer'] },
        joinedAt: { type: Date, default: Date.now },
      },
    ],
    plan: {
      type: String,
      enum: ['free', 'starter', 'growth', 'enterprise'],
      default: 'free',
    },
    pipelineStages: {
      type: [String],
      default: ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Offer', 'Hired'],
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Company', companySchema);
