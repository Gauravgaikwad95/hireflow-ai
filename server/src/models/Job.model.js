import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requirements: [{ type: String }],
    skills: [{ type: String, lowercase: true, trim: true }],
    location: { type: String, default: 'Remote' },
    type: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship'],
      default: 'full-time',
    },
    mode: {
      type: String,
      enum: ['onsite', 'remote', 'hybrid'],
      default: 'hybrid',
    },
    salaryMin: { type: Number, default: null },
    salaryMax: { type: Number, default: null },
    currency: { type: String, default: 'USD' },
    status: {
      type: String,
      enum: ['draft', 'active', 'paused', 'closed'],
      default: 'draft',
    },
    applicationDeadline: { type: Date, default: null },
    aiScreeningEnabled: { type: Boolean, default: true },
    aiScreeningPrompt: { type: String, default: null },
    views: { type: Number, default: 0 },
    applicationCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', description: 'text', skills: 'text' });
jobSchema.index({ company: 1, status: 1, createdAt: -1 });
jobSchema.index({ skills: 1 });
jobSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Job', jobSchema);
