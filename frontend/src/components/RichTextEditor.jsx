import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpDown,
  ArrowUpToLine,
  Bold,
  Eraser,
  Highlighter,
  Plus,
  Type,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  FONT_OPTIONS,
  FONT_SIZE_OPTIONS,
  LINE_SPACING_OPTIONS,
  PARAGRAPH_SPACING_OPTIONS,
  QUICK_TEXT_COLORS,
  extractCleanStorageValue,
  rgbToHex,
  splitRichCommaList,
  stripRichText,
  toEditorHtml,
} from '../utils/richText';

const RichTextContext = createContext(null);

const cleanDescendantStyleProp = (fragment, propName) => {
  const walker = document.createTreeWalker(fragment, NodeFilter.SHOW_ELEMENT);
  const elements = [];
  let node;
  while ((node = walker.nextNode())) {
    elements.push(node);
  }
  for (const el of elements) {
    if (propName === 'fontWeight' && (el.tagName === 'STRONG' || el.tagName === 'B')) {
      const span = document.createElement('span');
      if (el.getAttribute('style')) span.setAttribute('style', el.getAttribute('style'));
      while (el.firstChild) span.appendChild(el.firstChild);
      span.style.fontWeight = '';
      el.replaceWith(span);
    } else {
      el.style[propName] = '';
    }
  }
};

const unwrapTags = (fragment, tagNames) => {
  const set = new Set(tagNames.map((t) => t.toUpperCase()));
  const els = Array.from(fragment.querySelectorAll('*'));
  for (const el of els) {
    if (set.has(el.tagName.toUpperCase())) {
      const parent = el.parentNode;
      while (el.firstChild) {
        parent.insertBefore(el.firstChild, el);
      }
      parent.removeChild(el);
    }
  }
};

const collapseEmptySpans = (root) => {
  const tags = Array.from(root.querySelectorAll('span, strong, b, mark, em, i'));
  for (const el of tags) {
    if (!el.textContent && !el.querySelector('br')) {
      el.remove();
      continue;
    }
    if (el.tagName === 'SPAN') {
      if (
        !el.style.lineHeight &&
        !el.style.paddingTop &&
        !el.style.marginBottom &&
        el.style.display === 'block'
      ) {
        el.style.display = '';
      }
      const style = (el.getAttribute('style') || '').trim();
      if (!style) {
        while (el.firstChild) {
          el.parentNode.insertBefore(el.firstChild, el);
        }
        el.remove();
      }
    }
  }
};

const getAncestorElement = (node, rootEl) => {
  let curr = node;
  while (curr && curr !== rootEl) {
    if (curr.nodeType === Node.ELEMENT_NODE) return curr;
    curr = curr.parentNode;
  }
  return rootEl;
};

const inspectSelectionStyle = (el, range, defaultBold = false) => {
  let targetNode = el;
  if (range && el?.contains(range.commonAncestorContainer)) {
    if (
      range.startContainer.nodeType === Node.ELEMENT_NODE &&
      range.endContainer === range.startContainer &&
      range.endOffset === range.startOffset + 1
    ) {
      targetNode = range.startContainer.childNodes[range.startOffset] || range.startContainer;
    } else {
      targetNode = range.startContainer;
    }
  }
  const hostEl = getAncestorElement(targetNode, el);
  let computed = null;
  try {
    if (hostEl && hostEl instanceof Element) {
      computed = window.getComputedStyle(hostEl);
    }
  } catch {
    computed = null;
  }

  let fontFamily = '';
  let fontSize = '';
  let color = '';
  let lineHeight = '';
  let topSpacing = '';
  let paragraphSpacing = '';
  let isBold = defaultBold;
  let isHighlight = false;

  let curr = hostEl;
  while (curr && curr !== el?.parentNode) {
    if (curr.nodeType === Node.ELEMENT_NODE) {
      if (!fontFamily && curr.style?.fontFamily) {
        const first = curr.style.fontFamily.split(',')[0].replace(/['"]/g, '').trim();
        if (first) fontFamily = `'${first}'`;
      }
      if (!fontSize && curr.style?.fontSize) {
        const parsed = parseInt(curr.style.fontSize, 10);
        if (!Number.isNaN(parsed)) fontSize = String(parsed);
      }
      if (!color && curr.style?.color) {
        color = rgbToHex(curr.style.color);
      }
      if (!lineHeight && curr.style?.lineHeight) {
        const parsedLh = parseFloat(curr.style.lineHeight);
        if (Number.isFinite(parsedLh) && parsedLh > 0) {
          lineHeight = String(Number(parsedLh.toFixed(2)));
        }
      }
      if (!topSpacing && curr.style?.paddingTop) {
        const parsedPt = parseInt(curr.style.paddingTop, 10);
        if (!Number.isNaN(parsedPt) && parsedPt > 0) {
          topSpacing = String(parsedPt);
        }
      }
      if (!paragraphSpacing && curr.style?.marginBottom) {
        const parsedMb = parseInt(curr.style.marginBottom, 10);
        if (!Number.isNaN(parsedMb) && parsedMb > 0) {
          paragraphSpacing = String(parsedMb);
        }
      }
      if (curr.tagName === 'MARK') {
        isHighlight = true;
      }
      if (curr.style?.fontWeight) {
        const fw = curr.style.fontWeight;
        isBold = fw === 'bold' || Number(fw) >= 600;
      } else if (curr.tagName === 'STRONG' || curr.tagName === 'B') {
        isBold = true;
      }
    }
    if (curr === el) break;
    curr = curr.parentNode;
  }

  if (!color && computed?.color) {
    color = rgbToHex(computed.color) || '#0F172A';
  }

  let effectiveFontSize = Number(fontSize);
  if (!effectiveFontSize && computed?.fontSize) {
    const parsedComputed = Math.round(parseFloat(computed.fontSize));
    if (!Number.isNaN(parsedComputed) && parsedComputed > 0) {
      effectiveFontSize = parsedComputed;
    }
  }

  const selectedText = range && !range.collapsed ? range.toString().trim() : '';

  return {
    fontFamily,
    fontSize,
    effectiveFontSize: effectiveFontSize || 14,
    color: color || '#0F172A',
    lineHeight,
    topSpacing,
    paragraphSpacing,
    isBold,
    isHighlight,
    hasSelection: Boolean(selectedText),
    selectedTextPreview: selectedText.length > 22 ? `${selectedText.slice(0, 22)}...` : selectedText,
  };
};

export const useRichTextContext = () => useContext(RichTextContext);

export function RichTextProvider({ children }) {
  const activeRef = useRef(null);
  const [toolbarState, setToolbarState] = useState({
    activeId: null,
    activeLabel: '',
    hasSelection: false,
    selectedTextPreview: '',
    fontFamily: '',
    fontSize: '',
    effectiveFontSize: 14,
    color: '#0F172A',
    lineHeight: '',
    topSpacing: '',
    paragraphSpacing: '',
    isBold: false,
    isHighlight: false,
  });

  const refreshToolbarFromActive = useCallback(() => {
    const active = activeRef.current;
    if (!active || !active.el) return;
    const stats = inspectSelectionStyle(active.el, active.savedRange, active.defaultBold);
    setToolbarState({
      activeId: active.id,
      activeLabel: active.label || 'Selected Field',
      ...stats,
    });
  }, []);

  const registerFocus = useCallback(
    (entry) => {
      activeRef.current = {
        ...entry,
        savedRange: entry.savedRange || null,
      };
      refreshToolbarFromActive();
    },
    [refreshToolbarFromActive]
  );

  const captureSelection = useCallback(
    (id) => {
      const active = activeRef.current;
      if (!active || active.id !== id || !active.el) return;
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        if (active.el.contains(range.commonAncestorContainer)) {
          active.savedRange = range.cloneRange();
        }
      }
      refreshToolbarFromActive();
    },
    [refreshToolbarFromActive]
  );

  const selectAllInActive = useCallback(() => {
    const active = activeRef.current;
    if (!active?.el) return;
    active.el.focus();
    const range = document.createRange();
    range.selectNodeContents(active.el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    active.savedRange = range.cloneRange();
    refreshToolbarFromActive();
  }, [refreshToolbarFromActive]);

  const applyFormat = useCallback(
    (command, value = '', { keepFocusOnEditor = false } = {}) => {
      const active = activeRef.current;
      if (!active?.el || !active.el.isConnected) return false;

      const rootEl = active.el;
      if (!rootEl.textContent) return false;

      let range =
        active.savedRange && rootEl.contains(active.savedRange.commonAncestorContainer)
          ? active.savedRange.cloneRange()
          : null;

      // If no text is highlighted, target the entire active box automatically
      if (!range || range.collapsed) {
        range = document.createRange();
        range.selectNodeContents(rootEl);
      }

      if (command === 'lineHeight' || command === 'topSpacing' || command === 'paragraphSpacing') {
        const cssProp =
          command === 'lineHeight'
            ? 'lineHeight'
            : command === 'topSpacing'
              ? 'paddingTop'
              : 'marginBottom';
        const nextVal =
          command === 'topSpacing' || command === 'paragraphSpacing'
            ? value
              ? `${value}px`
              : ''
            : value || '';
        cleanDescendantStyleProp(rootEl, cssProp);

        const nonEmptyChildren = Array.from(rootEl.childNodes).filter(
          (n) => !(n.nodeType === Node.TEXT_NODE && n.textContent === '')
        );
        let wrapperEl;
        if (
          nonEmptyChildren.length === 1 &&
          nonEmptyChildren[0].nodeType === Node.ELEMENT_NODE &&
          nonEmptyChildren[0].tagName === 'SPAN'
        ) {
          wrapperEl = nonEmptyChildren[0];
        } else {
          wrapperEl = document.createElement('span');
          while (rootEl.firstChild) {
            wrapperEl.appendChild(rootEl.firstChild);
          }
          rootEl.appendChild(wrapperEl);
        }

        wrapperEl.style[cssProp] = nextVal;
        if (
          !active.preserveInline &&
          (wrapperEl.style.lineHeight || wrapperEl.style.paddingTop || wrapperEl.style.marginBottom)
        ) {
          wrapperEl.style.display = 'block';
        } else {
          wrapperEl.style.display = '';
        }

        collapseEmptySpans(rootEl);
        const nextRange = document.createRange();
        nextRange.selectNodeContents(wrapperEl.isConnected ? wrapperEl : rootEl);
        active.savedRange = nextRange;
      } else if (command === 'clear') {
        const fragment = range.extractContents();
        unwrapTags(fragment, ['SPAN', 'STRONG', 'B', 'EM', 'I', 'MARK', 'U', 'FONT']);
        const marker = document.createElement('span');
        marker.appendChild(fragment);
        range.insertNode(marker);
        const nextRange = document.createRange();
        nextRange.selectNodeContents(marker);
        while (marker.firstChild) {
          marker.parentNode.insertBefore(marker.firstChild, marker);
        }
        marker.remove();
        active.savedRange = nextRange;
      } else if (command === 'highlight') {
        const currentStats = inspectSelectionStyle(rootEl, range, active.defaultBold);
        const fragment = range.extractContents();
        if (currentStats.isHighlight) {
          unwrapTags(fragment, ['MARK']);
          const holder = document.createElement('span');
          holder.appendChild(fragment);
          range.insertNode(holder);
          active.savedRange = document.createRange();
          active.savedRange.selectNodeContents(holder);
          collapseEmptySpans(rootEl);
        } else {
          unwrapTags(fragment, ['MARK']);
          const mark = document.createElement('mark');
          mark.setAttribute(
            'style',
            'background-color:#fef08a;color:#0f172a;font-weight:700;padding:0 3px;border-radius:2px;'
          );
          mark.appendChild(fragment);
          range.insertNode(mark);
          active.savedRange = document.createRange();
          active.savedRange.selectNode(mark);
        }
      } else {
        const currentStats = inspectSelectionStyle(rootEl, range, active.defaultBold);
        const fragment = range.extractContents();

        let cssProp = '';
        let nextVal = value;
        if (command === 'fontFamily') cssProp = 'fontFamily';
        if (command === 'fontSize') {
          cssProp = 'fontSize';
          nextVal = value ? `${value}px` : '';
        }
        if (command === 'color') cssProp = 'color';
        if (command === 'bold') {
          cssProp = 'fontWeight';
          if (currentStats.isBold) {
            nextVal = active.defaultBold ? '400' : '';
          } else {
            nextVal = '700';
          }
        }

        if (cssProp) {
          cleanDescendantStyleProp(fragment, cssProp);
        }

        // Reuse single wrapper span if the extracted fragment is already a clean single span
        const nonEmptyChildren = Array.from(fragment.childNodes).filter(
          (n) => !(n.nodeType === Node.TEXT_NODE && n.textContent === '')
        );

        let targetEl;
        if (
          nonEmptyChildren.length === 1 &&
          nonEmptyChildren[0].nodeType === Node.ELEMENT_NODE &&
          (nonEmptyChildren[0].tagName === 'SPAN' || nonEmptyChildren[0].tagName === 'MARK')
        ) {
          targetEl = nonEmptyChildren[0];
        } else {
          targetEl = document.createElement('span');
          targetEl.appendChild(fragment);
        }

        if (cssProp) {
          targetEl.style[cssProp] = nextVal || '';
        }

        range.insertNode(targetEl);
        collapseEmptySpans(rootEl);

        const nextRange = document.createRange();
        if (targetEl.isConnected) {
          nextRange.selectNode(targetEl);
        } else {
          nextRange.selectNodeContents(rootEl);
        }
        active.savedRange = nextRange;
      }

      if (keepFocusOnEditor && active.savedRange) {
        try {
          rootEl.focus();
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(active.savedRange);
        } catch {
          // Safe fallback
        }
      }

      active.syncOut?.();
      refreshToolbarFromActive();
      return true;
    },
    [refreshToolbarFromActive]
  );

  return (
    <RichTextContext.Provider
      value={{
        toolbarState,
        registerFocus,
        captureSelection,
        selectAllInActive,
        applyFormat,
      }}
    >
      {children}
    </RichTextContext.Provider>
  );
}

export function RichTextToolbar({ compact = false, placeholderText, className = '' }) {
  const ctx = useContext(RichTextContext);
  const [showColors, setShowColors] = useState(false);

  if (!ctx) return null;
  const { toolbarState, applyFormat, selectAllInActive } = ctx;
  const hasTarget = Boolean(toolbarState.activeId);
  const currentPx = Number(toolbarState.fontSize || toolbarState.effectiveFontSize || 14);
  const customPxOption =
    toolbarState.fontSize && !FONT_SIZE_OPTIONS.includes(Number(toolbarState.fontSize))
      ? toolbarState.fontSize
      : null;

  const stepFontSize = (delta) => {
    const next = Math.max(8, Math.min(96, currentPx + delta));
    applyFormat('fontSize', String(next), { keepFocusOnEditor: true });
  };

  return (
    <div
      className={`bg-[#F8FAFF] border border-blue-100 rounded-xl ${compact ? 'p-2' : 'px-3.5 py-2.5'} space-y-2 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <Type className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          {hasTarget ? (
            <span className="truncate font-semibold text-slate-800">
              {toolbarState.activeLabel}
              <span className="ml-1.5 font-normal text-blue-700">
                {toolbarState.hasSelection
                  ? `("${toolbarState.selectedTextPreview}")`
                  : '(All text in block — drag to select 1 word)'}
              </span>
            </span>
          ) : (
            <span className="text-slate-500">
              {placeholderText || 'Click any heading, paragraph, or word on the page to edit Font, Size, Color & Bold'}
            </span>
          )}
        </div>

        {hasTarget && (
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              selectAllInActive();
            }}
            className="px-2 py-0.5 rounded-md bg-white border border-blue-200 text-[10px] font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer shrink-0"
          >
            Select All
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {/* Font Family */}
        <select
          disabled={!hasTarget}
          value={toolbarState.fontFamily}
          onChange={(e) => applyFormat('fontFamily', e.target.value)}
          title="Font Family"
          className="px-2 py-1 rounded-lg border border-blue-200 bg-white text-[11px] font-medium text-slate-800 max-w-[148px] disabled:opacity-50 cursor-pointer"
        >
          {FONT_OPTIONS.map((font) => (
            <option
              key={font.label}
              value={font.value}
              style={font.value ? { fontFamily: font.value } : undefined}
            >
              {font.label}
            </option>
          ))}
        </select>

        {/* Font Size Stepper + Exact px Dropdown */}
        <div className="inline-flex items-center rounded-lg border border-blue-200 bg-white overflow-hidden disabled:opacity-50">
          <button
            type="button"
            disabled={!hasTarget}
            onMouseDown={(e) => {
              e.preventDefault();
              stepFontSize(-2);
            }}
            title="Decrease Font Size (-2px)"
            className="px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-blue-50 border-r border-blue-100 cursor-pointer disabled:opacity-45"
          >
            A-
          </button>
          <select
            disabled={!hasTarget}
            value={toolbarState.fontSize}
            onChange={(e) => applyFormat('fontSize', e.target.value)}
            title="Font Size (px)"
            className="px-2 py-1 bg-white text-[11px] font-medium text-slate-800 min-w-[78px] disabled:opacity-50 cursor-pointer outline-none"
          >
            <option value="">
              {hasTarget ? `Auto (${toolbarState.effectiveFontSize}px)` : 'Size'}
            </option>
            {customPxOption && (
              <option value={customPxOption}>{customPxOption}px</option>
            )}
            {FONT_SIZE_OPTIONS.map((px) => (
              <option key={px} value={String(px)}>
                {px}px
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!hasTarget}
            onMouseDown={(e) => {
              e.preventDefault();
              stepFontSize(2);
            }}
            title="Increase Font Size (+2px)"
            className="px-2 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-50 border-l border-blue-100 cursor-pointer disabled:opacity-45"
          >
            A+
          </button>
        </div>

        {/* Line Spacing Dropdown */}
        <div className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-1.5 py-0.5">
          <ArrowUpDown className="w-3 h-3 text-blue-600 shrink-0" />
          <select
            disabled={!hasTarget}
            value={toolbarState.lineHeight}
            onChange={(e) => applyFormat('lineHeight', e.target.value, { keepFocusOnEditor: true })}
            title="Line Spacing"
            className="bg-white text-[11px] font-medium text-slate-800 py-0.5 disabled:opacity-50 cursor-pointer outline-none"
          >
            {LINE_SPACING_OPTIONS.map((opt) => (
              <option key={opt.label} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Top Spacing Dropdown */}
        <div className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-1.5 py-0.5">
          <ArrowUpToLine className="w-3 h-3 text-blue-600 shrink-0" />
          <select
            disabled={!hasTarget}
            value={toolbarState.topSpacing}
            onChange={(e) =>
              applyFormat('topSpacing', e.target.value, { keepFocusOnEditor: true })
            }
            title="Top Spacing (Top Gap)"
            className="bg-white text-[11px] font-medium text-slate-800 py-0.5 disabled:opacity-50 cursor-pointer outline-none"
          >
            {PARAGRAPH_SPACING_OPTIONS.map((opt) => (
              <option key={`top-${opt.value}`} value={opt.value}>
                {opt.value ? `Top: ${opt.value}px` : 'Top: 0px'}
              </option>
            ))}
          </select>
        </div>

        {/* Paragraph / Bottom Spacing Dropdown */}
        <div className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-1.5 py-0.5">
          <ArrowDownToLine className="w-3 h-3 text-blue-600 shrink-0" />
          <select
            disabled={!hasTarget}
            value={toolbarState.paragraphSpacing}
            onChange={(e) =>
              applyFormat('paragraphSpacing', e.target.value, { keepFocusOnEditor: true })
            }
            title="Paragraph Spacing (Bottom Gap)"
            className="bg-white text-[11px] font-medium text-slate-800 py-0.5 disabled:opacity-50 cursor-pointer outline-none"
          >
            {PARAGRAPH_SPACING_OPTIONS.map((opt) => (
              <option key={`btm-${opt.value}`} value={opt.value}>
                {opt.value ? `Bottom: ${opt.value}px` : 'Bottom: 0px'}
              </option>
            ))}
          </select>
        </div>

        {/* Bold Toggle */}
        <button
          type="button"
          disabled={!hasTarget}
          onMouseDown={(e) => {
            e.preventDefault();
            applyFormat('bold', '', { keepFocusOnEditor: true });
          }}
          title="Bold"
          className={`p-1.5 rounded-lg border text-xs transition-colors cursor-pointer disabled:opacity-45 ${
            toolbarState.isBold
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-slate-700 border-blue-200 hover:bg-blue-50'
          }`}
        >
          <Bold className="w-3.5 h-3.5" />
        </button>

        {/* Highlight Toggle */}
        <button
          type="button"
          disabled={!hasTarget}
          onMouseDown={(e) => {
            e.preventDefault();
            applyFormat('highlight', '', { keepFocusOnEditor: true });
          }}
          title="Yellow Highlight"
          className={`p-1.5 rounded-lg border text-xs transition-colors cursor-pointer disabled:opacity-45 ${
            toolbarState.isHighlight
              ? 'bg-amber-200 text-slate-900 border-amber-400'
              : 'bg-white text-slate-700 border-blue-200 hover:bg-amber-50'
          }`}
        >
          <Highlighter className="w-3.5 h-3.5" />
        </button>

        {/* Text Color Picker + Quick Swatches */}
        <div className="relative flex items-center gap-1 bg-white border border-blue-200 rounded-lg px-1.5 py-0.5">
          <input
            type="color"
            disabled={!hasTarget}
            value={toolbarState.color || '#0F172A'}
            onInput={(e) => applyFormat('color', e.target.value)}
            onChange={(e) => applyFormat('color', e.target.value)}
            title="Custom Text Color"
            className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0 disabled:opacity-45"
          />
          <button
            type="button"
            disabled={!hasTarget}
            onMouseDown={(e) => {
              e.preventDefault();
              setShowColors((prev) => !prev);
            }}
            className="text-[10px] font-semibold text-slate-600 hover:text-blue-700 px-1 cursor-pointer disabled:opacity-45"
            title="Quick Color Presets"
          >
            Color
          </button>

          {showColors && hasTarget && (
            <div className="absolute top-full right-0 mt-1.5 z-30 bg-white border border-blue-100 rounded-xl shadow-lg p-2 flex items-center gap-1.5">
              {QUICK_TEXT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    applyFormat('color', hex, { keepFocusOnEditor: true });
                    setShowColors(false);
                  }}
                  className="w-5 h-5 rounded-full border border-slate-300 cursor-pointer hover:scale-110 transition-transform"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyFormat('color', '', { keepFocusOnEditor: true });
                  setShowColors(false);
                }}
                className="px-1.5 py-0.5 rounded border border-slate-200 text-[10px] font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                title="Reset to Default Color"
              >
                Auto
              </button>
            </div>
          )}
        </div>

        {/* Clear Formatting */}
        <button
          type="button"
          disabled={!hasTarget}
          onMouseDown={(e) => {
            e.preventDefault();
            applyFormat('clear', '', { keepFocusOnEditor: true });
          }}
          title="Clear Formatting"
          className="p-1.5 rounded-lg border border-blue-200 bg-white text-slate-600 hover:bg-red-50 hover:text-red-600 cursor-pointer disabled:opacity-45"
        >
          <Eraser className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

let nextEditorUid = 1;

export function RichTextField({
  value = '',
  onChange,
  label = 'Text Field',
  placeholder = '',
  multiline = false,
  minHeightClass = '',
  defaultBold = false,
  surface = 'white',
  inlineCanvas = false,
  asBlock = false,
  preserveInline = false,
  className = '',
  onEnterKey,
  onBackspaceAtStart,
  onPasteLines,
  onFocusField,
  onBlurField,
  editorRef = null,
}) {
  const ctx = useContext(RichTextContext);
  const elRef = useRef(null);
  const idRef = useRef(`rte-${nextEditorUid++}`);
  const lastEmittedRef = useRef(null);
  const [focused, setFocused] = useState(false);
  const [isEmpty, setIsEmpty] = useState(!stripRichText(value));

  const syncOut = useCallback(() => {
    const el = elRef.current;
    if (!el) return;
    const clean = extractCleanStorageValue(el, { multiline });
    lastEmittedRef.current = clean;
    setIsEmpty(!stripRichText(clean));
    onChange?.(clean);
  }, [multiline, onChange]);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const normalizedProp = value ?? '';
    if (lastEmittedRef.current === normalizedProp) return;
    lastEmittedRef.current = normalizedProp;
    el.innerHTML = toEditorHtml(normalizedProp, { multiline });
    setIsEmpty(!stripRichText(normalizedProp));
  }, [value, multiline]);

  const handleFocus = () => {
    setFocused(true);
    ctx?.registerFocus({
      id: idRef.current,
      el: elRef.current,
      label,
      defaultBold,
      multiline,
      preserveInline,
      syncOut,
    });
    onFocusField?.();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !multiline) {
      e.preventDefault();
      onEnterKey?.();
      return;
    }

    if (e.key === 'Backspace' && onBackspaceAtStart) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        if (range.collapsed && range.startOffset === 0 && !elRef.current?.textContent) {
          e.preventDefault();
          onBackspaceAtStart();
        }
      }
    }
  };

  const setCombinedRef = useCallback(
    (node) => {
      elRef.current = node;
      if (typeof editorRef === 'function') editorRef(node);
      else if (editorRef && typeof editorRef === 'object') editorRef.current = node;
    },
    [editorRef]
  );

  const handlePaste = (e) => {
    e.preventDefault();
    const plain = e.clipboardData?.getData('text/plain') || '';
    if (onPasteLines && /\r?\n/.test(plain)) {
      const lines = plain
        .split(/\r?\n/)
        .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
        .filter(Boolean);
      if (lines.length > 1) {
        onPasteLines(lines);
        return;
      }
    }
    const textToInsert = multiline ? plain : plain.replace(/\r?\n/g, ' ');
    document.execCommand('insertText', false, textToInsert);
    syncOut();
  };

  if (inlineCanvas) {
    return (
      <span
        ref={setCombinedRef}
        data-inline-editable="true"
        contentEditable
        suppressContentEditableWarning
        onFocus={handleFocus}
        onBlur={() => {
          setFocused(false);
          onBlurField?.();
        }}
        onInput={() => {
          syncOut();
          ctx?.captureSelection(idRef.current);
        }}
        onMouseUp={() => ctx?.captureSelection(idRef.current)}
        onKeyUp={() => ctx?.captureSelection(idRef.current)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        className={`${
          asBlock ? 'block w-full' : isEmpty ? 'inline-block min-w-[16px]' : 'inline'
        } outline-none rounded-xs transition-colors cursor-text ${
          focused
            ? 'ring-2 ring-blue-400/80 bg-blue-400/10'
            : 'hover:outline hover:outline-1 hover:outline-dashed hover:outline-blue-400/75'
        } ${multiline ? 'whitespace-pre-wrap' : ''} ${className}`}
      />
    );
  }

  const surfaceStyles =
    surface === 'blue'
      ? 'bg-[#0B5CC2] text-white border-blue-400 focus:border-white'
      : 'bg-white text-slate-800 border-slate-200 focus:border-blue-500';

  const heightClasses = multiline ? minHeightClass || 'min-h-[68px]' : 'min-h-[34px]';

  return (
    <div className="relative">
      {isEmpty && placeholder && (
        <span
          className={`pointer-events-none select-none absolute left-3 top-2 text-xs truncate max-w-[calc(100%-24px)] ${
            surface === 'blue' ? 'text-blue-100/70' : 'text-slate-400'
          }`}
        >
          {placeholder}
        </span>
      )}
      <div
        ref={setCombinedRef}
        contentEditable
        suppressContentEditableWarning
        onFocus={handleFocus}
        onBlur={() => {
          setFocused(false);
          onBlurField?.();
        }}
        onInput={() => {
          syncOut();
          ctx?.captureSelection(idRef.current);
        }}
        onMouseUp={() => ctx?.captureSelection(idRef.current)}
        onKeyUp={() => ctx?.captureSelection(idRef.current)}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        className={`w-full px-3 py-1.5 rounded-xl border text-xs leading-relaxed outline-none transition-all whitespace-pre-wrap break-words ${surfaceStyles} ${heightClasses} ${
          focused ? 'ring-2 ring-blue-500/20' : ''
        } ${defaultBold ? 'font-semibold' : ''} ${className}`}
      />
    </div>
  );
}

export function RichBulletListField({
  items = [],
  onChange,
  labelPrefix = 'Bullet',
  placeholder = 'Type item and press Enter...',
  addButtonLabel = 'Add Item',
}) {
  const rows = Array.isArray(items) && items.length > 0 ? items : [''];
  const rowRefs = useRef([]);
  const focusTargetRef = useRef(null);

  useEffect(() => {
    if (focusTargetRef.current !== null) {
      const target = rowRefs.current[focusTargetRef.current];
      focusTargetRef.current = null;
      target?.focus();
    }
  }, [rows.length]);

  const updateRow = (idx, nextHtml) => {
    const next = [...rows];
    next[idx] = nextHtml;
    onChange(next);
  };

  const addRowAfter = (idx) => {
    const next = [...rows];
    next.splice(idx + 1, 0, '');
    focusTargetRef.current = idx + 1;
    onChange(next);
  };

  const insertLinesAt = (idx, pastedLines) => {
    const next = [...rows];
    if (!stripRichText(next[idx])) {
      next.splice(idx, 1, ...pastedLines);
      focusTargetRef.current = idx + pastedLines.length - 1;
    } else {
      next.splice(idx + 1, 0, ...pastedLines);
      focusTargetRef.current = idx + pastedLines.length;
    }
    onChange(next);
  };

  const removeRow = (idx) => {
    if (rows.length <= 1) {
      onChange([]);
      return;
    }
    const next = rows.filter((_, i) => i !== idx);
    focusTargetRef.current = Math.max(0, idx - 1);
    onChange(next);
  };

  return (
    <div className="space-y-1.5">
      {rows.map((item, idx) => (
        <div key={idx} className="flex items-start gap-1.5 group">
          <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
          <div className="flex-1 min-w-0">
            <RichTextField
              editorRef={(node) => {
                rowRefs.current[idx] = node;
              }}
              value={item}
              onChange={(val) => updateRow(idx, val)}
              label={`${labelPrefix} ${idx + 1}`}
              placeholder={placeholder}
              multiline={false}
              onEnterKey={() => addRowAfter(idx)}
              onBackspaceAtStart={() => removeRow(idx)}
              onPasteLines={(lines) => insertLinesAt(idx, lines)}
              className="rounded-lg py-1"
            />
          </div>
          <button
            type="button"
            onClick={() => removeRow(idx)}
            className="mt-1 p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
            title="Remove bullet"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => {
          const next = [...(Array.isArray(items) ? items : []), ''];
          focusTargetRef.current = next.length - 1;
          onChange(next);
        }}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold cursor-pointer"
      >
        <Plus className="w-3 h-3" /> {addButtonLabel}
      </button>
    </div>
  );
}

export function RichCommaField({
  items = [],
  value,
  onChange,
  label = 'Comma-separated Tags',
  placeholder = '',
  className = '',
}) {
  const isArrayMode = value === undefined;
  const externalText = isArrayMode ? (items || []).join(', ') : String(value || '');
  const [draft, setDraft] = useState(externalText);
  const lastJoinedRef = useRef(externalText);

  useEffect(() => {
    const incomingJoined = isArrayMode
      ? splitRichCommaList((items || []).join(', ')).join(', ')
      : String(value || '');
    if (incomingJoined !== lastJoinedRef.current) {
      lastJoinedRef.current = externalText;
      setDraft(externalText);
    }
  }, [externalText, isArrayMode, items, value]);

  const handleDraftChange = (nextHtml) => {
    setDraft(nextHtml);
    if (isArrayMode) {
      const parsed = splitRichCommaList(nextHtml);
      lastJoinedRef.current = parsed.join(', ');
      onChange?.(parsed);
    } else {
      lastJoinedRef.current = nextHtml;
      onChange?.(nextHtml);
    }
  };

  return (
    <RichTextField
      value={draft}
      onChange={handleDraftChange}
      label={label}
      placeholder={placeholder}
      multiline={false}
      className={className}
    />
  );
}

export function RichTagListField({
  items = [],
  onChange,
  draft = '',
  onDraftChange,
  label = 'Tags',
  placeholder = 'Type item & press Enter, or paste comma-separated list...',
  validateItem = null,
}) {
  const tags = Array.isArray(items) ? items : [];
  const draftElRef = useRef(null);

  const commitDraft = () => {
    const raw = draftElRef.current
      ? extractCleanStorageValue(draftElRef.current, { multiline: false })
      : draft;
    const parsed = splitRichCommaList(raw);
    if (parsed.length === 0) return;
    if (validateItem) {
      for (const item of parsed) {
        const err = validateItem(item);
        if (err) {
          toast.error(err);
          return;
        }
      }
    }
    onChange([...tags, ...parsed]);
    if (draftElRef.current) {
      draftElRef.current.innerHTML = '';
      draftElRef.current.dispatchEvent(new Event('input', { bubbles: true }));
    }
    onDraftChange?.('');
  };

  const updateTag = (idx, nextVal) => {
    const next = [...tags];
    next[idx] = nextVal;
    onChange(next);
  };

  const removeTag = (idx) => {
    onChange(tags.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-2">
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 p-2 rounded-xl border border-blue-100 bg-[#F8FAFF]">
          {tags.map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-100/80 border border-blue-200 text-xs font-medium text-blue-900"
            >
              <RichTextField
                inlineCanvas
                value={tag}
                onChange={(val) => updateTag(idx, val)}
                label={`${label} #${idx + 1}`}
                multiline={false}
                className="min-w-[14px]"
              />
              <button
                type="button"
                onClick={() => removeTag(idx)}
                className="text-blue-700/70 hover:text-red-600 cursor-pointer shrink-0 ml-0.5"
                title="Remove"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2 items-start">
        <div className="flex-1 min-w-0">
          <RichTextField
            editorRef={draftElRef}
            value={draft}
            onChange={(val) => onDraftChange?.(val)}
            label={label}
            placeholder={placeholder}
            multiline={false}
            onEnterKey={commitDraft}
            className="text-sm py-2"
          />
        </div>
        <button
          type="button"
          onClick={commitDraft}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>
    </div>
  );
}
