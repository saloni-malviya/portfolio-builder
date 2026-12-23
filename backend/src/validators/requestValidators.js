const { body, param } = require('express-validator');
const { stripRichText } = require('../utils/richText');
const {
  validateCategoryName,
  validateCategoryDescription,
  validateNameWithRichText,
  validateReadableText,
  validateTagItems,
  validateEmailAddress,
  validatePhoneNumber,
} = require('../utils/fieldValidation');

const parseInputList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  const str = String(value).trim();
  if (!str) return [];
  if (str.startsWith('[')) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Fallback to text splitting
    }
  }
  return str
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const runCustomCheck = (fn) => (val) => {
  const err = fn(val);
  if (err) throw new Error(err);
  return true;
};

const categoryRules = [
  body('name').trim().custom(runCustomCheck(validateCategoryName)),
  body('description').optional().trim().custom(runCustomCheck(validateCategoryDescription)),
  body('accentColor')
    .optional()
    .trim()
    .matches(/^#[0-9a-fA-F]{6}$/)
    .withMessage('Accent color must be a valid hex code like #4F46E5'),
];

const categoryUpdateRules = [
  body('name').optional().trim().custom(runCustomCheck(validateCategoryName)),
  body('description').optional().trim().custom(runCustomCheck(validateCategoryDescription)),
  body('accentColor')
    .optional()
    .trim()
    .matches(/^#[0-9a-fA-F]{6}$/)
    .withMessage('Accent color must be a valid hex code like #4F46E5'),
];

const buildProjectRules = (isCreate) => {
  const titleChain = isCreate ? body('title') : body('title').optional();
  const categoryChain = isCreate
    ? body('category')
        .trim()
        .notEmpty()
        .withMessage('Category is required')
        .isMongoId()
        .withMessage('Please select a valid category')
    : body('category').optional().trim().isMongoId().withMessage('Please select a valid category');

  const rules = [
    titleChain
      .trim()
      .isLength({ max: 2000 })
      .withMessage('Project title is too long')
      .custom(runCustomCheck((val) => validateNameWithRichText(val, 'Project name', 120))),
    categoryChain,
    body('challenge')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: 15000 })
      .withMessage('Challenge exceeds allowed size')
      .custom(
        runCustomCheck((val) =>
          validateReadableText(val, 'Challenge', { minLen: 5, maxLen: 1500, requireWord: true })
        )
      ),
    body('solution')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: 15000 })
      .withMessage('Solution exceeds allowed size')
      .custom(
        runCustomCheck((val) =>
          validateReadableText(val, 'Solution', { minLen: 5, maxLen: 1500, requireWord: true })
        )
      ),
    body('clientQuote')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: 5000 })
      .withMessage('Client quote exceeds allowed size')
      .custom(
        runCustomCheck((val) =>
          validateReadableText(val, 'Client quote', { minLen: 5, maxLen: 500, requireWord: true })
        )
      ),
    body('description')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: 20000 })
      .withMessage('Description exceeds allowed size')
      .custom(
        runCustomCheck((val) =>
          validateReadableText(val, 'Description', { minLen: 5, maxLen: 15000, requireWord: true })
        )
      ),
    body('highlights')
      .optional({ values: 'falsy' })
      .custom(
        runCustomCheck((val) =>
          validateTagItems(parseInputList(val), 'Highlight badge', { requireWord: true })
        )
      ),
    body('results')
      .optional({ values: 'falsy' })
      .custom(
        runCustomCheck((val) =>
          validateTagItems(parseInputList(val), 'Result', { requireWord: true, maxItemLen: null })
        )
      ),
    body('techStack')
      .optional({ values: 'falsy' })
      .custom(
        runCustomCheck((val) =>
          validateTagItems(parseInputList(val), 'Tech stack', { requireWord: false, maxItemLen: 80 })
        )
      ),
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

  rules.push(
    body('challenge').custom((val, { req }) => {
      const isFullFormEdit =
        isCreate ||
        req.body.challenge !== undefined ||
        req.body.solution !== undefined ||
        req.body.description !== undefined;
      if (!isFullFormEdit) return true;

      const hasValidDetails = [val, req.body.solution, req.body.description].some((item) => {
        const plain = stripRichText(item);
        return plain.length >= 5 && /[A-Za-z]{2,}/.test(plain);
      });
      if (!hasValidDetails) {
        throw new Error('Please enter valid Challenge & Solution text with words (not only numbers or symbols)');
      }
      return true;
    })
  );

  return rules;
};

const projectCreateRules = buildProjectRules(true);
const projectUpdateRules = buildProjectRules(false);

const templateRules = [
  body('companyName')
    .trim()
    .custom(
      runCustomCheck((val) =>
        validateReadableText(val, 'Company name', { required: true, minLen: 2, maxLen: 200 })
      )
    ),
  body('coverTitle')
    .trim()
    .custom(
      runCustomCheck((val) =>
        validateReadableText(val, 'Cover heading', { required: true, minLen: 2, maxLen: 200 })
      )
    ),
  body('aboutTitle')
    .trim()
    .custom(
      runCustomCheck((val) =>
        validateReadableText(val, 'Executive Summary heading', { required: true, minLen: 2, maxLen: 200 })
      )
    ),
  body('aboutDescription')
    .trim()
    .custom(
      runCustomCheck((val) =>
        validateReadableText(val, 'Executive Summary description', { required: true, minLen: 5, maxLen: 2500 })
      )
    ),
  body('page3Heading')
    .trim()
    .custom(
      runCustomCheck((val) =>
        validateReadableText(val, 'Projects section heading', { required: true, minLen: 2, maxLen: 200 })
      )
    ),
  body('countLabel')
    .trim()
    .custom(
      runCustomCheck((val) =>
        validateReadableText(val, 'Project count label', { required: true, minLen: 2, maxLen: 120 })
      )
    ),
  body('companyEmail')
    .optional({ values: 'falsy' })
    .trim()
    .custom(runCustomCheck((val) => validateEmailAddress(val, 'Company email'))),
  body('companyPhone')
    .optional({ values: 'falsy' })
    .trim()
    .custom(runCustomCheck((val) => validatePhoneNumber(val, 'Company phone'))),
];

const portfolioCreateRules = [
  body('portfolioTitle')
    .trim()
    .custom(runCustomCheck((val) => validateNameWithRichText(val, 'Portfolio title', 140))),
  body('categoryId').trim().isMongoId().withMessage('Valid category is required'),
  body('displayCountText').trim().notEmpty().withMessage('Display count text is required'),
  body('selectedProjectIds')
    .isArray({ min: 1 })
    .withMessage('Please select at least 1 project for the portfolio'),
  body('templateData').isObject().withMessage('Template data is required'),
  body('templateData.companyEmail')
    .optional({ values: 'falsy' })
    .custom(runCustomCheck((val) => validateEmailAddress(val, 'Company email'))),
  body('templateData.companyPhone')
    .optional({ values: 'falsy' })
    .custom(runCustomCheck((val) => validatePhoneNumber(val, 'Company phone'))),
];

const portfolioUpdateRules = [
  body('portfolioTitle')
    .optional()
    .trim()
    .custom(runCustomCheck((val) => validateNameWithRichText(val, 'Portfolio title', 140))),
  body('categoryId').optional().trim().isMongoId().withMessage('Valid category is required'),
  body('displayCountText').optional().trim().notEmpty().withMessage('Display count text is required'),
  body('selectedProjectIds')
    .optional()
    .isArray({ min: 1 })
    .withMessage('Please select at least 1 project for the portfolio'),
  body('templateData').optional().isObject().withMessage('Template data must be an object'),
  body('templateData.companyEmail')
    .optional({ values: 'falsy' })
    .custom(runCustomCheck((val) => validateEmailAddress(val, 'Company email'))),
  body('templateData.companyPhone')
    .optional({ values: 'falsy' })
    .custom(runCustomCheck((val) => validatePhoneNumber(val, 'Company phone'))),
];

const mongoIdParamRule = [param('id').isMongoId().withMessage('Invalid ID format')];

module.exports = {
  categoryRules,
  categoryUpdateRules,
  projectCreateRules,
  projectUpdateRules,
  templateRules,
  portfolioCreateRules,
  portfolioUpdateRules,
  mongoIdParamRule,
};
