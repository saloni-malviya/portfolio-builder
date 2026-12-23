const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const AppError = require('../utils/AppError');

const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');
const PROJECTS_UPLOAD_DIR = path.join(UPLOADS_ROOT, 'projects');

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/svg+xml': '.svg',
};

const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']);

const ensureUploadDir = async () => {
  await fs.promises.mkdir(PROJECTS_UPLOAD_DIR, { recursive: true });
};

const sanitizeBaseName = (originalname = '') => {
  const rawBase = path.basename(originalname, path.extname(originalname || ''));
  const cleaned = rawBase
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'image';
};

const resolveExtension = (file) => {
  if (file.mimetype && MIME_TO_EXT[file.mimetype.toLowerCase()]) {
    return MIME_TO_EXT[file.mimetype.toLowerCase()];
  }
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (ALLOWED_EXTS.has(ext)) {
    return ext === '.jpeg' ? '.jpg' : ext;
  }
  return '.png';
};

const uploadSingleImage = async (file) => {
  if (!file || !file.buffer) {
    throw new AppError('Invalid image upload payload', 400);
  }

  await ensureUploadDir();

  const baseName = sanitizeBaseName(file.originalname);
  const ext = resolveExtension(file);
  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const filename = `${baseName}-${uniqueSuffix}${ext}`;
  const destPath = path.join(PROJECTS_UPLOAD_DIR, filename);

  await fs.promises.writeFile(destPath, file.buffer);

  return {
    url: `/uploads/projects/${filename}`,
    publicId: `projects/${filename}`,
  };
};

const uploadMultipleImages = async (files = []) => {
  if (!files || files.length === 0) return [];
  const uploaded = [];
  try {
    for (const file of files) {
      const saved = await uploadSingleImage(file);
      uploaded.push(saved);
    }
    return uploaded;
  } catch (err) {
    await Promise.all(uploaded.map((img) => deleteUploadedImage(img.publicId || img.url)));
    throw err;
  }
};

const deleteUploadedImage = async (target) => {
  const raw = typeof target === 'string' ? target : target?.publicId || target?.url || '';
  if (!raw || /^https?:\/\//i.test(raw)) return;

  const normalized = raw.replace(/\\/g, '/').replace(/^\/?uploads\//i, '');
  if (!normalized.startsWith('projects/')) return;

  const filename = path.basename(normalized);
  if (!filename || filename === '.' || filename === '..') return;

  const filePath = path.resolve(PROJECTS_UPLOAD_DIR, filename);
  if (!filePath.startsWith(`${PROJECTS_UPLOAD_DIR}${path.sep}`)) return;

  try {
    await fs.promises.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn('[LocalUpload] Failed to delete file:', filename, err.message);
    }
  }
};

module.exports = {
  PROJECTS_UPLOAD_DIR,
  uploadSingleImage,
  uploadMultipleImages,
  deleteUploadedImage,
};
