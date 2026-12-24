import { stripRichText } from './richText';

const hasText = (val = '') => stripRichText(val).length > 0;

const extractPlainLines = (html = '') => {
  const withBreaks = String(html ?? '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:div|p|li)>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
  return withBreaks.split(/\r?\n/);
};

const getInlineFontScale = (html = '', basePx = 15) => {
  const matches = String(html || '').match(/font-size:\s*(\d{1,2}(?:\.\d{1,2})?)px/gi) || [];
  let maxPx = basePx;
  matches.forEach((m) => {
    const val = parseFloat(m.replace(/font-size:\s*/i, ''));
    if (Number.isFinite(val) && val > maxPx) maxPx = val;
  });
  return Math.max(1, maxPx / basePx);
};

const estimateTextHeight = (html = '', { basePx = 15, charsPerLine = 95, lineHeight = 22.2, scale = 1 } = {}) => {
  const fontMult = getInlineFontScale(html, basePx);
  const effChars = Math.max(24, Math.floor(charsPerLine / (scale * fontMult)));
  const effLineH = lineHeight * scale * fontMult;
  const lines = extractPlainLines(html);
  let visualLines = 0;
  lines.forEach((ln) => {
    const trimmed = ln.trim();
    visualLines += trimmed.length === 0 ? 1 : Math.ceil(trimmed.length / effChars);
  });
  return Math.max(1, visualLines) * effLineH;
};

const estimateBadgeRows = (highlights = [], scale = 1) => {
  const items = highlights.filter(hasText);
  if (items.length === 0) return 0;
  const rowWidth = 640;
  let rows = 1;
  let usedW = 0;
  items.forEach((item, idx) => {
    const txt = stripRichText(item);
    const w = 26 + txt.length * 6.8 * scale;
    const gap = idx > 0 && usedW > 0 ? 8 : 0;
    if (usedW > 0 && usedW + gap + w > rowWidth) {
      rows += 1;
      usedW = w;
    } else {
      usedW += gap + w;
    }
  });
  return rows * 26 * scale + Math.max(0, rows - 1) * 8;
};

const estimateTechBlockHeight = (techItems = [], scale = 1, includeHeading = true, tight = false) => {
  const count = techItems.length;
  if (count === 0) return 0;
  const headingH = includeHeading ? 28 * scale : 0;
  if (count > 12) {
    let rows = 1;
    let usedW = 0;
    techItems.forEach((item, idx) => {
      const txt = stripRichText(item.tech || item);
      const w = 22 + txt.length * 6.4 * scale;
      const gap = idx > 0 && usedW > 0 ? 6 : 0;
      if (usedW > 0 && usedW + gap + w > 640) {
        rows += 1;
        usedW = w;
      } else {
        usedW += gap + w;
      }
    });
    return headingH + rows * (24 * scale) + Math.max(0, rows - 1) * 6;
  }

  const rows = Math.ceil(count / 4);
  const gap = count > 8 || tight ? 6 : 8;
  let rowsH = 0;
  for (let r = 0; r < rows; r += 1) {
    const slice = techItems.slice(r * 4, r * 4 + 4);
    const maxLen = slice.reduce((m, it) => Math.max(m, stripRichText(it.tech || it).length), 0);
    const wrapAt = count > 8 ? 23 : 21;
    const lines = maxLen > wrapAt ? 2 : 1;
    const pad = count > 8 ? (tight ? 10 : 14) : (tight ? 17 : 25);
    const lineH = count > 8 ? 14.5 : 16;
    rowsH += (pad + lines * lineH) * scale;
  }
  return headingH + rowsH + Math.max(0, rows - 1) * gap;
};

const estimateResultItemHeight = (text = '', scale = 1) => {
  const h = estimateTextHeight(text, {
    basePx: 15,
    charsPerLine: 86,
    lineHeight: 20.5,
    scale,
  });
  return h;
};

const VOID_OR_SELF_TAGS = /^<(?:br|hr|img)\b[^>]*\/?>$/i;
const CLOSE_TAG_REGEX = /^<\/([a-z0-9-]+)\s*>$/i;
const OPEN_TAG_REGEX = /^<([a-z0-9-]+)(?:\s[^>]*)?>$/i;

/**
 * Splits rich HTML (or plain text) into clean chunks fitting within a height budget
 * without cutting words mid-word or breaking HTML tag nesting.
 */
const splitHtmlToFit = (html = '', firstMaxH, nextMaxH, { scale = 1 } = {}) => {
  const raw = String(html || '');
  if (!raw.trim()) return [];

  // Tokenize into HTML tags and breakable text pieces (newline / space boundaries)
  const rawTokens = raw.split(/(<[^>]+>|\r?\n)/g).filter((t) => t !== '');
  const tokens = [];
  rawTokens.forEach((tok) => {
    if (tok.startsWith('<') || /^\r?\n$/.test(tok)) {
      tokens.push(tok);
    } else {
      // Split text at whitespace keeping whitespace attached so joining is exact
      const words = tok.split(/(\s+)/g).filter((w) => w !== '');
      tokens.push(...words);
    }
  });

  const chunks = [];
  let activeStack = [];
  let currentParts = [];
  let currentBudget = firstMaxH;

  const reopenPrefix = (stack) => stack.map((item) => item.openTag).join('');
  const closingSuffix = (stack) => [...stack].reverse().map((item) => `</${item.tag}>`).join('');

  const buildCandidateText = (parts, stack) => `${parts.join('')}${closingSuffix(stack)}`;

  const flushChunk = () => {
    const out = buildCandidateText(currentParts, activeStack).trim();
    if (stripRichText(out).length > 0) {
      chunks.push(out);
    }
    currentParts = activeStack.length > 0 ? [reopenPrefix(activeStack)] : [];
    currentBudget = nextMaxH;
  };

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];

    if (tok.startsWith('<')) {
      const isBreakTag = /^<(?:br\s*\/?|\/(?:p|div))>$/i.test(tok);
      if (isBreakTag) {
        const candidate = buildCandidateText([...currentParts, tok], activeStack);
        const est = estimateTextHeight(candidate, { scale });
        if (currentParts.length > 0 && est > currentBudget) {
          flushChunk();
          if (!/^<br/i.test(tok)) {
            const closeMatch = tok.match(CLOSE_TAG_REGEX);
            if (closeMatch) {
              const idx = activeStack.map((s) => s.tag).lastIndexOf(closeMatch[1].toLowerCase());
              if (idx >= 0) activeStack.splice(idx, 1);
            }
          }
          continue;
        }
      }

      if (!VOID_OR_SELF_TAGS.test(tok)) {
        const closeMatch = tok.match(CLOSE_TAG_REGEX);
        if (closeMatch) {
          const tag = closeMatch[1].toLowerCase();
          const idx = activeStack.map((s) => s.tag).lastIndexOf(tag);
          if (idx >= 0) activeStack.splice(idx, 1);
        } else {
          const openMatch = tok.match(OPEN_TAG_REGEX);
          if (openMatch && !tok.endsWith('/>')) {
            activeStack.push({ tag: openMatch[1].toLowerCase(), openTag: tok });
          }
        }
      }
      currentParts.push(tok);
      continue;
    }

    if (/^\r?\n$/.test(tok)) {
      const candidate = buildCandidateText([...currentParts, tok], activeStack);
      if (currentParts.length > 0 && estimateTextHeight(candidate, { scale }) > currentBudget) {
        flushChunk();
      } else {
        currentParts.push(tok);
      }
      continue;
    }

    // Text/word token
    if (/^\s+$/.test(tok) && currentParts.length === 0) {
      continue;
    }

    const candidate = buildCandidateText([...currentParts, tok], activeStack);
    const estH = estimateTextHeight(candidate, { scale });
    if (estH > currentBudget && stripRichText(buildCandidateText(currentParts, activeStack)).length > 0) {
      flushChunk();
      if (!/^\s+$/.test(tok)) {
        currentParts.push(tok);
      }
    } else {
      currentParts.push(tok);
    }
  }

  const tail = buildCandidateText(currentParts, activeStack).trim();
  if (stripRichText(tail).length > 0) {
    chunks.push(tail);
  }
  return chunks.length > 0 ? chunks : [raw];
};

/**
 * Splits a single project into 1 or more A4 page slices so overflowing content
 * wraps onto continuation pages cleanly and the next project starts on a fresh page.
 */
export const paginateSingleProject = (
  project,
  { isFirstProjectSection = false, fontScale = 100, categoryName = 'Web Development', editMode = false } = {}
) => {
  if (!project) {
    return [
      {
        isEmptyPlaceholder: true,
        isContinuation: false,
        isDense: false,
        showHeader: true,
      },
    ];
  }

  const scale = (Number(fontScale) || 100) / 100;
  const imgUrls = Array.isArray(project.images)
    ? project.images
        .map((img) => (typeof img === 'string' ? img : img?.url))
        .filter(Boolean)
        .slice(0, 3)
    : [];

  const rawImgH = Number(project.imageHeight);
  const customImgProvided = Number.isFinite(rawImgH) && rawImgH > 0;
  const imgHeight =
    imgUrls.length > 0
      ? (customImgProvided ? Math.max(90, Math.min(250, Math.round(rawImgH))) : 165)
      : 0;
  const imgBlockH = imgHeight;

  const challengeText = project.challenge || project.description || '';
  const solutionText = project.solution || '';
  const hasChallenge = editMode || hasText(challengeText);
  const hasSolution = hasText(solutionText);

  const highlights =
    project.highlights && project.highlights.length > 0 ? project.highlights : [categoryName];
  const filteredHighlights = highlights.filter(hasText);

  const techItems = (project.techStack || [])
    .map((tech, tIdx) => ({ tech, tIdx }))
    .filter((item) => hasText(item.tech));

  const resultItems = (project.results || [])
    .map((text, rIdx) => ({ text, rIdx }))
    .filter((item) => hasText(item.text));

  const hasQuote = hasText(project.clientQuote);
  const titleText = stripRichText(project.title || '');
  const titleCharsPerLine = project.githubLink || project.youtubeLink ? 52 : 62;
  const titleLines = Math.max(1, Math.ceil(titleText.length / (titleCharsPerLine / scale)));
  const titleBlockH = titleLines * 28 * scale;
  const badgesBlockH = estimateBadgeRows(filteredHighlights, scale);

  const challengeBlockH = hasChallenge ? 28 * scale + estimateTextHeight(challengeText, { scale }) : 0;
  const solutionBlockH = hasSolution ? 28 * scale + estimateTextHeight(solutionText, { scale }) : 0;
  const techBlockH = estimateTechBlockHeight(techItems, scale, true);
  const resultsBulletHList = resultItems.map((it) => estimateResultItemHeight(it.text, scale));
  const resultsBlockH =
    resultItems.length > 0
      ? 28 * scale +
        resultsBulletHList.reduce((sum, h) => sum + h, 0) +
        Math.max(0, resultItems.length - 1) * 5
      : 0;
  const quoteBlockH = hasQuote
    ? 64 + estimateTextHeight(project.clientQuote, { basePx: 13.5, charsPerLine: 86, lineHeight: 20.5, scale })
    : 0;

  // Total inner height budgets matching calibrated Chrome A4 DOM heights:
  // A4 = 1123px; outer py-8 = 64px; footer+pb-3 = 42px; Featured Heading on very first page = 70px
  const firstPageCardMax = isFirstProjectSection ? 942 : 1012;
  const nextPageCardMax = 1012;

  const naturalDenseFlag =
    techItems.length > 12 ||
    (challengeText.length + solutionText.length > 540 && hasQuote);

  const calcSinglePageTotal = (mode) => {
    const isTight = mode === 'tight';
    const isDense = mode === 'dense';
    const pad = isTight ? 34 : isDense ? 42 : 50;
    const gap = isTight ? 8 : isDense ? 10 : 16;
    const effImgH = imgUrls.length > 0 && !customImgProvided && isTight ? 145 : imgBlockH;
    const effTechH = isTight ? estimateTechBlockHeight(techItems, scale, true, true) : techBlockH;
    const effResH =
      resultItems.length > 0 && isTight
        ? Math.max(0, resultsBlockH - Math.max(0, resultItems.length - 1) * 2.5)
        : resultsBlockH;
    const effQuoteH = hasQuote && isTight ? Math.max(52, quoteBlockH - 12) : quoteBlockH;

    const blocks = [
      effImgH,
      titleBlockH,
      badgesBlockH,
      challengeBlockH,
      solutionBlockH,
      effTechH,
      effResH,
      effQuoteH,
    ].filter((h) => h > 0);
    return pad + blocks.reduce((s, h) => s + h, 0) + Math.max(0, blocks.length - 1) * gap;
  };

  const singlePageModes = naturalDenseFlag ? ['dense', 'tight'] : ['normal', 'dense', 'tight'];
  for (const mode of singlePageModes) {
    if (calcSinglePageTotal(mode) <= firstPageCardMax - 6) {
      return [
        {
          isContinuation: false,
          isDense: mode !== 'normal',
          fitMode: mode,
          showHeader: true,
          challengePart: hasChallenge
            ? { html: challengeText, chunkIdx: 0, allChunks: [challengeText], isContinued: false }
            : null,
          solutionPart: hasSolution
            ? { html: solutionText, chunkIdx: 0, allChunks: [solutionText], isContinued: false }
            : null,
          techPart: techItems.length > 0 ? { items: techItems, totalTechCount: techItems.length, isContinued: false } : null,
          resultsPart: resultItems.length > 0 ? { items: resultItems, isContinued: false } : null,
          showQuote: hasQuote,
        },
      ];
    }
  }

  // ==================== MULTI-PAGE SPLIT FOR LONG PROJECTS ====================
  const isDense = naturalDenseFlag;
  const pad = isDense ? 42 : 50;
  const gap = isDense ? 10 : 16;
  const safety = 14;
  const multiCardMax = isFirstProjectSection ? 945 : 1015;
  const multiNextCardMax = 1015;
  const contHeaderH = 0;

  const pages = [];
  const createPage = (isContinuation) => ({
    isContinuation,
    isDense,
    showHeader: !isContinuation,
    challengePart: null,
    solutionPart: null,
    techPart: null,
    resultsPart: null,
    showQuote: false,
    _usedInner: 0,
    _blockCount: 0,
    _maxInner: (isContinuation ? multiNextCardMax : multiCardMax) - pad - safety,
  });

  let cur = createPage(false);
  const pushNewPage = () => {
    pages.push(cur);
    cur = createPage(true);
  };
  const remainingH = (p = cur) => p._maxInner - p._usedInner - (p._blockCount > 0 ? gap : 0);
  const consumeH = (h, p = cur) => {
    if (h <= 0) return;
    p._usedInner += (p._blockCount > 0 ? gap : 0) + h;
    p._blockCount += 1;
  };

  // 1. Header blocks always stay together on Page 1 of this project
  if (imgBlockH > 0) consumeH(imgBlockH);
  consumeH(titleBlockH);
  if (badgesBlockH > 0) consumeH(badgesBlockH);

  // 2. Helper for Challenge & Solution (splits paragraph/sentence-wise only if needed)
  const placeTextSection = (fieldKey, fullText, headingTextH) => {
    const bodyH = estimateTextHeight(fullText, { scale });
    const totalH = headingTextH + bodyH;
    const rem = remainingH();

    if (totalH <= rem) {
      cur[fieldKey] = { html: fullText, chunkIdx: 0, allChunks: [fullText], isContinued: false };
      consumeH(totalH);
      return;
    }

    const fullFreshCap = nextPageCardMax - pad - safety - contHeaderH - gap - headingTextH;
    if (totalH <= fullFreshCap && rem < 150) {
      // Push whole section cleanly to next page when very little space remains here
      pushNewPage();
      cur[fieldKey] = { html: fullText, chunkIdx: 0, allChunks: [fullText], isContinued: false };
      consumeH(totalH);
      return;
    }

    // Split text cleanly into page-sized chunks
    let firstBudgetBody = rem - headingTextH;
    if (firstBudgetBody < 75) {
      pushNewPage();
      firstBudgetBody = remainingH() - headingTextH;
    }
    const nextBudgetBody = nextPageCardMax - pad - safety - contHeaderH - gap - headingTextH;
    const chunks = splitHtmlToFit(fullText, Math.max(80, firstBudgetBody), Math.max(120, nextBudgetBody), { scale });

    chunks.forEach((chunkHtml, cIdx) => {
      if (cIdx > 0) pushNewPage();
      const chunkH = headingTextH + estimateTextHeight(chunkHtml, { scale });
      cur[fieldKey] = {
        html: chunkHtml,
        chunkIdx: cIdx,
        allChunks: chunks,
        isContinued: cIdx > 0,
      };
      consumeH(chunkH);
    });
  };

  if (hasChallenge) placeTextSection('challengePart', challengeText, 28 * scale);
  if (hasSolution) placeTextSection('solutionPart', solutionText, 28 * scale);

  // 3. Technologies Used
  if (techItems.length > 0) {
    if (techBlockH <= remainingH()) {
      cur.techPart = { items: techItems, totalTechCount: techItems.length, isContinued: false };
      consumeH(techBlockH);
    } else {
      const freshTechCap = nextPageCardMax - pad - safety - contHeaderH - gap;
      if (techBlockH <= freshTechCap) {
        pushNewPage();
        cur.techPart = { items: techItems, totalTechCount: techItems.length, isContinued: false };
        consumeH(techBlockH);
      } else {
        // Split massive 25+ tech list into row-aligned slices
        const batchSize = 16;
        for (let start = 0; start < techItems.length; start += batchSize) {
          const slice = techItems.slice(start, start + batchSize);
          const sliceH = estimateTechBlockHeight(slice, scale, true);
          if (sliceH > remainingH() && cur._blockCount > 0) pushNewPage();
          cur.techPart = {
            items: slice,
            totalTechCount: techItems.length,
            isContinued: start > 0,
          };
          consumeH(sliceH);
        }
      }
    }
  }

  // 4. Results (supports splitting bullet-by-bullet cleanly across pages)
  if (resultItems.length > 0) {
    const resGap = isDense ? 4 : 6;
    const multiResultsTotalH =
      28 * scale +
      resultsBulletHList.reduce((sum, h) => sum + h, 0) +
      Math.max(0, resultItems.length - 1) * resGap;
    if (multiResultsTotalH <= remainingH()) {
      cur.resultsPart = { items: resultItems, isContinued: false };
      consumeH(multiResultsTotalH);
    } else {
      let idx = 0;
      let started = false;
      while (idx < resultItems.length) {
        let rem = remainingH();
        const headingH = started ? 0 : 28 * scale;
        const firstBulletH = resultsBulletHList[idx];

        if (rem < headingH + firstBulletH + 4) {
          pushNewPage();
          rem = remainingH();
        }

        let sliceEnd = idx;
        let usedBulletsH = headingH;
        while (sliceEnd < resultItems.length) {
          const bH = resultsBulletHList[sliceEnd] + (sliceEnd > idx ? resGap : 0);
          if (sliceEnd > idx && usedBulletsH + bH > rem) break;
          usedBulletsH += bH;
          sliceEnd += 1;
        }

        cur.resultsPart = {
          items: resultItems.slice(idx, sliceEnd),
          isContinued: started,
        };
        consumeH(usedBulletsH);
        started = true;
        idx = sliceEnd;
      }
    }
  }

  // 5. Client Quote
  if (hasQuote) {
    if (quoteBlockH > remainingH()) {
      pushNewPage();
    }
    cur.showQuote = true;
    consumeH(quoteBlockH);
  }

  pages.push(cur);
  return pages;
};
