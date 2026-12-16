const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/response');
const uploadService = require('../services/uploadService');
const AppError = require('../utils/AppError');

exports.uploadSingleImage = catchAsync(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please choose an image file to upload', 400);
  }
  const uploaded = await uploadService.uploadSingleToCloudinary(req.file);
  return sendSuccess(res, uploaded, 'Image uploaded to Cloudinary', 201);
});
