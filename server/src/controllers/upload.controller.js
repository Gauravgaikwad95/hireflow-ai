import { cloudinary } from '../config/cloudinary.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import multer from 'multer';

const storage = multer.memoryStorage();
export const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

const uploadToCloudinary = (buffer, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
    stream.end(buffer);
  });
};

export const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No file uploaded');
  if (req.file.mimetype !== 'application/pdf') throw new ApiError(400, 'Only PDF files allowed');

  const result = await uploadToCloudinary(req.file.buffer, {
    folder: 'hireflow/resumes',
    resource_type: 'raw',
    public_id: `resume_${req.user.userId}_${Date.now()}`,
  });

  return res.json(new ApiResponse(200, {
    url: result.secure_url,
    publicId: result.public_id,
    originalName: req.file.originalname,
  }, 'Resume uploaded'));
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No file uploaded');

  const result = await uploadToCloudinary(req.file.buffer, {
    folder: 'hireflow/avatars',
    transformation: [{ width: 200, height: 200, crop: 'fill', gravity: 'face' }],
    public_id: `avatar_${req.user.userId}`,
    overwrite: true,
  });

  return res.json(new ApiResponse(200, { url: result.secure_url, publicId: result.public_id }, 'Avatar uploaded'));
});

export const uploadCompanyLogo = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No file uploaded');

  const result = await uploadToCloudinary(req.file.buffer, {
    folder: 'hireflow/logos',
    transformation: [{ width: 400, height: 400, crop: 'fit' }],
    public_id: `logo_${req.user.companyId}`,
    overwrite: true,
  });

  return res.json(new ApiResponse(200, { url: result.secure_url, publicId: result.public_id }, 'Logo uploaded'));
});
