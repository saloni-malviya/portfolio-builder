const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const AppError = require('../utils/AppError');

const ensureCloudinaryReady = () => {
  if (!isCloudinaryConfigured()) {
    throw new AppError(
      'Cloudinary credentials missing! Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env',
      400
    );
  }
};

const uploadSingleToCloudinary = (file) => {
  ensureCloudinaryReady();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'portfolio-builder',
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          return reject(new AppError(`Cloudinary upload failed: ${error.message}`, 500));
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(file.buffer);
  });
};

const uploadMultipleImages = async (files = []) => {
  if (!files || files.length === 0) return [];
  ensureCloudinaryReady();
  return Promise.all(files.map((file) => uploadSingleToCloudinary(file)));
};

const deleteFromCloudinary = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn('[Cloudinary] Cleanup skipped:', err.message);
  }
};

module.exports = {
  uploadSingleToCloudinary,
  uploadMultipleImages,
  deleteFromCloudinary,
};
