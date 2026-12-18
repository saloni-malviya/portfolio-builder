const RICH_TAG_REGEX = /<\/?(?:span|strong|b|em|i|mark|u|br|div|p)\b[^>]*>/i;

const escapeHtml = (value = '') =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const sanitizeColor = (val = '') => {
  const str = String(val || '').trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(str)) return str;
  const rgbMatch = str.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
  if (rgbMatch) {
    const hex = (n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0');
    return `#${hex(rgbMatch[1])}${hex(rgbMatch[2])}${hex(rgbMatch[3])}`.toUpperCase();
  }
  if (/^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(?:0|1|0?\.\d+)\s*\)$/i.test(str)) {
    return str;
  }
  return '';
};

const sanitizeFontFamily = (val = '') => {
  const first = String(val || '').split(',')[0].trim();
  const clean = first.replace(/[^a-zA-Z0-9\s\-_]/g, '').trim();
  return clean ? `'${clean}'` : '';
};

const sanitizeFontSize = (val = '') => {
  const m = String(val || '').trim().match(/^(\d{1,2}(?:\.\d{1,2})?)px$/i);
  if (!m) return '';
  const num = Math.max(8, Math.min(96, parseFloat(m[1])));
  return `${Number.isInteger(num) ? num : Number(num.toFixed(2))}px`;
};

const sanitizeFontWeight = (val = '') => {
  const str = String(val || '').trim().toLowerCase();
  return ['normal', 'bold', '100', '200', '300', '400', '500', '600', '700', '800', '900'].includes(str)
    ? str
    : '';
};

const sanitizeStyle = (styleText = '') => {
  if (!styleText) return '';
  const safe = [];
  for (const decl of String(styleText).split(';')) {
    const idx = decl.indexOf(':');
    if (idx === -1) continue;
    const prop = decl.slice(0, idx).trim().toLowerCase();
    const val = decl.slice(idx + 1).trim();
    if (!val || /url\s*\(|expression\s*\(/i.test(val)) continue;

    if (prop === 'font-family') {
      const c = sanitizeFontFamily(val);
      if (c) safe.push(`font-family:${c}`);
    } else if (prop === 'font-size') {
      const c = sanitizeFontSize(val);
      if (c) safe.push(`font-size:${c}`);
    } else if (prop === 'color') {
      const c = sanitizeColor(val);
      if (c) safe.push(`color:${c}`);
    } else if (prop === 'background-color') {
      const c = sanitizeColor(val);
      if (c) safe.push(`background-color:${c}`);
    } else if (prop === 'font-weight') {
      const c = sanitizeFontWeight(val);
      if (c) safe.push(`font-weight:${c}`);
    } else if (prop === 'font-style' && (val === 'italic' || val === 'normal')) {
      safe.push(`font-style:${val}`);
    } else if (prop === 'padding' && /^\d{1,2}px(?:\s+\d{1,2}px)*$/.test(val)) {
      safe.push(`padding:${val}`);
    } else if (prop === 'border-radius' && /^\d{1,2}px$/.test(val)) {
      safe.push(`border-radius:${val}`);
    }
  }
  return safe.join(';');
};

const applyLegacyMarkers = (escaped = '') =>
  escaped
    .replace(
      /==([^=]+)==/g,
      '<mark style="background-color:#fef08a;color:#0f172a;font-weight:700;padding:0 3px;border-radius:2px;">$1</mark>'
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong style="font-weight:700;">$1</strong>');

const formatRichHtml = (value = '') => {
  const str = String(value ?? '');
  if (!str) return '';

  if (!RICH_TAG_REGEX.test(str)) {
    return applyLegacyMarkers(escapeHtml(str)).replace(/\r?\n/g, '<br />');
  }

  // Strip dangerous script/style/iframe blocks completely
  const cleanedScripts = str.replace(
    /<\s*(script|style|iframe|object|embed|svg)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ''
  );

  // Tokenize allowed HTML tags vs text nodes safely
  const tagPattern = /<\s*(\/?)\s*(span|strong|b|em|i|mark|u|br|div|p)(\s+[^>]*)?\s*\/?>/gi;
  let result = '';
  let lastIndex = 0;
  let match;

  while ((match = tagPattern.exec(cleanedScripts)) !== null) {
    if (match.index > lastIndex) {
      const textChunk = cleanedScripts.slice(lastIndex, match.index);
      result += applyLegacyMarkers(escapeHtml(textChunk.replace(/<[^>]*>/g, '')));
    }

    const isClose = Boolean(match[1]);
    const rawTag = match[2].toLowerCase();
    const attrs = match[3] || '';

    if (rawTag === 'br') {
      result += '<br />';
    } else if (rawTag === 'div' || rawTag === 'p') {
      if (isClose) result += '<br />';
    } else {
      const outTag = rawTag === 'b' ? 'strong' : rawTag === 'i' ? 'em' : rawTag;
      if (isClose) {
        result += `</${outTag}>`;
      } else {
        const styleMatch = attrs.match(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
        const rawStyle = styleMatch ? styleMatch[1] ?? styleMatch[2] ?? '' : '';
        let safeStyle = sanitizeStyle(rawStyle);
        if (outTag === 'mark' && !safeStyle) {
          safeStyle = 'background-color:#fef08a;color:#0f172a;font-weight:700;padding:0 3px;border-radius:2px;';
        }
        result += safeStyle ? `<${outTag} style="${safeStyle}">` : `<${outTag}>`;
      }
    }

    lastIndex = tagPattern.lastIndex;
  }

  if (lastIndex < cleanedScripts.length) {
    const tail = cleanedScripts.slice(lastIndex);
    result += applyLegacyMarkers(escapeHtml(tail.replace(/<[^>]*>/g, '')));
  }

  return result.replace(/(?:<br\s*\/?>\s*)+$/i, '');
};

const stripRichText = (value = '') =>
  String(value ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:div|p|li)>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/==([^=]+)==/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

module.exports = {
  escapeHtml,
  formatRichHtml,
  stripRichText,
};
