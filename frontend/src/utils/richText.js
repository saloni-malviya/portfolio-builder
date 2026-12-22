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

export const LINE_SPACING_OPTIONS = [
  { label: 'Line: Auto', value: '' },
  { label: '1.0', value: '1' },
  { label: '1.15', value: '1.15' },
  { label: '1.35', value: '1.35' },
  { label: '1.5', value: '1.5' },
  { label: '1.75', value: '1.75' },
  { label: '2.0', value: '2' },
  { label: '2.4', value: '2.4' },
];

export const PARAGRAPH_SPACING_OPTIONS = [
  { label: 'Space: 0px', value: '' },
  { label: '4px', value: '4' },
  { label: '8px', value: '8' },
  { label: '12px', value: '12' },
  { label: '16px', value: '16' },
  { label: '24px', value: '24' },
  { label: '32px', value: '32' },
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

const sanitizeLineHeightValue = (val = '') => {
  const str = String(val || '').trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(str)) return '';
  const num = Math.max(1, Math.min(3, parseFloat(str)));
  return String(Number(num.toFixed(2)));
};

const sanitizeBlockSpacingValue = (val = '') => {
  const m = String(val || '').trim().match(/^(\d{1,2}(?:\.\d{1,2})?)px$/i);
  if (!m) return '';
  const num = Math.max(0, Math.min(64, parseFloat(m[1])));
  return `${Number.isInteger(num) ? num : Number(num.toFixed(2))}px`;
};

export const extractBlockSpacingStyle = (value = '') => {
  const str = String(value ?? '');
  const style = {};
  const lhMatch = str.match(/line-height\s*:\s*(\d+(?:\.\d{1,2})?)/i);
  if (lhMatch) {
    const cleanLh = sanitizeLineHeightValue(lhMatch[1]);
    if (cleanLh) style.lineHeight = cleanLh;
  }
  const mtMatch = str.match(/(?:padding-top|margin-top)\s*:\s*(\d{1,2}(?:\.\d{1,2})?px)/i);
  if (mtMatch) {
    const cleanMt = sanitizeBlockSpacingValue(mtMatch[1]);
    if (cleanMt) style.paddingTop = cleanMt;
  }
  const mbMatch = str.match(/margin-bottom\s*:\s*(\d{1,2}(?:\.\d{1,2})?px)/i);
  if (mbMatch) {
    const cleanMb = sanitizeBlockSpacingValue(mbMatch[1]);
    if (cleanMb) style.marginBottom = cleanMb;
  }
  return style;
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
    } else if (prop === 'line-height') {
      const clean = sanitizeLineHeightValue(rawVal);
      if (clean) safeParts.push(`line-height:${clean}`);
    } else if (prop === 'padding-top') {
      const clean = sanitizeBlockSpacingValue(rawVal);
      if (clean) safeParts.push(`padding-top:${clean}`);
    } else if (prop === 'margin-top') {
      const clean = sanitizeBlockSpacingValue(rawVal);
      if (clean) safeParts.push(`margin-top:${clean}`);
    } else if (prop === 'margin-bottom') {
      const clean = sanitizeBlockSpacingValue(rawVal);
      if (clean) safeParts.push(`margin-bottom:${clean}`);
    } else if (prop === 'display' && rawVal.toLowerCase() === 'block') {
      safeParts.push('display:block');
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

const decodeBasicEntities = (value = '') => {
  let prev = String(value ?? '');
  for (let i = 0; i < 5; i += 1) {
    const next = prev
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#(?:39|x27);/gi, "'");
    if (next === prev) return next;
    prev = next;
  }
  return prev;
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
    return formatInlineMarkdownInEscaped(escapeHtml(decodeBasicEntities(node.textContent || ''))).replace(
      /\r?\n/g,
      '<br />'
    );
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
    const escaped = formatInlineMarkdownInEscaped(escapeHtml(decodeBasicEntities(str)));
    return multiline ? escaped.replace(/\r?\n/g, '<br />') : escaped.replace(/\r?\n/g, ' ');
  }

  if (typeof DOMParser === 'undefined') {
    return str;
  }

  const doc = new DOMParser().parseFromString(`<div>${str}</div>`, 'text/html');
  const root = doc.body.firstChild;
  if (!root) return '';

  let html = Array.from(root.childNodes).map(serializeSafeNode).join('');
  if (!multiline) {
    html = html.replace(/(?:<br\s*\/?>\s*)+$/i, '').replace(/<br\s*\/?>/gi, ' ');
  } else {
    const trailingMatch = html.match(/(?:<br\s*\/?>\s*)+$/i);
    if (trailingMatch) {
      const brCount = (trailingMatch[0].match(/<br\s*\/?>/gi) || []).length;
      if (brCount === 1) {
        html = html.slice(0, trailingMatch.index);
      }
    }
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

  // Keep clean plain text when user hasn't added any formatting tags or intentional edge Enter breaks
  const hasFormattingTag = /<\/?(?:span|strong|b|em|i|mark|u)\b/i.test(sanitized);
  const hasEdgeBreak = multiline && /(?:^\s*<br\s*\/?>|<br\s*\/?>\s*$)/i.test(sanitized);
  if (!hasFormattingTag && !hasEdgeBreak) {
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

  const decoded = decodeBasicEntities(withoutTags)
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
      const cleaned = hasRichHtmlTags(candidate)
        ? sanitizeRichHtml(candidate, { multiline: false })
        : stripRichText(candidate);
      if (stripRichText(cleaned)) parts.push(cleaned);
      current = openStack.map((t) => t.open).join('');
    } else {
      current += ch;
    }
  }

  const tail = current.trim();
  const cleanedTail = hasRichHtmlTags(tail)
    ? sanitizeRichHtml(tail, { multiline: false })
    : stripRichText(tail);
  if (stripRichText(cleanedTail)) parts.push(cleanedTail);
  return parts;
};
