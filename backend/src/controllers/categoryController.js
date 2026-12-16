const catchAsync = require('../utils/catchAsync');
const { sendSuccess } = require('../utils/response');
const categoryService = require('../services/categoryService');

exports.createCategory = catchAsync(async (req, res) => {
  const category = await categoryService.createCategory(req.body);
  return sendSuccess(res, category, 'Category created successfully', 201);
});

exports.getAllCategories = catchAsync(async (_req, res) => {
  const categories = await categoryService.getAllCategories();
  return sendSuccess(res, categories, 'Categories fetched successfully');
});

exports.getCategoryById = catchAsync(async (req, res) => {
  const category = await categoryService.getCategoryById(req.params.id);
  return sendSuccess(res, category, 'Category fetched successfully');
});

exports.updateCategory = catchAsync(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  return sendSuccess(res, category, 'Category updated successfully');
});

exports.deleteCategory = catchAsync(async (req, res) => {
  const result = await categoryService.deleteCategory(req.params.id);
  return sendSuccess(res, result, 'Category deleted successfully');
});
