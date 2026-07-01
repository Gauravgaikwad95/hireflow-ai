import Application from '../models/Application.model.js';
import Job from '../models/Job.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { screenResume } from '../services/ai.service.js';
import { sendApplicationConfirmation } from '../services/email.service.js';

export const submitApplication = asyncHandler(async (req, res) => {
  const { jobId, coverLetter, linkedinUrl, portfolioUrl, resumeUrl, resumePublicId, resumeOriginalName } = req.body;

  const job = await Job.findById(jobId).populate('company', 'name');
  if (!job) throw new ApiError(404, 'Job not found');
  if (job.status !== 'active') throw new ApiError(400, 'This job is no longer accepting applications');

  const existing = await Application.findOne({ job: jobId, applicant: req.user.userId });
  if (existing) throw new ApiError(409, 'You have already applied to this job');

  const application = await Application.create({
    job: jobId,
    applicant: req.user.userId,
    company: job.company._id,
    resume: { url: resumeUrl, publicId: resumePublicId, originalName: resumeOriginalName },
    coverLetter,
    linkedinUrl,
    portfolioUrl,
    currentStage: 'Applied',
    timeline: [{ stage: 'Applied', movedBy: req.user.userId }],
  });

  await Job.findByIdAndUpdate(jobId, { $inc: { applicationCount: 1 } });

  // Async AI screening — don't await
  if (job.aiScreeningEnabled) {
    setImmediate(async () => {
      try {
        const resumeText = coverLetter || 'Resume submitted via upload';
        const result = await screenResume(
          job.title,
          job.description,
          job.requirements,
          job.skills,
          resumeText
        );
        await Application.findByIdAndUpdate(application._id, {
          aiScore: result.score,
          aiSummary: result.summary,
          aiSkillsMatch: result.matchedSkills,
          aiMissingSkills: result.missingSkills,
          aiScreenedAt: new Date(),
          status: 'screening',
          currentStage: 'Screening',
        });
      } catch (e) {
        console.error('Background AI screening failed:', e.message);
      }
    });
  }

  // Send confirmation email async
  sendApplicationConfirmation(req.user.email, req.user.name, job.title, job.company.name).catch(() => {});

  const populated = await Application.findById(application._id)
    .populate('job', 'title company')
    .populate('applicant', 'name email avatar');

  return res.status(201).json(new ApiResponse(201, { application: populated }, 'Application submitted'));
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const app = await Application.findById(req.params.id)
    .populate('job', 'title description skills requirements')
    .populate('applicant', 'name email avatar')
    .populate('notes.author', 'name avatar')
    .populate('timeline.movedBy', 'name');

  if (!app) throw new ApiError(404, 'Application not found');

  const isRecruiter = ['company_admin', 'recruiter', 'interviewer'].includes(req.user.role);
  const isApplicant = app.applicant._id.toString() === req.user.userId;
  if (!isRecruiter && !isApplicant) throw new ApiError(403, 'Access denied');

  return res.json(new ApiResponse(200, { application: app }));
});

export const getJobApplications = asyncHandler(async (req, res) => {
  const { stage, sortBy = 'appliedAt', order = 'desc', page = 1, limit = 20 } = req.query;
  const query = { job: req.params.jobId };
  if (stage) query.currentStage = stage;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [applications, total] = await Promise.all([
    Application.find(query)
      .populate('applicant', 'name email avatar')
      .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Application.countDocuments(query),
  ]);

  return res.json(new ApiResponse(200, {
    applications,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
  }));
});

export const moveApplicationStage = asyncHandler(async (req, res) => {
  const { stage, status } = req.body;
  const app = await Application.findById(req.params.id);
  if (!app) throw new ApiError(404, 'Application not found');

  app.currentStage = stage;
  if (status) app.status = status;
  app.timeline.push({ stage, movedBy: req.user.userId });
  await app.save();

  return res.json(new ApiResponse(200, { application: app }, 'Stage updated'));
});

export const addNote = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const app = await Application.findByIdAndUpdate(
    req.params.id,
    { $push: { notes: { author: req.user.userId, content } } },
    { new: true }
  ).populate('notes.author', 'name avatar');

  if (!app) throw new ApiError(404, 'Application not found');
  return res.json(new ApiResponse(200, { notes: app.notes }, 'Note added'));
});

export const scheduleInterview = asyncHandler(async (req, res) => {
  const { scheduledAt, interviewerId, type } = req.body;
  const app = await Application.findByIdAndUpdate(
    req.params.id,
    {
      $push: { scheduledInterviews: { scheduledAt, interviewer: interviewerId, type } },
      currentStage: 'Interview',
      status: 'interview',
    },
    { new: true }
  );
  if (!app) throw new ApiError(404, 'Application not found');
  return res.json(new ApiResponse(200, { application: app }, 'Interview scheduled'));
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ applicant: req.user.userId })
    .populate('job', 'title type mode location status')
    .populate('company', 'name logo')
    .sort({ appliedAt: -1 })
    .lean();
  return res.json(new ApiResponse(200, { applications }));
});
