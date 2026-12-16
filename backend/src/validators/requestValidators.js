const { body, param } = require('express-validator');

const categoryRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Category name must be between 2 and 80 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description cannot exceed 300 characters'),
  body('accentColor')
    .optional()
    .trim()
    .matches(/^#[0-9a-fA-F]{6}$/)
    .withMessage('Accent color must be a valid hex code like #4F46E5'),
];

const categoryUpdateRules = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Category name must be between 2 and 80 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description cannot exceed 300 characters'),
  body('accentColor')
    .optional()
    .trim()
    .matches(/^#[0-9a-fA-F]{6}$/)
    .withMessage('Accent color must be a valid hex code like #4F46E5'),
];

const projectCreateRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Project title is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Project title must be between 2 and 120 characters'),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isMongoId()
    .withMessage('Please select a valid category'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Project description is required')
    .isLength({ min: 10, max: 1500 })
    .withMessage('Description must be between 10 and 1500 characters'),
  body('youtubeLink')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('YouTube link must start with http:// or https://'),
  body('liveLink')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Live link must start with http:// or https://'),
  body('githubLink')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('GitHub link must start with http:// or https://'),
];

const projectUpdateRules = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Project title must be between 2 and 120 characters'),
  body('category')
    .optional()
    .trim()
    .isMongoId()
    .withMessage('Please select a valid category'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1500 })
    .withMessage('Description must be between 10 and 1500 characters'),
  body('youtubeLink')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('YouTube link must start with http:// or https://'),
  body('liveLink')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Live link must start with http:// or https://'),
  body('githubLink')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('GitHub link must start with http:// or https://'),
];

const templateRules = [
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required'),
  body('coverTitle')
    .trim()
    .notEmpty()
    .withMessage('Cover heading is required'),
  body('aboutTitle')
    .trim()
    .notEmpty()
    .withMessage('About section heading is required'),
  body('aboutDescription')
    .trim()
    .notEmpty()
    .withMessage('About description is required'),
  body('page3Heading')
    .trim()
    .notEmpty()
    .withMessage('Projects section heading is required'),
  body('countLabel')
    .trim()
    .notEmpty()
    .withMessage('Project count label is required'),
];

const portfolioCreateRules = [
  body('portfolioTitle')
    .trim()
    .notEmpty()
    .withMessage('Portfolio title is required'),
  body('categoryId')
    .trim()
    .isMongoId()
    .withMessage('Valid category is required'),
  body('displayCountText')
    .trim()
    .notEmpty()
    .withMessage('Display count text is required'),
  body('selectedProjectIds')
    .isArray({ min: 1 })
    .withMessage('Please select at least 1 project for the portfolio'),
  body('templateData')
    .isObject()
    .withMessage('Template data is required'),
];

const mongoIdParamRule = [
  param('id').isMongoId().withMessage('Invalid ID format'),
];

module.exports = {
  categoryRules,
  categoryUpdateRules,
  projectCreateRules,
  projectUpdateRules,
  templateRules,
  portfolioCreateRules,
  mongoIdParamRule,
};
