import { stripRichText } from './richText';

export const CATEGORY_INVALID_CHARS_REGEX = /[^A-Za-z0-9\s.&/'-]/;
export const TITLE_INVALID_CHARS_REGEX = /[^A-Za-z0-9\s.,\-–—&/:'()]/;

const CATEGORY_NAME_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s.&/'-]*[A-Za-z0-9]$/;
const PROJECT_TITLE_REGEX = /^[A-Za-z0-9][A-Za-z0-9\s.,\-–—&/:'()]*[A-Za-z0-9)]$/;

const collapseSpaces = (value = '') => String(value ?? '').trim().replace(/\s+/g, ' ');
const countLetters = (value = '') => (String(value).match(/[A-Za-z]/g) || []).length;
const hasAlphabeticWord = (value = '') => /[A-Za-z]{2,}/.test(String(value));

export const validateCategoryName = (value) => {
  const clean = collapseSpaces(value);
  if (!clean) return 'Category name is required';
  if (CATEGORY_INVALID_CHARS_REGEX.test(clean)) {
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

export const validateCategoryDescription = (value) => {
  const clean = collapseSpaces(value);
  if (!clean) return null;
  if (clean.length > 300) return 'Description cannot exceed 300 characters';
  if (!hasAlphabeticWord(clean)) {
    return 'Description must contain meaningful text (not only numbers or symbols)';
  }
  return null;
};

export const validateProjectTitle = (rawHtmlOrText, label = 'Project name', maxLen = 120) => {
  const plain = collapseSpaces(stripRichText(rawHtmlOrText));
  if (!plain) return `${label} is required`;
  if (TITLE_INVALID_CHARS_REGEX.test(plain)) {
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

export const validateReadableText = (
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
  const ok = requireWord ? hasAlphabeticWord(plain) : countLetters(plain) >= 1;
  if (!ok) {
    return `${label} must contain valid letters/words (not only numbers or symbols)`;
  }
  return null;
};

export const validateTagItem = (rawHtmlOrText, label = 'Tag', { requireWord = true, maxLen = 140, maxItemLen } = {}) => {
  const plain = collapseSpaces(stripRichText(rawHtmlOrText));
  if (!plain) return null;
  const limit = maxItemLen !== undefined ? maxItemLen : maxLen;
  if (limit && plain.length > limit) {
    return `Each ${label} item cannot exceed ${limit} characters`;
  }
  const ok = requireWord ? hasAlphabeticWord(plain) : countLetters(plain) >= 1;
  if (!ok) {
    return `Each ${label} item must contain letters (not only numbers or symbols): "${plain}"`;
  }
  return null;
};

export const validateTagItems = (items = [], label = 'Tag', options = {}) => {
  if (!Array.isArray(items)) return null;
  for (const item of items) {
    const err = validateTagItem(item, label, options);
    if (err) return err;
  }
  return null;
};

export const validateHttpUrl = (value, label = 'Link') => {
  const clean = String(value ?? '').trim();
  if (!clean) return null;
  try {
    const parsed = new URL(clean);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return `${label} must start with http:// or https://`;
    }
    if (!parsed.hostname || !parsed.hostname.includes('.') || !/[A-Za-z]/.test(parsed.hostname)) {
      return `${label} must be a valid web URL (e.g. https://example.com)`;
    }
    return null;
  } catch {
    return `${label} must be a valid URL starting with http:// or https://`;
  }
};

export const validateEmailAddress = (value, label = 'Email') => {
  const clean = collapseSpaces(stripRichText(value));
  if (!clean) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean)) {
    return `${label} must be a valid email address`;
  }
  return null;
};

export const validatePhoneNumber = (value, label = 'Phone') => {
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
