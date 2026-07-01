import crypto from 'crypto';
import User from '../models/User.model.js';
import Company from '../models/Company.model.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import {
  generateTokenPair,
  verifyRefreshToken,
  hashToken,
  compareTokenHash,
} from '../services/token.service.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../services/email.service.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, 'Email already registered');

  const allowedRoles = ['applicant', 'recruiter'];
  const userRole = allowedRoles.includes(role) ? role : 'applicant';

  const verificationToken = crypto.randomBytes(32).toString('hex');
  const user = await User.create({
    name,
    email,
    passwordHash: password,
    role: userRole,
    verificationToken,
    isVerified: process.env.NODE_ENV === 'development',
  });

  if (process.env.NODE_ENV !== 'development') {
    await sendVerificationEmail(email, name, verificationToken);
  }

  const tokenPayload = { userId: user._id, role: user.role, companyId: user.company };
  const { accessToken, refreshToken } = generateTokenPair(tokenPayload);
  user.refreshTokenHash = await hashToken(refreshToken);
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(201).json(
    new ApiResponse(201, { user, accessToken }, 'Registration successful')
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash +refreshTokenHash');
  if (!user) throw new ApiError(401, 'Invalid email or password');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid email or password');

  const tokenPayload = { userId: user._id, role: user.role, companyId: user.company };
  const { accessToken, refreshToken } = generateTokenPair(tokenPayload);

  user.refreshTokenHash = await hashToken(refreshToken);
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  await user.populate('company', 'name slug logo plan pipelineStages');

  return res.json(new ApiResponse(200, { user, accessToken }, 'Login successful'));
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) throw new ApiError(401, 'Refresh token required');

  const decoded = verifyRefreshToken(token);
  const user = await User.findById(decoded.userId).select('+refreshTokenHash');
  if (!user?.refreshTokenHash) throw new ApiError(401, 'Invalid refresh token');

  const isValid = await compareTokenHash(token, user.refreshTokenHash);
  if (!isValid) throw new ApiError(401, 'Refresh token reuse detected');

  const tokenPayload = { userId: user._id, role: user.role, companyId: user.company };
  const { accessToken, refreshToken: newRefreshToken } = generateTokenPair(tokenPayload);

  user.refreshTokenHash = await hashToken(newRefreshToken);
  await user.save({ validateBeforeSave: false });

  res.cookie('refreshToken', newRefreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.json(new ApiResponse(200, { accessToken }, 'Token refreshed'));
});

export const logout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId);
  if (user) {
    user.refreshTokenHash = null;
    await user.save({ validateBeforeSave: false });
  }
  res.clearCookie('refreshToken');
  return res.json(new ApiResponse(200, {}, 'Logged out successfully'));
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId).populate('company', 'name slug logo plan pipelineStages');
  if (!user) throw new ApiError(404, 'User not found');
  return res.json(new ApiResponse(200, { user }));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.json(new ApiResponse(200, {}, 'If that email exists, a reset link was sent'));

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  await sendPasswordResetEmail(email, user.name, resetToken);
  return res.json(new ApiResponse(200, {}, 'Password reset email sent'));
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });
  if (!user) throw new ApiError(400, 'Invalid or expired reset token');

  user.passwordHash = password;
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  await user.save();

  return res.json(new ApiResponse(200, {}, 'Password reset successful'));
});
