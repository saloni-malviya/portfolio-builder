const { body, param } = require('express-validator');
const { stripRichText } = require('../utils/richText');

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
    .isLength({ max: 2000 })
    .withMessage('Project title is too long')
    .custom((val) => {
      const len = stripRichText(val).length;
      if (len < 2 || len > 120) {
        throw new Error('Project title must be between 2 and 120 characters');
      }
      return true;
    }),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isMongoId()
    .withMessage('Please select a valid category'),
  body('challenge')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 15000 })
    .withMessage('Challenge exceeds allowed size')
    .custom((val) => {
      if (stripRichText(val).length > 1500) {
        throw new Error('Challenge cannot exceed 1500 characters');
      }
      return true;
    }),
  body('solution')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 15000 })
    .withMessage('Solution exceeds allowed size')
    .custom((val) => {
      if (stripRichText(val).length > 1500) {
        throw new Error('Solution cannot exceed 1500 characters');
      }
      return true;
    }),
  body('clientQuote')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Client quote exceeds allowed size')
    .custom((val) => {
      if (stripRichText(val).length > 500) {
        throw new Error('Client quote cannot exceed 500 characters');
      }
      return true;
    }),
  body('description')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 20000 })
    .withMessage('Description exceeds allowed size'),
  body('challenge').custom((val, { req }) => {
    const hasDetails =
      stripRichText(val).length >= 5 ||
      stripRichText(req.body.solution).length >= 5 ||
      stripRichText(req.body.description).length >= 5;
    if (!hasDetails) {
      throw new Error('Please enter Challenge & Solution (or project description)');
    }
    return true;
  }),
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
    .isLength({ max: 2000 })
    .withMessage('Project title is too long')
    .custom((val) => {
      const len = stripRichText(val).length;
      if (len < 2 || len > 120) {
        throw new Error('Project title must be between 2 and 120 characters');
      }
      return true;
    }),
  body('category')
    .optional()
    .trim()
    .isMongoId()
    .withMessage('Please select a valid category'),
  body('challenge')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 15000 })
    .withMessage('Challenge exceeds allowed size')
    .custom((val) => {
      if (stripRichText(val).length > 1500) {
        throw new Error('Challenge cannot exceed 1500 characters');
      }
      return true;
    }),
  body('solution')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 15000 })
    .withMessage('Solution exceeds allowed size')
    .custom((val) => {
      if (stripRichText(val).length > 1500) {
        throw new Error('Solution cannot exceed 1500 characters');
      }
      return true;
    }),
  body('clientQuote')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Client quote exceeds allowed size')
    .custom((val) => {
      if (stripRichText(val).length > 500) {
        throw new Error('Client quote cannot exceed 500 characters');
      }
      return true;
    }),
  body('description')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 20000 })
    .withMessage('Description exceeds allowed size'),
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
    .withMessage('Executive Summary heading is required'),
  body('aboutDescription')
    .trim()
    .notEmpty()
    .withMessage('Executive Summary description is required'),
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
