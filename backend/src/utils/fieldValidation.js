const { stripRichText } = require('./richText');

const CATEGORY_NAME_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s.&/'-]*[A-Za-z0-9]$/;
const PROJECT_TITLE_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s.,\-–—&/:'()]*[A-Za-z0-9)]$/;

const collapseSpaces = (value = '') => String(value ?? '').trim().replace(/\s+/g, ' ');

const countLetters = (value = '') => (String(value).match(/[A-Za-z]/g) || []).length;

const hasAlphabeticWord = (value = '') => /[A-Za-z]{2,}/.test(String(value));

const validateCategoryName = (value) => {
  const clean = collapseSpaces(value);
  if (!clean) return 'Category name is required';
  if (/[^A-Za-z0-9\s.&/'-]/.test(clean)) {
    return "Category name can only contain letters, numbers, spaces, and (. & / - ')";
  }
  if (clean.length < 2 || clean.length > 80) {
    return 'Category name must be between 2 and 80 characters';
  }
  if (!hasAlphabeticWord(clean)) {
    return 'Category name must contain letters/words (cannot be only numbers or symbols)';
  }
  if (!CATEGORY_NAME_REGEX.test(clean)) {
    return 'Category name must start and end with a letter or number';
  }
  return null;
};

const validateCategoryDescription = (value) => {
  const clean = collapseSpaces(value);
  if (!clean) return null;
  if (clean.length > 300) return 'Description cannot exceed 300 characters';
  if (!hasAlphabeticWord(clean)) {
    return 'Description must contain meaningful text (not only numbers or symbols)';
  }
  return null;
};

const validateNameWithRichText = (value, label = 'Project name', maxLen = 120) => {
  const plain = collapseSpaces(stripRichText(value));
  if (!plain) return `${label} is required`;
  if (/[^A-Za-z0-9\s.,\-–—&/:'()]/.test(plain)) {
    return `${label} can only contain letters, numbers, spaces, and basic punctuation`;
  }
  if (plain.length < 2 || plain.length > maxLen) {
    return `${label} must be between 2 and ${maxLen} characters`;
  }
  if (!hasAlphabeticWord(plain)) {
    return `${label} must contain letters/words (cannot be only numbers or symbols)`;
  }
  if (!PROJECT_TITLE_REGEX.test(plain)) {
    return `${label} must start with a letter or number and end with a letter, number, or )`;
  }
  return null;
};

const validateReadableText = (
  value,
  label,
  { required = false, minLen = 2, maxLen = 1500, requireWord = true } = {}
) => {
  const plain = collapseSpaces(stripRichText(value));
  if (!plain) {
    return required ? `${label} is required` : null;
  }
  if (plain.length < minLen) {
    return `${label} must be at least ${minLen} characters`;
  }
  if (plain.length > maxLen) {
    return `${label} cannot exceed ${maxLen} characters`;
  }
  const validLetters = requireWord ? hasAlphabeticWord(plain) : countLetters(plain) >= 1;
  if (!validLetters) {
    return `${label} must contain valid letters/words (not only numbers or symbols)`;
  }
  return null;
};

const validateTagItems = (items = [], label, { requireWord = true, maxItemLen = 140, maxLen } = {}) => {
  if (!Array.isArray(items)) return null;
  const limit = maxLen !== undefined ? maxLen : maxItemLen;
  for (const raw of items) {
    const plain = collapseSpaces(stripRichText(raw));
    if (!plain) continue;
    if (limit && plain.length > limit) {
      return `Each ${label} item cannot exceed ${limit} characters`;
    }
    const ok = requireWord ? hasAlphabeticWord(plain) : countLetters(plain) >= 1;
    if (!ok) {
      return `Each ${label} item must contain letters (not only numbers or symbols): "${plain}"`;
    }
  }
  return null;
};

const validateEmailAddress = (value, label = 'Email') => {
  const clean = collapseSpaces(stripRichText(value));
  if (!clean) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
    return `${label} must be a valid email address`;
  }
  return null;
};

const validatePhoneNumber = (value, label = 'Phone') => {
  const clean = collapseSpaces(stripRichText(value));
  if (!clean) return null;
  if (/[^0-9+\-()\s/,]/.test(clean)) {
    return `${label} contains invalid characters`;
  }
  const digits = (clean.match(/\d/g) || []).length;
  if (digits < 7 || digits > 20) {
    return `${label} must contain between 7 and 20 digits`;
  }
  return null;
};

module.exports = {
  collapseSpaces,
  validateCategoryName,
  validateCategoryDescription,
  validateNameWithRichText,
  validateReadableText,
  validateTagItems,
  validateEmailAddress,
  validatePhoneNumber,
};
