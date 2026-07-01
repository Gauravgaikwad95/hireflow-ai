import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    resume: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
      originalName: { type: String, required: true },
    },
    coverLetter: { type: String, default: null },
    linkedinUrl: { type: String, default: null },
    portfolioUrl: { type: String, default: null },
    status: {
      type: String,
      enum: ['applied', 'screening', 'shortlisted', 'interview', 'offer', 'hired', 'rejected'],
      default: 'applied',
    },
    currentStage: { type: String, default: 'Applied' },
    aiScore: { type: Number, default: null, min: 0, max: 100 },
    aiSummary: { type: String, default: null },
    aiSkillsMatch: [{ type: String }],
    aiMissingSkills: [{ type: String }],
    aiScreenedAt: { type: Date, default: null },
    notes: [
      {
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        content: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    timeline: [
      {
        stage: { type: String, required: true },
        movedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    scheduledInterviews: [
      {
        scheduledAt: { type: Date },
        interviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        type: { type: String, enum: ['phone', 'video', 'onsite'], default: 'video' },
        feedback: { type: String, default: null },
        rating: { type: Number, min: 1, max: 5, default: null },
        status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
      },
    ],
    appliedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, status: 1 });
applicationSchema.index({ company: 1, currentStage: 1 });
applicationSchema.index({ applicant: 1 });
applicationSchema.index({ company: 1, createdAt: -1 });

export default mongoose.model('Application', applicationSchema);
