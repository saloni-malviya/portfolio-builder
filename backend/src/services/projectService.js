const Project = require('../models/Project');
const Category = require('../models/Category');
const AppError = require('../utils/AppError');
const uploadService = require('./uploadService');

const splitCommaOutsideBrackets = (str = '') => {
  const parts = [];
  let current = '';
  let depth = 0;
  let inTag = false;

  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    if (ch === '<') inTag = true;
    else if (ch === '>') inTag = false;
    else if (!inTag && (ch === '(' || ch === '[' || ch === '{')) depth += 1;
    else if (!inTag && (ch === ')' || ch === ']' || ch === '}')) depth = Math.max(0, depth - 1);

    const isNumericComma =
      i > 0 && i + 1 < str.length && /\d/.test(str[i - 1]) && /\d/.test(str[i + 1]);

    if (ch === ',' && !inTag && depth === 0 && !isNumericComma) {
      const cleaned = current.replace(/^[•\-*]\s*/, '').trim();
      if (cleaned) parts.push(cleaned);
      current = '';
    } else {
      current += ch;
    }
  }

  const tail = current.replace(/^[•\-*]\s*/, '').trim();
  if (tail) parts.push(tail);
  return parts;
};

const parseStringList = (value, separator = ',') => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  const str = String(value).trim();
  if (str.startsWith('[')) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // Fallback to delimiter split
    }
  }
  if (separator === ',') {
    return splitCommaOutsideBrackets(str);
  }
  return str
    .split(/\r?\n/)
    .map((item) => item.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean);
};

const buildFallbackDescription = (data, existing = {}) => {
  const explicitDesc = data.description !== undefined ? String(data.description).trim() : '';
  if (explicitDesc) return explicitDesc;

  const challenge = data.challenge !== undefined ? String(data.challenge).trim() : (existing.challenge || '');
  const solution = data.solution !== undefined ? String(data.solution).trim() : (existing.solution || '');
  const combined = [challenge, solution].filter(Boolean).join('\n\n');
  return combined || existing.description || '';
};

const parseExistingImages = (value) => {
  if (!value) return [];
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((img) => img && img.url);
  } catch {
    return [];
  }
};

const createProject = async (data, files = []) => {
  const categoryExists = await Category.findOne({ _id: data.category, isDeleted: { $ne: true } });
  if (!categoryExists) {
    throw new AppError('Selected category does not exist', 404);
  }

  if (!files || files.length === 0) {
    throw new AppError('Please upload at least one project image', 400);
  }

  const uploadedImages = await uploadService.uploadMultipleImages(files);

  const project = await Project.create({
    title: data.title,
    category: data.category,
    highlights: parseStringList(data.highlights, ','),
    challenge: data.challenge || '',
    solution: data.solution || '',
    results: parseStringList(data.results, '\n'),
    clientQuote: data.clientQuote || '',
    description: buildFallbackDescription(data),
    techStack: parseStringList(data.techStack, ','),
    images: uploadedImages,
    youtubeLink: data.youtubeLink || '',
    liveLink: data.liveLink || '',
    githubLink: data.githubLink || '',
    isFeatured: String(data.isFeatured) === 'true' || data.isFeatured === true,
    isDeleted: false,
  });

  return project.populate('category', 'name accentColor');
};

const getAllProjects = async (filters = {}) => {
  const query = { isDeleted: { $ne: true } };

  if (filters.category && filters.category !== 'all') {
    query.category = filters.category;
  }

  if (filters.search) {
    const escaped = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query.$or = [
      { title: regex },
      { description: regex },
      { challenge: regex },
      { solution: regex },
      { highlights: regex },
      { techStack: regex },
    ];
  }

  return Project.find(query)
    .populate('category', 'name accentColor')
    .sort({ isFeatured: -1, createdAt: -1 })
    .lean();
};

const getProjectById = async (id) => {
  const project = await Project.findOne({ _id: id, isDeleted: { $ne: true } })
    .populate('category', 'name accentColor')
    .lean();

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  return project;
};

const updateProject = async (id, data, files = []) => {
  const project = await Project.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  if (data.category) {
    const categoryExists = await Category.findOne({ _id: data.category, isDeleted: { $ne: true } });
    if (!categoryExists) {
      throw new AppError('Selected category does not exist', 404);
    }
    project.category = data.category;
  }

  let removedImages = [];

  if (data.existingImages !== undefined || (files && files.length > 0)) {
    const keptImages =
      data.existingImages !== undefined
        ? parseExistingImages(data.existingImages)
        : project.images;

    const newUploads =
      files && files.length > 0 ? await uploadService.uploadMultipleImages(files) : [];

    const combined = [...keptImages, ...newUploads];
    if (combined.length === 0) {
      throw new AppError('Project must have at least one image', 400);
    }

    const keptUrls = new Set(keptImages.map((img) => img.url));
    removedImages = project.images.filter((img) => !keptUrls.has(img.url));
    project.images = combined;
  }

  if (data.title !== undefined) project.title = data.title;
  if (data.highlights !== undefined) project.highlights = parseStringList(data.highlights, ',');
  if (data.challenge !== undefined) project.challenge = data.challenge;
  if (data.solution !== undefined) project.solution = data.solution;
  if (data.results !== undefined) project.results = parseStringList(data.results, '\n');
  if (data.clientQuote !== undefined) project.clientQuote = data.clientQuote;
  if (
    data.description !== undefined ||
    data.challenge !== undefined ||
    data.solution !== undefined
  ) {
    project.description = buildFallbackDescription(data, project);
  }
  if (data.techStack !== undefined) project.techStack = parseStringList(data.techStack, ',');
  if (data.youtubeLink !== undefined) project.youtubeLink = data.youtubeLink;
  if (data.liveLink !== undefined) project.liveLink = data.liveLink;
  if (data.githubLink !== undefined) project.githubLink = data.githubLink;
  if (data.isFeatured !== undefined) {
    project.isFeatured = String(data.isFeatured) === 'true' || data.isFeatured === true;
  }

  await project.save();

  // Delete removed assets only after validation and DB save succeed
  if (removedImages.length > 0) {
    await Promise.all(removedImages.map((img) => uploadService.deleteUploadedImage(img.publicId || img.url)));
  }

  return project.populate('category', 'name accentColor');
};

// Soft delete: marks isDeleted = true without removing DB record or uploaded image files
const deleteProject = async (id) => {
  const project = await Project.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  project.isDeleted = true;
  project.deletedAt = new Date();
  await project.save();

  return { deletedId: id, softDeleted: true };
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
