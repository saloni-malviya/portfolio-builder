const Project = require('../models/Project');
const Category = require('../models/Category');
const AppError = require('../utils/AppError');
const uploadService = require('./uploadService');

const parseTechStack = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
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
    description: data.description,
    techStack: parseTechStack(data.techStack),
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
  if (data.description !== undefined) project.description = data.description;
  if (data.techStack !== undefined) project.techStack = parseTechStack(data.techStack);
  if (data.youtubeLink !== undefined) project.youtubeLink = data.youtubeLink;
  if (data.liveLink !== undefined) project.liveLink = data.liveLink;
  if (data.githubLink !== undefined) project.githubLink = data.githubLink;
  if (data.isFeatured !== undefined) {
    project.isFeatured = String(data.isFeatured) === 'true' || data.isFeatured === true;
  }

  await project.save();

  // Delete removed assets only after validation and DB save succeed
  if (removedImages.length > 0) {
    await Promise.all(removedImages.map((img) => uploadService.deleteFromCloudinary(img.publicId)));
  }

  return project.populate('category', 'name accentColor');
};

// Soft delete: marks isDeleted = true without removing DB record or Cloudinary assets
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
