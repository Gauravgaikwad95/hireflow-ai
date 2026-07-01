import Application from '../models/Application.model.js';
import Job from '../models/Job.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { screenResume, generateJobDescription, chatAboutCandidate, analyzeSkillsGap } from '../services/ai.service.js';

export const triggerScreening = asyncHandler(async (req, res) => {
  const app = await Application.findById(req.params.applicationId)
    .populate('job', 'title description requirements skills');
  if (!app) throw new ApiError(404, 'Application not found');

  const resumeText = app.coverLetter || 'Candidate resume not available as text';
  const result = await screenResume(
    app.job.title, app.job.description,
    app.job.requirements, app.job.skills, resumeText
  );

  app.aiScore = result.score;
  app.aiSummary = result.summary;
  app.aiSkillsMatch = result.matchedSkills;
  app.aiMissingSkills = result.missingSkills;
  app.aiScreenedAt = new Date();
  await app.save();

  return res.json(new ApiResponse(200, { result }, 'AI screening complete'));
});

export const aiChat = asyncHandler(async (req, res) => {
  const { applicationId, question } = req.body;
  const app = await Application.findById(applicationId)
    .populate('applicant', 'name email')
    .populate('job', 'title skills');
  if (!app) throw new ApiError(404, 'Application not found');

  const candidateInfo = {
    name: app.applicant.name,
    aiScore: app.aiScore,
    aiSummary: app.aiSummary,
    matchedSkills: app.aiSkillsMatch,
    missingSkills: app.aiMissingSkills,
    currentStage: app.currentStage,
    jobTitle: app.job.title,
  };

  const answer = await chatAboutCandidate(candidateInfo, question);
  return res.json(new ApiResponse(200, { answer }));
});

export const generateJD = asyncHandler(async (req, res) => {
  const { brief, title } = req.body;
  if (!brief || !title) throw new ApiError(400, 'Brief and title are required');
  const result = await generateJobDescription(brief, title);
  return res.json(new ApiResponse(200, { result }));
});

export const skillsGapAnalysis = asyncHandler(async (req, res) => {
  const app = await Application.findById(req.params.applicationId)
    .populate('job', 'skills');
  if (!app) throw new ApiError(404, 'Application not found');

  const resumeText = app.coverLetter || '';
  const result = await analyzeSkillsGap(app.job.skills, resumeText);
  return res.json(new ApiResponse(200, { result }));
});
