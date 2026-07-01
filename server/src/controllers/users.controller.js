import User from '../models/User.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { cloudinary } from '../config/cloudinary.js';

/** GET /users/profile — own profile */
export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId)
    .populate('company', 'name slug logo plan pipelineStages industry location');
  if (!user) throw new ApiError(404, 'User not found');
  return res.json(new ApiResponse(200, { user }));
});

/** PATCH /users/profile — update name / email */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;

  if (email) {
    const exists = await User.findOne({ email, _id: { $ne: req.user.userId } });
    if (exists) throw new ApiError(409, 'Email already in use');
  }

  const user = await User.findByIdAndUpdate(
    req.user.userId,
    { ...(name && { name }), ...(email && { email }) },
    { new: true, runValidators: true }
  ).populate('company', 'name slug logo');

  return res.json(new ApiResponse(200, { user }, 'Profile updated'));
});

/** PATCH /users/avatar — update avatar URL after Cloudinary upload */
export const updateAvatar = asyncHandler(async (req, res) => {
  const { avatarUrl, avatarPublicId } = req.body;
  if (!avatarUrl) throw new ApiError(400, 'avatarUrl is required');

  // Delete old avatar from Cloudinary if it exists
  const existing = await User.findById(req.user.userId).select('avatarPublicId');
  if (existing?.avatarPublicId && existing.avatarPublicId !== avatarPublicId) {
    await cloudinary.uploader.destroy(existing.avatarPublicId).catch(() => {});
  }

  const user = await User.findByIdAndUpdate(
    req.user.userId,
    { avatar: avatarUrl, avatarPublicId },
    { new: true }
  );

  return res.json(new ApiResponse(200, { user }, 'Avatar updated'));
});

/** PATCH /users/password — change password */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Both currentPassword and newPassword are required');
  }
  if (newPassword.length < 8) throw new ApiError(400, 'Password must be at least 8 characters');

  const user = await User.findById(req.user.userId).select('+passwordHash');
  if (!user) throw new ApiError(404, 'User not found');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new ApiError(401, 'Current password is incorrect');

  user.passwordHash = newPassword; // pre-save hook will hash it
  await user.save();

  return res.json(new ApiResponse(200, {}, 'Password changed successfully'));
});

/** GET /users — list company members (admin only) */
export const getCompanyUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ company: req.user.companyId })
    .select('name email role avatar lastLogin createdAt')
    .sort({ createdAt: -1 });
  return res.json(new ApiResponse(200, { users }));
});

/** DELETE /users/:id — remove user from company (admin only) */
export const removeUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id === req.user.userId) throw new ApiError(400, 'You cannot remove yourself');

  const user = await User.findOne({ _id: id, company: req.user.companyId });
  if (!user) throw new ApiError(404, 'User not found in your company');

  user.company = null;
  user.role = 'applicant';
  await user.save({ validateBeforeSave: false });

  return res.json(new ApiResponse(200, {}, 'User removed from company'));
});
