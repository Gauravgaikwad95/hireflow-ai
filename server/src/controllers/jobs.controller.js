import Job from '../models/Job.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { invalidateCache } from '../middleware/cacheMiddleware.js';

export const getJobs = asyncHandler(async (req, res) => {
  const {
    page = 1, limit = 12, search, type, mode, status = 'active',
    skills, company, sortBy = 'createdAt', order = 'desc',
  } = req.query;

  const query = {};
  if (status) query.status = status;
  if (type) query.type = type;
  if (mode) query.mode = mode;
  if (company) query.company = company;
  if (skills) query.skills = { $in: skills.split(',').map((s) => s.trim().toLowerCase()) };
  if (search) query.$text = { $search: search };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sortOrder = order === 'asc' ? 1 : -1;

  const [jobs, total] = await Promise.all([
    Job.find(query)
      .populate('company', 'name slug logo industry location')
      .populate('postedBy', 'name avatar')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Job.countDocuments(query),
  ]);

  return res.json(
    new ApiResponse(200, {
      jobs,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    })
  );
});

export const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('company', 'name slug logo industry location website description')
    .populate('postedBy', 'name avatar');
  if (!job) throw new ApiError(404, 'Job not found');

  await Job.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });

  return res.json(new ApiResponse(200, { job }));
});

export const createJob = asyncHandler(async (req, res) => {
  const data = req.validatedBody || req.body;
  const job = await Job.create({
    ...data,
    company: req.user.companyId,
    postedBy: req.user.userId,
    skills: data.skills?.map((s) => s.toLowerCase()) || [],
  });

  await invalidateCache('/api/v1/jobs');
  return res.status(201).json(new ApiResponse(201, { job }, 'Job created'));
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  if (job.company.toString() !== req.user.companyId?.toString()) {
    throw new ApiError(403, 'Access denied');
  }

  const updated = await Job.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('company', 'name slug logo');

  await invalidateCache('/api/v1/jobs');
  return res.json(new ApiResponse(200, { job: updated }, 'Job updated'));
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  if (job.company.toString() !== req.user.companyId?.toString()) {
    throw new ApiError(403, 'Access denied');
  }

  await Job.findByIdAndDelete(req.params.id);
  await invalidateCache('/api/v1/jobs');
  return res.json(new ApiResponse(200, {}, 'Job deleted'));
});

export const updateJobStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  if (job.company.toString() !== req.user.companyId?.toString()) throw new ApiError(403, 'Access denied');

  job.status = status;
  await job.save();
  await invalidateCache('/api/v1/jobs');
  return res.json(new ApiResponse(200, { job }, 'Job status updated'));
});

export const getCompanyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ company: req.user.companyId })
    .populate('postedBy', 'name avatar')
    .sort({ createdAt: -1 })
    .lean();
  return res.json(new ApiResponse(200, { jobs }));
});
