import Company from '../models/Company.model.js';
import User from '../models/User.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const createCompany = asyncHandler(async (req, res) => {
  const { name, website, industry, size, description, location } = req.body;
  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now().toString().slice(-4);

  const company = await Company.create({
    name, slug, website, industry, size, description, location,
    members: [{ user: req.user.userId, role: 'company_admin' }],
  });

  await User.findByIdAndUpdate(req.user.userId, { company: company._id, role: 'company_admin' });
  return res.status(201).json(new ApiResponse(201, { company }, 'Company created'));
});

export const getCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id).populate('members.user', 'name email avatar role');
  if (!company) throw new ApiError(404, 'Company not found');
  return res.json(new ApiResponse(200, { company }));
});

export const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndUpdate(req.user.companyId, req.body, { new: true });
  if (!company) throw new ApiError(404, 'Company not found');
  return res.json(new ApiResponse(200, { company }, 'Company updated'));
});

export const updatePipelineStages = asyncHandler(async (req, res) => {
  const { stages } = req.body;
  const company = await Company.findByIdAndUpdate(
    req.user.companyId,
    { pipelineStages: stages },
    { new: true }
  );
  return res.json(new ApiResponse(200, { stages: company.pipelineStages }, 'Pipeline stages updated'));
});

export const inviteMember = asyncHandler(async (req, res) => {
  const { email, role } = req.body;
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(404, 'User not found. Ask them to register first.');

  await Company.findByIdAndUpdate(req.user.companyId, {
    $push: { members: { user: user._id, role } },
  });
  await User.findByIdAndUpdate(user._id, { company: req.user.companyId, role });

  return res.json(new ApiResponse(200, {}, 'Member invited'));
});
