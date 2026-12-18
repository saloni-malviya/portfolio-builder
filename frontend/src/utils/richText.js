export const FONT_OPTIONS = [
  { label: 'Default (Tahoma)', value: '' },
  { label: 'Tahoma', value: "'Tahoma'" },
  { label: 'Segoe UI', value: "'Segoe UI'" },
  { label: 'Inter', value: "'Inter'" },
  { label: 'Poppins', value: "'Poppins'" },
  { label: 'Roboto', value: "'Roboto'" },
  { label: 'Open Sans', value: "'Open Sans'" },
  { label: 'Montserrat', value: "'Montserrat'" },
  { label: 'Lato', value: "'Lato'" },
  { label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans'" },
  { label: 'Playfair Display', value: "'Playfair Display'" },
  { label: 'Merriweather', value: "'Merriweather'" },
  { label: 'Georgia', value: "'Georgia'" },
];

export const FONT_SIZE_OPTIONS = [
  10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26, 28, 30, 32, 36, 40, 44, 48, 56,
];

export const QUICK_TEXT_COLORS = [
  '#0F172A',
  '#334155',
  '#0066CC',
  '#1D4ED8',
  '#059669',
  '#DC2626',
  '#D97706',
  '#7C3AED',
  '#FFFFFF',
];

const ALLOWED_TAGS = new Set(['SPAN', 'STRONG', 'B', 'EM', 'I', 'MARK', 'U', 'BR']);
const BLOCK_TAGS = new Set(['DIV', 'P', 'LI']);
const DROP_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'LINK']);
const RICH_TAG_REGEX = /<\/?(?:span|strong|b|em|i|mark|u|br|div|p)\b[^>]*>/i;

export const hasRichHtmlTags = (value = '') => RICH_TAG_REGEX.test(String(value || ''));

export const escapeHtml = (value = '') =>
  String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const rgbToHex = (colorStr = '') => {
  const str = String(colorStr || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(str)) return str.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(str)) {
    return `#${str[1]}${str[1]}${str[2]}${str[2]}${str[3]}${str[3]}`.toUpperCase();
  }
  const m = str.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
  if (!m) return '';
  const toHex = (n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0');
  return `#${toHex(m[1])}${toHex(m[2])}${toHex(m[3])}`.toUpperCase();
};

const sanitizeColorValue = (val = '') => {
  const str = String(val || '').trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(str)) return str;
  if (/^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i.test(str)) {
    return rgbToHex(str);
  }
  if (/^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(?:0|1|0?\.\d+)\s*\)$/i.test(str)) {
    return str;
  }
  return '';
};

const sanitizeFontFamilyValue = (val = '') => {
  const first = String(val || '').split(',')[0].trim();
  const clean = first.replace(/[^a-zA-Z0-9\s\-_]/g, '').trim();
  if (!clean) return '';
  return `'${clean}'`;
};

const sanitizeFontSizeValue = (val = '') => {
  const m = String(val || '').trim().match(/^(\d{1,2}(?:\.\d{1,2})?)px$/i);
  if (!m) return '';
  const num = Math.max(8, Math.min(96, parseFloat(m[1])));
  return `${Number.isInteger(num) ? num : Number(num.toFixed(2))}px`;
};

const sanitizeFontWeightValue = (val = '') => {
  const str = String(val || '').trim().toLowerCase();
  if (['normal', 'bold', '100', '200', '300', '400', '500', '600', '700', '800', '900'].includes(str)) {
    return str;
  }
  return '';
};

export const sanitizeStyleString = (styleText = '') => {
  if (!styleText) return '';
  const safeParts = [];
  const declarations = String(styleText).split(';');

  for (const decl of declarations) {
    const colonIdx = decl.indexOf(':');
    if (colonIdx === -1) continue;
    const prop = decl.slice(0, colonIdx).trim().toLowerCase();
    const rawVal = decl.slice(colonIdx + 1).trim();
    if (!rawVal || /url\s*\(|expression\s*\(/i.test(rawVal)) continue;

    if (prop === 'font-family') {
      const clean = sanitizeFontFamilyValue(rawVal);
      if (clean) safeParts.push(`font-family:${clean}`);
    } else if (prop === 'font-size') {
      const clean = sanitizeFontSizeValue(rawVal);
      if (clean) safeParts.push(`font-size:${clean}`);
    } else if (prop === 'color') {
      const clean = sanitizeColorValue(rawVal);
      if (clean) safeParts.push(`color:${clean}`);
    } else if (prop === 'background-color') {
      const clean = sanitizeColorValue(rawVal);
      if (clean) safeParts.push(`background-color:${clean}`);
    } else if (prop === 'font-weight') {
      const clean = sanitizeFontWeightValue(rawVal);
      if (clean) safeParts.push(`font-weight:${clean}`);
    } else if (prop === 'font-style' && (rawVal === 'italic' || rawVal === 'normal')) {
      safeParts.push(`font-style:${rawVal}`);
    } else if (prop === 'padding' && /^\d{1,2}px(?:\s+\d{1,2}px)*$/.test(rawVal)) {
      safeParts.push(`padding:${rawVal}`);
    } else if (prop === 'border-radius' && /^\d{1,2}px$/.test(rawVal)) {
      safeParts.push(`border-radius:${rawVal}`);
    }
  }

  return safeParts.join(';');
};

const formatInlineMarkdownInEscaped = (escaped = '') =>
  escaped
    .replace(
      /==([^=]+)==/g,
      '<mark style="background-color:#fef08a;color:#0f172a;font-weight:700;padding:0 3px;border-radius:2px;">$1</mark>'
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong style="font-weight:700;">$1</strong>');

const serializeSafeNode = (node) => {
  if (node.nodeType === Node.TEXT_NODE) {
    return formatInlineMarkdownInEscaped(escapeHtml(node.textContent || ''));
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return '';
  }

  const tag = node.tagName.toUpperCase();
  if (DROP_TAGS.has(tag)) return '';
  if (tag === 'BR') return '<br />';

  const childrenHtml = Array.from(node.childNodes).map(serializeSafeNode).join('');

  if (tag === 'FONT') {
    const face = sanitizeFontFamilyValue(node.getAttribute('face') || '');
    const color = sanitizeColorValue(node.getAttribute('color') || '');
    const style = [
      face ? `font-family:${face}` : '',
      color ? `color:${color}` : '',
      sanitizeStyleString(node.getAttribute('style') || ''),
    ]
      .filter(Boolean)
      .join(';');
    return style ? `<span style="${style}">${childrenHtml}</span>` : childrenHtml;
  }

  if (ALLOWED_TAGS.has(tag)) {
    const lowerTag = tag === 'B' ? 'strong' : tag === 'I' ? 'em' : tag.toLowerCase();
    let style = sanitizeStyleString(node.getAttribute('style') || '');
    if (lowerTag === 'mark' && !style) {
      style = 'background-color:#fef08a;color:#0f172a;font-weight:700;padding:0 3px;border-radius:2px;';
    }
    if (lowerTag === 'span' && !style) {
      return childrenHtml;
    }
    return style
      ? `<${lowerTag} style="${style}">${childrenHtml}</${lowerTag}>`
      : `<${lowerTag}>${childrenHtml}</${lowerTag}>`;
  }

  if (BLOCK_TAGS.has(tag)) {
    return `${childrenHtml}<br />`;
  }

  return childrenHtml;
};

export const sanitizeRichHtml = (value = '', { multiline = true } = {}) => {
  const str = String(value ?? '');
  if (!str) return '';

  if (!hasRichHtmlTags(str)) {
    const escaped = formatInlineMarkdownInEscaped(escapeHtml(str));
    return multiline ? escaped.replace(/\r?\n/g, '<br />') : escaped.replace(/\r?\n/g, ' ');
  }

  if (typeof DOMParser === 'undefined') {
    return str;
  }

  const doc = new DOMParser().parseFromString(`<div>${str}</div>`, 'text/html');
  const root = doc.body.firstChild;
  if (!root) return '';

  let html = Array.from(root.childNodes).map(serializeSafeNode).join('');
  html = html.replace(/(?:<br\s*\/?>\s*)+$/i, '');
  if (!multiline) {
    html = html.replace(/<br\s*\/?>/gi, ' ');
  }
  return html;
};

export const toEditorHtml = (value = '', { multiline = true } = {}) => {
  const str = String(value ?? '');
  if (!str) return '';
  return sanitizeRichHtml(str, { multiline });
};

export const extractCleanStorageValue = (el, { multiline = true } = {}) => {
  if (!el) return '';
  const sanitized = sanitizeRichHtml(el.innerHTML || '', { multiline });
  if (!sanitized) return '';

  // Keep clean plain text when user hasn't added any rich formatting tags
  const hasFormattingTag = /<\/?(?:span|strong|b|em|i|mark|u)\b/i.test(sanitized);
  if (!hasFormattingTag) {
    return stripRichText(sanitized, { preserveNewlines: multiline });
  }
  return sanitized;
};

export const stripRichText = (value = '', { preserveNewlines = false } = {}) => {
  const str = String(value ?? '');
  if (!str) return '';

  const withLineBreaks = str
    .replace(/<br\s*\/?>/gi, preserveNewlines ? '\n' : ' ')
    .replace(/<\/(?:div|p|li)>/gi, preserveNewlines ? '\n' : ' ');

  const withoutTags = withLineBreaks.replace(/<[^>]*>/g, '');

  const decoded = withoutTags
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/==([^=]+)==/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1');

  return preserveNewlines ? decoded.replace(/\n+$/, '') : decoded.replace(/\s+/g, ' ').trim();
};

export const formatRichHtml = (value = '', { multiline = true } = {}) =>
  sanitizeRichHtml(value, { multiline });

export const splitRichCommaList = (value = '') => {
  const str = String(value ?? '');
  const parts = [];
  const openStack = [];
  let parenDepth = 0;
  let current = '';

  for (let i = 0; i < str.length; i += 1) {
    if (str[i] === '<') {
      const closeIdx = str.indexOf('>', i);
      if (closeIdx !== -1) {
        const tagToken = str.slice(i, closeIdx + 1);
        const tagMatch = tagToken.match(/^<\s*(\/?)\s*(span|strong|b|em|i|mark|u)\b/i);
        if (tagMatch) {
          const isClose = Boolean(tagMatch[1]);
          const tagName = tagMatch[2].toLowerCase();
          if (isClose) {
            for (let k = openStack.length - 1; k >= 0; k -= 1) {
              if (openStack[k].tag === tagName) {
                openStack.splice(k, 1);
                break;
              }
            }
          } else if (!tagToken.endsWith('/>')) {
            openStack.push({ tag: tagName, open: tagToken });
          }
        }
        current += tagToken;
        i = closeIdx;
        continue;
      }
    }

    const ch = str[i];
    if (ch === '(' || ch === '[' || ch === '{') {
      parenDepth += 1;
      current += ch;
      continue;
    }
    if (ch === ')' || ch === ']' || ch === '}') {
      parenDepth = Math.max(0, parenDepth - 1);
      current += ch;
      continue;
    }

    const isNumericComma =
      i > 0 && i + 1 < str.length && /\d/.test(str[i - 1]) && /\d/.test(str[i + 1]);

    if (ch === ',' && parenDepth === 0 && !isNumericComma) {
      const closingSuffix = [...openStack].reverse().map((t) => `</${t.tag}>`).join('');
      const candidate = (current + closingSuffix).trim();
      if (stripRichText(candidate)) parts.push(sanitizeRichHtml(candidate, { multiline: false }));
      current = openStack.map((t) => t.open).join('');
    } else {
      current += ch;
    }
  }

  const tail = current.trim();
  if (stripRichText(tail)) parts.push(sanitizeRichHtml(tail, { multiline: false }));
  return parts;
};
