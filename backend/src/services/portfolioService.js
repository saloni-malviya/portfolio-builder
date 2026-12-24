const crypto = require('crypto');
const Portfolio = require('../models/Portfolio');
const Category = require('../models/Category');
const Project = require('../models/Project');
const templateService = require('./templateService');
const AppError = require('../utils/AppError');

const generateShareId = (categoryName = 'portfolio') => {
  const prefix = String(categoryName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24) || 'portfolio';
  const suffix = crypto.randomBytes(4).toString('hex');
  return `${prefix}-${suffix}`;
};

const makeProjectSnapshot = (project) => ({
  projectId: project._id,
  title: project.title,
  highlights: project.highlights || [],
  challenge: project.challenge || '',
  solution: project.solution || '',
  results: project.results || [],
  clientQuote: project.clientQuote || '',
  description: project.description || '',
  techStack: project.techStack || [],
  images: (project.images || []).map((img) => img.url || img),
  imageHeight: project.imageHeight ?? null,
  imageFit: project.imageFit === 'contain' ? 'contain' : 'cover',
  youtubeLink: project.youtubeLink || '',
  liveLink: project.liveLink || '',
  githubLink: project.githubLink || '',
  isFeatured: Boolean(project.isFeatured),
});

const preparePortfolioDraft = async (categoryId, limit = 5) => {
  const category = await Category.findOne({ _id: categoryId, isDeleted: { $ne: true } }).lean();
  if (!category) {
    throw new AppError('Selected category not found', 404);
  }

  const allCategoryProjects = await Project.find({
    category: categoryId,
    isDeleted: { $ne: true },
  })
    .sort({ isFeatured: -1, createdAt: -1 })
    .lean();

  const totalProjectsInCategory = allCategoryProjects.length;
  const safeLimit = Math.min(Math.max(Number(limit) || 5, 1), 20);
  const recommendedProjects = allCategoryProjects.slice(0, safeLimit);

  const defaultTemplate = await templateService.getDefaultTemplate();
  const templateObj = defaultTemplate.toObject();
  delete templateObj._id;
  delete templateObj.key;
  delete templateObj.createdAt;
  delete templateObj.updatedAt;

  return {
    category,
    totalProjectsInCategory,
    displayCountText: totalProjectsInCategory > 0 ? `${totalProjectsInCategory}+` : '0',
    featuredLimit: safeLimit,
    recommendedProjects,
    allCategoryProjects,
    templateData: templateObj,
  };
};

const getOrderedSnapshots = async (categoryId, selectedProjectIds, projectOverrides = []) => {
  const projects = await Project.find({
    _id: { $in: selectedProjectIds },
    category: categoryId,
    isDeleted: { $ne: true },
  }).lean();

  if (projects.length === 0) {
    throw new AppError('Selected projects do not belong to this category', 400);
  }

  const overrideMap = new Map(
    (Array.isArray(projectOverrides) ? projectOverrides : []).map((item) => [
      String(item.projectId || item._id),
      item,
    ])
  );

  const map = new Map(projects.map((p) => [String(p._id), p]));
  return selectedProjectIds
    .map((id) => map.get(String(id)))
    .filter(Boolean)
    .map((proj) => {
      const snapshot = makeProjectSnapshot(proj);
      const override = overrideMap.get(String(proj._id));
      if (!override) return snapshot;
      return {
        ...snapshot,
        title: override.title !== undefined ? override.title : snapshot.title,
        highlights: Array.isArray(override.highlights) ? override.highlights : snapshot.highlights,
        challenge: override.challenge !== undefined ? override.challenge : snapshot.challenge,
        solution: override.solution !== undefined ? override.solution : snapshot.solution,
        results: Array.isArray(override.results) ? override.results : snapshot.results,
        clientQuote: override.clientQuote !== undefined ? override.clientQuote : snapshot.clientQuote,
        description: override.description !== undefined ? override.description : snapshot.description,
        techStack: Array.isArray(override.techStack) ? override.techStack : snapshot.techStack,
        imageHeight:
          override.imageHeight !== undefined && override.imageHeight !== null
            ? Math.max(80, Math.min(260, Number(override.imageHeight)))
            : snapshot.imageHeight,
        imageFit: override.imageFit === 'contain' ? 'contain' : 'cover',
      };
    });
};

const createPortfolio = async (data) => {
  const category = await Category.findOne({ _id: data.categoryId, isDeleted: { $ne: true } }).lean();
  if (!category) {
    throw new AppError('Selected category not found', 404);
  }

  const totalProjectsInCategory = await Project.countDocuments({
    category: data.categoryId,
    isDeleted: { $ne: true },
  });
  const selectedProjects = await getOrderedSnapshots(
    data.categoryId,
    data.selectedProjectIds,
    data.selectedProjects
  );

  return Portfolio.create({
    portfolioTitle: data.portfolioTitle,
    shareId: generateShareId(category.name),
    isPublished: true,
    category: category._id,
    categoryNameSnapshot: category.name,
    totalProjectsInCategory,
    displayCountText: data.displayCountText,
    featuredLimit: data.featuredLimit || selectedProjects.length,
    selectedProjects,
    templateData: data.templateData,
    isDeleted: false,
  });
};

const getAllPortfolios = async () => {
  return Portfolio.find({ isDeleted: { $ne: true } })
    .populate('category', 'name accentColor')
    .sort({ createdAt: -1 })
    .lean();
};

const getPortfolioById = async (id) => {
  const portfolio = await Portfolio.findOne({ _id: id, isDeleted: { $ne: true } })
    .populate('category', 'name accentColor')
    .lean();

  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  return portfolio;
};

const getPublicPortfolio = async (shareId) => {
  const query = {
    isDeleted: { $ne: true },
    isPublished: { $ne: false },
    $or: [{ shareId }],
  };

  if (/^[0-9a-fA-F]{24}$/.test(shareId)) {
    query.$or.push({ _id: shareId });
  }

  const portfolio = await Portfolio.findOne(query)
    .populate('category', 'name accentColor')
    .lean();

  if (!portfolio) {
    throw new AppError('Shared portfolio link not found or unpublished', 404);
  }

  return portfolio;
};

const updatePortfolio = async (id, data) => {
  const portfolio = await Portfolio.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  const categoryId = data.categoryId || String(portfolio.category);
  const category = await Category.findOne({ _id: categoryId, isDeleted: { $ne: true } }).lean();
  if (!category) {
    throw new AppError('Selected category not found', 404);
  }

  if (data.portfolioTitle !== undefined) portfolio.portfolioTitle = data.portfolioTitle;
  if (data.displayCountText !== undefined) portfolio.displayCountText = data.displayCountText;
  if (data.featuredLimit !== undefined) portfolio.featuredLimit = data.featuredLimit;
  if (data.templateData !== undefined) portfolio.templateData = data.templateData;
  if (!portfolio.shareId) portfolio.shareId = generateShareId(category.name);

  portfolio.category = category._id;
  portfolio.categoryNameSnapshot = category.name;
  portfolio.totalProjectsInCategory = await Project.countDocuments({
    category: category._id,
    isDeleted: { $ne: true },
  });

  if (data.selectedProjectIds) {
    portfolio.selectedProjects = await getOrderedSnapshots(
      categoryId,
      data.selectedProjectIds,
      data.selectedProjects
    );
  }

  await portfolio.save();
  return getPortfolioById(portfolio._id);
};

// Soft delete: marks isDeleted = true and preserves portfolio history in DB
const deletePortfolio = async (id) => {
  const portfolio = await Portfolio.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!portfolio) {
    throw new AppError('Portfolio not found', 404);
  }

  portfolio.isDeleted = true;
  portfolio.deletedAt = new Date();
  await portfolio.save();

  return { deletedId: id, softDeleted: true };
};

module.exports = {
  preparePortfolioDraft,
  createPortfolio,
  getAllPortfolios,
  getPortfolioById,
  getPublicPortfolio,
  updatePortfolio,
  deletePortfolio,
};
