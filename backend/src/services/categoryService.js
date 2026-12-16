const Category = require('../models/Category');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');

const createCategory = async (data) => {
  const escaped = data.name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const existing = await Category.findOne({
    name: new RegExp(`^${escaped}$`, 'i'),
    isDeleted: { $ne: true },
  });

  if (existing) {
    throw new AppError(`Category "${data.name}" already exists`, 409);
  }

  return Category.create({
    name: data.name,
    description: data.description || '',
    accentColor: data.accentColor || '#4F46E5',
    isDeleted: false,
  });
};

const getAllCategories = async () => {
  const categories = await Category.find({ isDeleted: { $ne: true } }).sort({ createdAt: 1 }).lean();

  const result = await Promise.all(
    categories.map(async (cat) => {
      const projectCount = await Project.countDocuments({
        category: cat._id,
        isDeleted: { $ne: true },
      });
      return {
        ...cat,
        projectCount,
      };
    })
  );

  return result;
};

const getCategoryById = async (id) => {
  const category = await Category.findOne({ _id: id, isDeleted: { $ne: true } }).lean();
  if (!category) {
    throw new AppError('Category not found', 404);
  }
  const projectCount = await Project.countDocuments({ category: id, isDeleted: { $ne: true } });
  return { ...category, projectCount };
};

const updateCategory = async (id, data) => {
  const category = await Category.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  if (data.name && data.name.toLowerCase() !== category.name.toLowerCase()) {
    const escaped = data.name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const duplicate = await Category.findOne({
      _id: { $ne: id },
      name: new RegExp(`^${escaped}$`, 'i'),
      isDeleted: { $ne: true },
    });
    if (duplicate) {
      throw new AppError(`Category "${data.name}" already exists`, 409);
    }
  }

  if (data.name !== undefined) category.name = data.name;
  if (data.description !== undefined) category.description = data.description;
  if (data.accentColor !== undefined) category.accentColor = data.accentColor;

  await category.save();
  return getCategoryById(category._id);
};

// Soft delete: marks isDeleted = true and keeps record in MongoDB
const deleteCategory = async (id) => {
  const category = await Category.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  const projectCount = await Project.countDocuments({ category: id, isDeleted: { $ne: true } });
  if (projectCount > 0) {
    throw new AppError(
      `Cannot delete "${category.name}" because ${projectCount} active project(s) use this category`,
      400
    );
  }

  category.isDeleted = true;
  category.deletedAt = new Date();
  await category.save();

  return { deletedId: id, softDeleted: true };
};

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
