import { useEffect, useRef } from 'react';
import {
  PlayCircle,
  Globe,
  Mail,
  Phone,
  MapPin,
  Pencil,
  Github,
  Star,
  Trophy,
  Crown,
  Users,
} from 'lucide-react';
import { resolveAssetUrl } from '../utils/url';
import { extractBlockSpacingStyle, formatRichHtml, stripRichText } from '../utils/richText';
import { paginateSingleProject } from '../utils/projectPagination';
import { RichTextField } from './RichTextEditor';
import companyLogo from '../assests/company-logo.jpg';

const PDF_FONT_STYLE = {
  fontFamily: "'Tahoma', 'Segoe UI', Verdana, Arial, sans-serif",
};

function CoverLogoBadge({ companyName = 'Walking Dreamz Technologies' }) {
  return (
    <div className="mb-5 w-[90px] h-[90px] rounded-full bg-white p-[3px] shadow-[0_8px_22px_rgba(0,0,0,0.2)] ring-4 ring-white/25 overflow-hidden flex items-center justify-center shrink-0">
      <img
        src={companyLogo}
        alt={stripRichText(companyName) || 'Company Logo'}
        className="w-full h-full object-cover rounded-full block scale-[1.03]"
      />
    </div>
  );
}

const getProjectImageUrls = (project) => {
  if (!project) return [];
  if (Array.isArray(project.images) && project.images.length > 0) {
    return project.images.map((item) => (typeof item === 'string' ? item : item.url)).filter(Boolean);
  }
  if (project.imageUrl) return [project.imageUrl];
  return [];
};

const darkenHex = (hex = '#0066CC', amount = 0.28) => {
  const clean = String(hex).replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#1845A6';
  const r = Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * (1 - amount)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
};

function RichText({ text = '', multiline = true }) {
  const html = formatRichHtml(text, { multiline });
  return <span className={multiline ? 'whitespace-pre-line' : ''} dangerouslySetInnerHTML={{ __html: html }} />;
}

function InlineText({
  value = '',
  onChange,
  editMode = false,
  multiline = true,
  asBlock = false,
  preserveInline = false,
  label = 'Text',
  defaultBold = false,
  onFocusSection,
  className = '',
}) {
  if (!editMode || !onChange) {
    return <RichText text={value} multiline={multiline} />;
  }

  return (
    <RichTextField
      inlineCanvas
      asBlock={asBlock}
      preserveInline={preserveInline}
      value={value ?? ''}
      onChange={onChange}
      label={label}
      multiline={multiline}
      defaultBold={defaultBold}
      onFocusField={onFocusSection}
      className={className}
    />
  );
}

const hasText = (val = '') => stripRichText(val).length > 0;

function ProjectImageFrame({
  project,
  imgUrls,
  editMode,
  onUpdateProjectField,
  onSelectSection,
  defaultHeight = 165,
}) {
  const frameRef = useRef(null);
  const rawHeight = Number(project?.imageHeight);
  const boxHeight = Number.isFinite(rawHeight) && rawHeight > 0
    ? Math.max(90, Math.min(250, Math.round(rawHeight)))
    : defaultHeight;
  const fitMode = project?.imageFit === 'cover' ? 'cover' : 'contain';
  const projId = String(project?.projectId || project?._id || '');
  const titlePlain = stripRichText(project?.title || 'Project');

  const setHeight = (nextPx) => {
    if (!onUpdateProjectField || !projId) return;
    const clamped = Math.max(90, Math.min(250, Math.round(nextPx)));
    onUpdateProjectField(projId, 'imageHeight', clamped);
  };

  const setFit = (nextFit) => {
    if (!onUpdateProjectField || !projId) return;
    onUpdateProjectField(projId, 'imageFit', nextFit);
  };

  const handleStartDrag = (e) => {
    if (!editMode || !onUpdateProjectField || !projId) return;
    e.preventDefault();
    e.stopPropagation();

    const startY = e.clientY;
    const startHeight = boxHeight;
    const rectHeight = frameRef.current?.getBoundingClientRect().height || startHeight;
    const scaleFactor = rectHeight > 0 ? rectHeight / startHeight : 1;

    const onMove = (moveEvent) => {
      const deltaPx = (moveEvent.clientY - startY) / scaleFactor;
      setHeight(startHeight + deltaPx);
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <div className="relative group/img">
      {editMode && onUpdateProjectField && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            onSelectSection?.('projects');
          }}
          className="no-print opacity-0 group-hover/img:opacity-100 focus-within:opacity-100 transition-opacity absolute top-2 left-2 z-20 inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-900/85 backdrop-blur-xs text-white text-[10px] font-semibold shadow-md"
        >
          <button
            type="button"
            onClick={() => setFit('contain')}
            className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
              fitMode === 'contain' ? 'bg-blue-500 text-white' : 'hover:bg-white/15 text-slate-200'
            }`}
            title="Show full image without cutting edges"
          >
            Full
          </button>
          <button
            type="button"
            onClick={() => setFit('cover')}
            className={`px-1.5 py-0.5 rounded cursor-pointer transition-colors ${
              fitMode === 'cover' ? 'bg-blue-500 text-white' : 'hover:bg-white/15 text-slate-200'
            }`}
            title="Crop & fill box edge-to-edge"
          >
            Fill
          </button>
          <span className="h-3 w-px bg-white/25 mx-0.5" />
          <button
            type="button"
            onClick={() => setHeight(boxHeight - 10)}
            className="w-4 h-4 rounded bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            title="Decrease image height (-10px)"
          >
            -
          </button>
          <span className="min-w-[34px] text-center font-mono text-[10px]">{boxHeight}px</span>
          <button
            type="button"
            onClick={() => setHeight(boxHeight + 10)}
            className="w-4 h-4 rounded bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            title="Increase image height (+10px)"
          >
            +
          </button>
        </div>
      )}

      <div
        ref={frameRef}
        className={`grid gap-2 overflow-hidden rounded-lg border border-slate-200/80 ${
          fitMode === 'contain' ? 'bg-[#F8FAFC] p-1' : 'bg-slate-50'
        } ${
          imgUrls.length >= 3
            ? 'grid-cols-3'
            : imgUrls.length === 2
              ? 'grid-cols-2'
              : 'grid-cols-1'
        }`}
        style={{ height: `${boxHeight}px`, gridTemplateRows: 'minmax(0, 1fr)' }}
      >
        {imgUrls.slice(0, 3).map((src, imgIdx) => (
          <img
            key={imgIdx}
            src={resolveAssetUrl(src)}
            alt={`${titlePlain} preview ${imgIdx + 1}`}
            className={`w-full h-full min-h-0 min-w-0 ${
              fitMode === 'contain' ? 'object-contain rounded-xs' : 'object-cover'
            }`}
          />
        ))}
      </div>

      {editMode && onUpdateProjectField && (
        <div
          onMouseDown={handleStartDrag}
          onClick={(e) => e.stopPropagation()}
          title="Drag up/down to resize image height"
          className="no-print opacity-0 group-hover/img:opacity-100 transition-opacity absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-20 px-4 py-0.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[9px] font-bold shadow cursor-ns-resize select-none"
        >
          Resize ↕
        </div>
      )}
    </div>
  );
}

function StarRow({ rating = '5' }) {
  const numeric = Number(rating) || 5;
  const starCount = Math.min(5, Math.max(1, Math.round(numeric)));
  return (
    <div className="flex items-center gap-0.5 text-amber-400 mb-1.5">
      {Array.from({ length: starCount }).map((_, idx) => (
        <Star key={idx} className="w-4 h-4 fill-amber-400 text-amber-500" />
      ))}
    </div>
  );
}

function PageFooter({
  companyName,
  footerLabel,
  pageNumber,
  sz,
  editMode = false,
  onUpdateFooterLabel,
  onFocusSection,
  className = 'mt-auto pt-3',
}) {
  return (
    <div
      className={`${className} border-t border-slate-300 flex items-center justify-between text-slate-500 shrink-0`}
      style={sz(11)}
    >
      <span>
        {stripRichText(companyName)} |{' '}
        <InlineText
          value={footerLabel || 'Web Development Portfolio'}
          onChange={onUpdateFooterLabel}
          editMode={editMode}
          multiline
          label="Footer Label"
          onFocusSection={onFocusSection}
        />
      </span>
      <span>Page {pageNumber}</span>
    </div>
  );
}

function SectionHeading({
  title,
  accent,
  sz,
  underlined = true,
  editMode = false,
  onChange,
  label = 'Section Heading',
  onFocusSection,
}) {
  return (
    <div
      className={underlined ? 'pb-2.5 mb-5 border-b-[3px]' : 'mb-3'}
      style={underlined ? { borderColor: accent } : undefined}
    >
      <h2 className="font-extrabold tracking-tight leading-tight" style={{ color: accent, ...sz(30) }}>
        <InlineText
          value={title}
          onChange={onChange}
          editMode={editMode}
          multiline
          label={label}
          defaultBold
          onFocusSection={onFocusSection}
        />
      </h2>
    </div>
  );
}

function EditableRegion({ editMode, label, onEdit, className = '', children }) {
  const regionRef = useRef(null);

  if (!editMode) {
    return <div className={className}>{children}</div>;
  }

  const handlePillClick = (e) => {
    e.stopPropagation();
    onEdit?.();
    const firstEditable = regionRef.current?.querySelector('[data-inline-editable="true"]');
    if (firstEditable) {
      firstEditable.focus();
      const range = document.createRange();
      range.selectNodeContents(firstEditable);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      firstEditable.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    }
  };

  return (
    <div
      ref={regionRef}
      onClick={(e) => {
        e.stopPropagation();
        onEdit?.();
      }}
      title={`Click text directly to edit ${label}, or click the pill to select all`}
      className={`group relative rounded-lg transition-all hover:ring-2 hover:ring-blue-500/45 focus-within:ring-2 focus-within:ring-blue-500/60 ${className}`}
    >
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={handlePillClick}
        className="no-print opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity absolute -top-2.5 right-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-semibold shadow-sm cursor-pointer"
        title={`Select & style ${label}`}
      >
        <Pencil className="w-2.5 h-2.5" />
        Edit {label}
      </button>
      {children}
    </div>
  );
}

const paginateTestimonials = (testimonials = []) => {
  if (!testimonials || testimonials.length === 0) return [[]];
  const pages = [];
  let current = [];
  let usedHeight = 0;

  testimonials.forEach((review, idx) => {
    const plainQuote = stripRichText(review?.quote || '');
    const lines = Math.max(1, Math.ceil(plainQuote.length / 76));
    const hasMeta = stripRichText(review?.meta || '').length > 0;
    const itemH = 68 + lines * 20 + (hasMeta ? 18 : 0);
    const maxBudget = pages.length === 0 ? 875 : 915;
    const gap = current.length > 0 ? 12 : 0;

    if (current.length > 0 && usedHeight + gap + itemH > maxBudget) {
      pages.push(current);
      current = [{ review, globalIdx: idx }];
      usedHeight = itemH;
    } else {
      current.push({ review, globalIdx: idx });
      usedHeight += gap + itemH;
    }
  });

  if (current.length > 0) pages.push(current);
  return pages;
};

/**
 * Corporate A4 PDF Portfolio Template for Walking Dreamz Technologies.
 */
export default function PortfolioTemplate({
  categoryName = 'Web Development',
  selectedProjects = [],
  templateData,
  editMode = false,
  onSelectSection,
  onUpdateField,
  onUpdateListItem,
  onUpdateArrayItem,
  onUpdateProjectField,
  onUpdateProjectArrayItem,
  scrollTarget = null,
  scrollContainerRef = null,
}) {
  const coverRef = useRef(null);
  const summaryRef = useRef(null);
  const techRef = useRef(null);
  const servicesRef = useRef(null);
  const projectsRef = useRef(null);
  const reviewsRef = useRef(null);
  const whyRef = useRef(null);
  const industriesRef = useRef(null);
  const ctaRef = useRef(null);
  const backRef = useRef(null);

  useEffect(() => {
    if (!scrollTarget?.tab) return;
    const refMap = {
      cover: coverRef,
      summary: summaryRef,
      tech: techRef,
      services: servicesRef,
      projects: projectsRef,
      reviews: reviewsRef,
      why: whyRef,
      industries: industriesRef,
      cta: ctaRef,
      back: backRef,
    };
    const targetEl = refMap[scrollTarget.tab]?.current;
    if (!targetEl) return;

    if (scrollContainerRef?.current) {
      const container = scrollContainerRef.current;
      const offsetTop =
        targetEl.getBoundingClientRect().top -
        container.getBoundingClientRect().top +
        container.scrollTop;
      container.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [scrollTarget, scrollContainerRef]);

  if (!templateData) return null;

  const accent = templateData.accentColor || '#0066CC';
  const accentDark = darkenHex(accent, 0.28);
  const blueGradient = `linear-gradient(150deg, ${accent} 0%, ${accentDark} 100%)`;
  const fontScale = Number(templateData.fontScale) || 100;
  const sz = (px) => ({ fontSize: `${((px * fontScale) / 100).toFixed(2)}px` });
  const footerLabel = templateData.portfolioFooterLabel || 'Web Development Portfolio';

  const projectList = selectedProjects.length > 0 ? selectedProjects : [null];
  const testimonials = templateData.testimonials || [];
  const testimonialPages = paginateTestimonials(testimonials);

  let pageNum = 4;
  const companyTitleDisplay = String(
    templateData.coverTitle || templateData.companyName || 'WALKING DREAMZ TECHNOLOGIES'
  );

  return (
    <div className="w-full" style={PDF_FONT_STYLE} data-pdf-ready="true">
      {/* ==================== PAGE 1: COVER HERO ==================== */}
      <section
        ref={coverRef}
        className="a4-page scroll-mt-24 px-14 pt-12 pb-8 text-white"
        style={{ background: blueGradient, justifyContent: 'flex-start' }}
      >
        <div className="flex flex-col items-center text-center">
          <CoverLogoBadge companyName={templateData.companyName} />
          <EditableRegion
            editMode={editMode}
            label="Cover Title & Tagline"
            onEdit={() => onSelectSection?.('cover')}
            className="px-4 py-1"
          >
            <h1
              className="font-extrabold tracking-wide uppercase leading-[1.35] text-white max-w-[600px] mx-auto"
              style={sz(44)}
            >
              <InlineText
                value={companyTitleDisplay}
                onChange={onUpdateField ? (val) => onUpdateField('coverTitle', val) : undefined}
                editMode={editMode}
                multiline
                label="Cover Heading"
                defaultBold
                onFocusSection={() => onSelectSection?.('cover')}
              />
            </h1>
            <p className="text-white/95 mt-5 font-normal" style={sz(20)}>
              <InlineText
                value={templateData.coverSubtitle || templateData.companyTagline}
                onChange={onUpdateField ? (val) => onUpdateField('coverSubtitle', val) : undefined}
                editMode={editMode}
                multiline
                label="Cover Tagline"
                onFocusSection={() => onSelectSection?.('cover')}
              />
            </p>
          </EditableRegion>

          <EditableRegion
            editMode={editMode}
            label="Cover Stats"
            onEdit={() => onSelectSection?.('cover')}
            className="mt-11 grid grid-cols-2 gap-6 w-full max-w-[600px]"
          >
            {(templateData.stats || []).slice(0, 4).map((stat, idx) => (
              <div
                key={idx}
                className="rounded-xl px-6 py-9 bg-white/15 border border-white/15 text-center"
              >
                <div className="font-extrabold leading-none text-white" style={sz(40)}>
                  <InlineText
                    value={stat.value}
                    onChange={onUpdateListItem ? (val) => onUpdateListItem('stats', idx, 'value', val) : undefined}
                    editMode={editMode}
                    multiline
                    label={`Cover Stat ${idx + 1} Value`}
                    defaultBold
                    onFocusSection={() => onSelectSection?.('cover')}
                  />
                </div>
                <div className="font-normal text-white/90 mt-3.5" style={sz(14)}>
                  <InlineText
                    value={stat.label}
                    onChange={onUpdateListItem ? (val) => onUpdateListItem('stats', idx, 'label', val) : undefined}
                    editMode={editMode}
                    multiline
                    label={`Cover Stat ${idx + 1} Label`}
                    onFocusSection={() => onSelectSection?.('cover')}
                  />
                </div>
              </div>
            ))}
          </EditableRegion>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <EditableRegion
            editMode={editMode}
            label="Contact Info"
            onEdit={() => onSelectSection?.('cover')}
            className="text-center text-white/95 space-y-1 px-4 py-1 leading-snug"
          >
            <div className="font-bold text-white" style={sz(18.5)}>
              <InlineText
                value={templateData.companyName}
                onChange={onUpdateField ? (val) => onUpdateField('companyName', val) : undefined}
                editMode={editMode}
                multiline
                label="Company Name"
                defaultBold
                onFocusSection={() => onSelectSection?.('cover')}
              />
            </div>
            <div style={sz(16.5)}>
              <InlineText
                value={templateData.companyLocation}
                onChange={onUpdateField ? (val) => onUpdateField('companyLocation', val) : undefined}
                editMode={editMode}
                multiline
                label="Office Location"
                onFocusSection={() => onSelectSection?.('cover')}
              />
            </div>
            <div className="flex items-center justify-center gap-2.5 flex-wrap" style={sz(16.5)}>
              {(editMode || hasText(templateData.companyPhone)) && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-4 h-4" />{' '}
                  <InlineText
                    value={templateData.companyPhone}
                    onChange={onUpdateField ? (val) => onUpdateField('companyPhone', val) : undefined}
                    editMode={editMode}
                    multiline
                    label="Phone"
                    onFocusSection={() => onSelectSection?.('cover')}
                  />
                </span>
              )}
              {(editMode || (hasText(templateData.companyPhone) && hasText(templateData.companyEmail))) && (
                <span>|</span>
              )}
              {(editMode || hasText(templateData.companyEmail)) && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-4 h-4" />{' '}
                  <InlineText
                    value={templateData.companyEmail}
                    onChange={onUpdateField ? (val) => onUpdateField('companyEmail', val) : undefined}
                    editMode={editMode}
                    multiline
                    label="Email"
                    onFocusSection={() => onSelectSection?.('cover')}
                  />
                </span>
              )}
            </div>
            {(editMode || hasText(templateData.companyWebsite)) && (
              <div className="inline-flex items-center justify-center gap-1.5" style={sz(16.5)}>
                <Globe className="w-4 h-4" />{' '}
                <InlineText
                  value={templateData.companyWebsite}
                  onChange={onUpdateField ? (val) => onUpdateField('companyWebsite', val) : undefined}
                  editMode={editMode}
                  multiline
                  label="Website"
                  onFocusSection={() => onSelectSection?.('cover')}
                />
              </div>
            )}
          </EditableRegion>
        </div>
      </section>

      {/* ==================== PAGE 2: EXECUTIVE SUMMARY ==================== */}
      <section ref={summaryRef} className="a4-page scroll-mt-24 px-13 py-9">
        <div className="flex-1 flex flex-col pb-3">
          <EditableRegion
            editMode={editMode}
            label="Executive Summary"
            onEdit={() => onSelectSection?.('summary')}
          >
            <SectionHeading
              title={templateData.aboutTitle || 'Executive Summary'}
              accent={accent}
              sz={sz}
              underlined
              editMode={editMode}
              onChange={onUpdateField ? (val) => onUpdateField('aboutTitle', val) : undefined}
              label="Page 2 Heading"
              onFocusSection={() => onSelectSection?.('summary')}
            />

            <div
              className="bg-[#F8FAFC] border-l-4 rounded-r-lg px-6 py-6.5 space-y-4 text-slate-700 leading-[1.65]"
              style={{ borderLeftColor: accent, ...sz(16) }}
            >
              <p>
                <InlineText
                  value={templateData.aboutDescription}
                  onChange={onUpdateField ? (val) => onUpdateField('aboutDescription', val) : undefined}
                  editMode={editMode}
                  asBlock
                  label="Intro Paragraph 1"
                  onFocusSection={() => onSelectSection?.('summary')}
                />
              </p>
              {(editMode || hasText(templateData.aboutSecondaryDescription)) && (
                <p>
                  <InlineText
                    value={templateData.aboutSecondaryDescription}
                    onChange={onUpdateField ? (val) => onUpdateField('aboutSecondaryDescription', val) : undefined}
                    editMode={editMode}
                    asBlock
                    label="Intro Paragraph 2"
                    onFocusSection={() => onSelectSection?.('summary')}
                  />
                </p>
              )}
            </div>

            <div className="mt-6">
              <h3 className="font-bold text-slate-900 mb-2" style={sz(19.5)}>
                <InlineText
                  value={templateData.missionTitle || 'Our Mission'}
                  onChange={onUpdateField ? (val) => onUpdateField('missionTitle', val) : undefined}
                  editMode={editMode}
                  multiline
                  label="Mission Heading"
                  defaultBold
                  onFocusSection={() => onSelectSection?.('summary')}
                />
              </h3>
              <p className="text-slate-700 leading-[1.65]" style={sz(14)}>
                <InlineText
                  value={templateData.missionDescription}
                  onChange={onUpdateField ? (val) => onUpdateField('missionDescription', val) : undefined}
                  editMode={editMode}
                  asBlock
                  label="Mission Description"
                  onFocusSection={() => onSelectSection?.('summary')}
                />
              </p>
            </div>
          </EditableRegion>

          <EditableRegion
            editMode={editMode}
            label="Summary Cards"
            onEdit={() => onSelectSection?.('summary')}
            className="mt-8 grid grid-cols-3 gap-5"
          >
            {(templateData.summaryStats || []).slice(0, 3).map((stat, idx) => (
              <div
                key={idx}
                className="rounded-xl py-9 px-4 text-center text-white shadow-xs"
                style={{ background: blueGradient }}
              >
                <div className="font-extrabold leading-none" style={sz(41.5)}>
                  <InlineText
                    value={stat.value}
                    onChange={onUpdateListItem ? (val) => onUpdateListItem('summaryStats', idx, 'value', val) : undefined}
                    editMode={editMode}
                    multiline
                    label={`Summary Card ${idx + 1} Value`}
                    defaultBold
                    onFocusSection={() => onSelectSection?.('summary')}
                  />
                </div>
                <div className="font-normal text-blue-50 mt-3.5" style={sz(14)}>
                  <InlineText
                    value={stat.label}
                    onChange={onUpdateListItem ? (val) => onUpdateListItem('summaryStats', idx, 'label', val) : undefined}
                    editMode={editMode}
                    multiline
                    label={`Summary Card ${idx + 1} Label`}
                    onFocusSection={() => onSelectSection?.('summary')}
                  />
                </div>
              </div>
            ))}
          </EditableRegion>

          <EditableRegion
            editMode={editMode}
            label="Key Achievements"
            onEdit={() => onSelectSection?.('summary')}
            className="mt-8"
          >
            <h3 className="font-bold text-slate-900 mb-4" style={sz(19.5)}>
              <InlineText
                value={templateData.achievementsTitle || 'Key Achievements'}
                onChange={onUpdateField ? (val) => onUpdateField('achievementsTitle', val) : undefined}
                editMode={editMode}
                multiline
                label="Achievements Heading"
                defaultBold
                onFocusSection={() => onSelectSection?.('summary')}
              />
            </h3>
            <ul className="space-y-3.5">
              {(templateData.achievements || []).map((item, idx) => {
                if (!hasText(item)) return null;
                return (
                  <li key={idx} className="flex items-start gap-2.5 text-slate-700 leading-snug" style={sz(14)}>
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="flex-1 min-w-0">
                      <InlineText
                        value={item}
                        onChange={onUpdateArrayItem ? (val) => onUpdateArrayItem('achievements', idx, val) : undefined}
                        editMode={editMode}
                        multiline
                        asBlock
                        label={`Achievement ${idx + 1}`}
                        onFocusSection={() => onSelectSection?.('summary')}
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          </EditableRegion>
        </div>

        <PageFooter
          companyName={templateData.companyName}
          footerLabel={footerLabel}
          pageNumber={2}
          sz={sz}
          editMode={editMode}
          onUpdateFooterLabel={onUpdateField ? (val) => onUpdateField('portfolioFooterLabel', val) : undefined}
          onFocusSection={() => onSelectSection?.('cover')}
        />
      </section>

      {/* ==================== PAGE 3: TECHNOLOGY STACK ==================== */}
      <section ref={techRef} className="a4-page scroll-mt-24 px-13 py-8">
        <EditableRegion
          editMode={editMode}
          label="Technology Stack"
          onEdit={() => onSelectSection?.('tech')}
          className="flex-1 flex flex-col pb-3"
        >
          <SectionHeading
            title={templateData.techStackTitle || 'Technology Stack'}
            accent={accent}
            sz={sz}
            underlined
            editMode={editMode}
            onChange={onUpdateField ? (val) => onUpdateField('techStackTitle', val) : undefined}
            label="Page 3 Heading"
            onFocusSection={() => onSelectSection?.('tech')}
          />
          <p className="text-slate-700 mb-4 leading-relaxed" style={sz(14)}>
            <InlineText
              value={templateData.techStackSubtitle}
              onChange={onUpdateField ? (val) => onUpdateField('techStackSubtitle', val) : undefined}
              editMode={editMode}
              asBlock
              label="Tech Stack Intro"
              onFocusSection={() => onSelectSection?.('tech')}
            />
          </p>

          <div className="space-y-4">
            {(templateData.techGroups || []).map((group, idx) => (
              <div key={idx}>
                <h3 className="font-bold text-slate-900 mb-2" style={sz(17.5)}>
                  <InlineText
                    value={group.category}
                    onChange={onUpdateListItem ? (val) => onUpdateListItem('techGroups', idx, 'category', val) : undefined}
                    editMode={editMode}
                    multiline
                    label={`Tech Group ${idx + 1}`}
                    defaultBold
                    onFocusSection={() => onSelectSection?.('tech')}
                  />
                </h3>
                <div className="grid grid-cols-4 gap-2.5">
                  {(group.items || []).map((tech, tIdx) => {
                    if (!hasText(tech)) return null;
                    return (
                      <div
                        key={tIdx}
                        className="rounded-lg bg-[#F8FAFC] border border-slate-200 py-2.5 px-2 text-center font-normal text-slate-700 truncate"
                        style={sz(12.5)}
                      >
                        <InlineText
                          value={tech}
                          onChange={
                            onUpdateListItem
                              ? (val) => {
                                  const nextItems = [...(group.items || [])];
                                  nextItems[tIdx] = val;
                                  onUpdateListItem('techGroups', idx, 'items', nextItems);
                                }
                              : undefined
                          }
                          editMode={editMode}
                          multiline
                          label={`Tech Badge`}
                          onFocusSection={() => onSelectSection?.('tech')}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <h3 className="font-bold mb-2.5" style={{ color: accent, ...sz(19.5) }}>
              <InlineText
                value={templateData.specializedSkillsTitle || 'Specialized Skills'}
                onChange={onUpdateField ? (val) => onUpdateField('specializedSkillsTitle', val) : undefined}
                editMode={editMode}
                multiline
                label="Specialized Skills Heading"
                defaultBold
                onFocusSection={() => onSelectSection?.('tech')}
              />
            </h3>
            <ul className="space-y-2.5">
              {(templateData.specializedSkills || []).map((skill, idx) => {
                if (!hasText(skill)) return null;
                return (
                  <li key={idx} className="flex items-start gap-2.5 text-slate-700 leading-snug" style={sz(14)}>
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="flex-1 min-w-0">
                      <InlineText
                        value={skill}
                        onChange={onUpdateArrayItem ? (val) => onUpdateArrayItem('specializedSkills', idx, val) : undefined}
                        editMode={editMode}
                        multiline
                        asBlock
                        label={`Specialized Skill ${idx + 1}`}
                        onFocusSection={() => onSelectSection?.('tech')}
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </EditableRegion>

        <PageFooter
          companyName={templateData.companyName}
          footerLabel={footerLabel}
          pageNumber={3}
          sz={sz}
          editMode={editMode}
          onUpdateFooterLabel={onUpdateField ? (val) => onUpdateField('portfolioFooterLabel', val) : undefined}
          onFocusSection={() => onSelectSection?.('cover')}
        />
      </section>

      {/* ==================== PAGE 4: SERVICE OFFERINGS ==================== */}
      <section ref={servicesRef} className="a4-page scroll-mt-24 px-13 py-10">
        <EditableRegion
          editMode={editMode}
          label="Service Offerings"
          onEdit={() => onSelectSection?.('services')}
          className="flex-1"
        >
          <SectionHeading
            title={templateData.servicesTitle || 'Service Offerings'}
            accent={accent}
            sz={sz}
            underlined
            editMode={editMode}
            onChange={onUpdateField ? (val) => onUpdateField('servicesTitle', val) : undefined}
            label="Page 4 Heading"
            onFocusSection={() => onSelectSection?.('services')}
          />

          <div className="grid grid-cols-2 gap-4 mt-5">
            {(templateData.services || []).map((srv, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between min-h-[248px]"
              >
                <div>
                  <h3 className="font-bold mb-3" style={{ color: accent, ...sz(16) }}>
                    <InlineText
                      value={srv.title}
                      onChange={onUpdateListItem ? (val) => onUpdateListItem('services', idx, 'title', val) : undefined}
                      editMode={editMode}
                      multiline
                      label={`Service ${idx + 1} Title`}
                      defaultBold
                      onFocusSection={() => onSelectSection?.('services')}
                    />
                  </h3>
                  {srv.bullets && srv.bullets.filter(hasText).length > 0 ? (
                    <ul className="space-y-1.5">
                      {srv.bullets.map((bullet, bIdx) => {
                        if (!hasText(bullet)) return null;
                        return (
                          <li key={bIdx} className="flex items-start gap-2.5 text-slate-700 leading-snug" style={sz(13)}>
                            <span
                              className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                              style={{ backgroundColor: accent }}
                            />
                            <span className="flex-1 min-w-0">
                              <InlineText
                                value={bullet}
                                onChange={
                                  onUpdateListItem
                                    ? (val) => {
                                        const nextBullets = [...(srv.bullets || [])];
                                        nextBullets[bIdx] = val;
                                        onUpdateListItem('services', idx, 'bullets', nextBullets);
                                      }
                                    : undefined
                                }
                                editMode={editMode}
                                multiline
                                asBlock
                                label={`Service ${idx + 1} Bullet ${bIdx + 1}`}
                                onFocusSection={() => onSelectSection?.('services')}
                              />
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="text-slate-600 leading-relaxed" style={sz(13)}>
                      <InlineText
                        value={srv.description}
                        onChange={onUpdateListItem ? (val) => onUpdateListItem('services', idx, 'description', val) : undefined}
                        editMode={editMode}
                        asBlock
                        label={`Service ${idx + 1} Description`}
                        onFocusSection={() => onSelectSection?.('services')}
                      />
                    </p>
                  )}
                </div>

                {(editMode || hasText(srv.techNote)) && (
                  <div className="mt-3 pt-2 font-bold leading-snug" style={{ color: accent, ...sz(16) }}>
                    <InlineText
                      value={srv.techNote}
                      onChange={onUpdateListItem ? (val) => onUpdateListItem('services', idx, 'techNote', val) : undefined}
                      editMode={editMode}
                      multiline
                      asBlock
                      label={`Service ${idx + 1} Tech Note`}
                      defaultBold
                      onFocusSection={() => onSelectSection?.('services')}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </EditableRegion>

        <PageFooter
          companyName={templateData.companyName}
          footerLabel={footerLabel}
          pageNumber={4}
          sz={sz}
          editMode={editMode}
          onUpdateFooterLabel={onUpdateField ? (val) => onUpdateField('portfolioFooterLabel', val) : undefined}
          onFocusSection={() => onSelectSection?.('cover')}
        />
      </section>

      {/* ==================== PAGES 5+: FEATURED PROJECTS (AUTO-PAGINATED, FRESH PAGE PER PROJECT) ==================== */}
      {projectList.flatMap((project, idx) => {
        const parts = paginateSingleProject(project, {
          isFirstProjectSection: idx === 0,
          fontScale,
          categoryName,
          editMode,
        });
        const imgUrls = getProjectImageUrls(project);
        const highlights =
          project?.highlights && project.highlights.length > 0
            ? project.highlights
            : project
              ? [categoryName]
              : [];

        return parts.map((part, partIdx) => {
          pageNum += 1;
          const currentPageNumber = pageNum;
          const isVeryFirstSectionPage = idx === 0 && partIdx === 0;
          const isTightCard = part.fitMode === 'tight';
          const isDenseCard = part.isDense;
          const projId = project ? String(project.projectId || project._id) : `empty-${idx}`;

          return (
            <section
              key={`${projId}-part-${partIdx}`}
              ref={isVeryFirstSectionPage ? projectsRef : undefined}
              className="a4-page scroll-mt-24 px-13 py-8"
            >
              <div className="flex-1 flex flex-col pb-3">
                {isVeryFirstSectionPage && (
                  <EditableRegion
                    editMode={editMode}
                    label="Featured Projects Heading"
                    onEdit={() => onSelectSection?.('projects')}
                  >
                    <SectionHeading
                      title={templateData.page3Heading || 'Featured Projects'}
                      accent={accent}
                      sz={sz}
                      underlined
                      editMode={editMode}
                      onChange={onUpdateField ? (val) => onUpdateField('page3Heading', val) : undefined}
                      label="Featured Projects Heading"
                      onFocusSection={() => onSelectSection?.('projects')}
                    />
                  </EditableRegion>
                )}

                {!project ? (
                  <div
                    className="border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center text-slate-500 mt-4"
                    style={sz(14)}
                  >
                    Select projects in the editor panel to display featured case studies here.
                  </div>
                ) : (
                  <EditableRegion
                    editMode={editMode}
                    label={`Project ${idx + 1}${parts.length > 1 ? ` (Part ${partIdx + 1})` : ''}`}
                    onEdit={() => onSelectSection?.('projects')}
                    className="flex-1 flex flex-col"
                  >
                      <div
                        className={`flex-1 flex flex-col rounded-xl border border-slate-300 bg-white ${
                          isTightCard ? 'p-4 space-y-2' : isDenseCard ? 'p-5 space-y-2.5' : 'p-6 space-y-4'
                        }`}
                      >
                        {part.showHeader && (
                        <>
                          {imgUrls.length > 0 && (
                            <ProjectImageFrame
                              project={project}
                              imgUrls={imgUrls}
                              editMode={editMode}
                              onUpdateProjectField={onUpdateProjectField}
                              onSelectSection={onSelectSection}
                              defaultHeight={isTightCard ? 145 : 165}
                            />
                          )}

                          <div className="flex items-start justify-between gap-3">
                            {(() => {
                              const safeLiveUrl =
                                project.liveLink && /^https?:\/\//i.test(String(project.liveLink).trim())
                                  ? String(project.liveLink).trim()
                                  : '';
                              const titleContent = (
                                <InlineText
                                  value={project.title}
                                  onChange={
                                    onUpdateProjectField
                                      ? (val) => onUpdateProjectField(projId, 'title', val)
                                      : undefined
                                  }
                                  editMode={editMode}
                                  multiline
                                  label={`Project ${idx + 1} Title`}
                                  defaultBold
                                  onFocusSection={() => onSelectSection?.('projects')}
                                />
                              );
                              return (
                                <h3 className="font-bold leading-snug flex-1 min-w-0" style={{ color: accent, ...sz(20) }}>
                                  {!editMode && safeLiveUrl ? (
                                    <a
                                      href={safeLiveUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="hover:underline hover:opacity-85 transition-opacity"
                                    >
                                      {titleContent}
                                    </a>
                                  ) : (
                                    titleContent
                                  )}
                                </h3>
                              );
                            })()}
                            {(project.githubLink || project.youtubeLink) && (
                              <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                                {project.githubLink && (
                                  <a
                                    href={project.githubLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold hover:underline"
                                    style={sz(11)}
                                  >
                                    <Github className="w-3 h-3" /> GitHub
                                  </a>
                                )}
                                {project.youtubeLink && (
                                  <a
                                    href={project.youtubeLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 text-red-600 font-semibold hover:underline"
                                    style={sz(11)}
                                  >
                                    <PlayCircle className="w-3 h-3" /> Demo
                                  </a>
                                )}
                              </div>
                            )}
                          </div>

                          {highlights.filter(hasText).length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {highlights.map((tag, tagIdx) => {
                                if (!hasText(tag)) return null;
                                return (
                                  <span
                                    key={tagIdx}
                                    className="px-3 py-1 rounded-md font-bold"
                                    style={{ backgroundColor: '#E0F2FE', color: accent, ...sz(12) }}
                                  >
                                    <InlineText
                                      value={tag}
                                      onChange={
                                        onUpdateProjectArrayItem && project.highlights?.length > 0
                                          ? (val) => onUpdateProjectArrayItem(projId, 'highlights', tagIdx, val)
                                          : undefined
                                      }
                                      editMode={editMode}
                                      multiline
                                      label={`Project ${idx + 1} Badge`}
                                      defaultBold
                                      onFocusSection={() => onSelectSection?.('projects')}
                                    />
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </>
                      )}

                      {part.challengePart && (
                        <div>
                          <h4 className="font-bold text-slate-900 mb-1" style={sz(16)}>
                            Challenge
                          </h4>
                          <p className="text-slate-700 leading-[1.48] whitespace-pre-line" style={sz(15)}>
                            <InlineText
                              value={part.challengePart.html}
                              onChange={
                                onUpdateProjectField
                                  ? (val) => {
                                      if (part.challengePart.allChunks.length <= 1) {
                                        onUpdateProjectField(projId, 'challenge', val);
                                      } else {
                                        const next = [...part.challengePart.allChunks];
                                        next[part.challengePart.chunkIdx] = val;
                                        onUpdateProjectField(projId, 'challenge', next.join('\n'));
                                      }
                                    }
                                  : undefined
                              }
                              editMode={editMode}
                              asBlock
                              label={`Project ${idx + 1} Challenge`}
                              onFocusSection={() => onSelectSection?.('projects')}
                            />
                          </p>
                        </div>
                      )}

                      {part.solutionPart && (
                        <div>
                          <h4 className="font-bold text-slate-900 mb-1" style={sz(16)}>
                            Solution
                          </h4>
                          <p className="text-slate-700 leading-[1.48] whitespace-pre-line" style={sz(15)}>
                            <InlineText
                              value={part.solutionPart.html}
                              onChange={
                                onUpdateProjectField
                                  ? (val) => {
                                      if (part.solutionPart.allChunks.length <= 1) {
                                        onUpdateProjectField(projId, 'solution', val);
                                      } else {
                                        const next = [...part.solutionPart.allChunks];
                                        next[part.solutionPart.chunkIdx] = val;
                                        onUpdateProjectField(projId, 'solution', next.join('\n'));
                                      }
                                    }
                                  : undefined
                              }
                              editMode={editMode}
                              asBlock
                              label={`Project ${idx + 1} Solution`}
                              onFocusSection={() => onSelectSection?.('projects')}
                            />
                          </p>
                        </div>
                      )}

                      {part.techPart && part.techPart.items.length > 0 && (() => {
                        const techItems = part.techPart.items;
                        const count = part.techPart.isContinued ? part.techPart.totalTechCount : techItems.length;
                        const isWrapMode = count > 12;
                        const gridClass =
                          techItems.length === 1
                            ? 'grid grid-cols-1 gap-2'
                            : techItems.length === 2
                              ? 'grid grid-cols-2 gap-2'
                              : techItems.length === 3
                                ? 'grid grid-cols-3 gap-2'
                                : isWrapMode
                                  ? 'flex flex-wrap gap-1.5'
                                  : count > 8
                                    ? 'grid grid-cols-4 gap-1.5'
                                    : 'grid grid-cols-4 gap-2';

                        const cellClass = isWrapMode
                          ? 'rounded-lg bg-[#F8FAFC] border border-slate-200 py-1 px-2.5 text-center font-normal text-slate-700 leading-tight break-words'
                          : count > 8
                            ? `rounded-lg bg-[#F8FAFC] border border-slate-200 ${isTightCard ? 'py-1' : 'py-1.5'} px-2 text-center font-normal text-slate-700 leading-tight flex items-center justify-center break-words`
                            : `rounded-lg bg-[#F8FAFC] border border-slate-200 ${isTightCard ? 'py-2' : 'py-3'} px-2.5 text-center font-normal text-slate-700 leading-tight flex items-center justify-center break-words`;

                        const cellSize = isWrapMode ? 11 : count > 8 ? 11.5 : 12;

                        return (
                          <div>
                            <h4 className="font-bold text-slate-900 mb-1.5" style={sz(16)}>
                              Technologies Used
                            </h4>
                            <div className={gridClass}>
                              {techItems.map(({ tech, tIdx }) => (
                                <div key={tIdx} className={cellClass} style={sz(cellSize)}>
                                  <InlineText
                                    value={tech}
                                    onChange={
                                      onUpdateProjectArrayItem
                                        ? (val) => onUpdateProjectArrayItem(projId, 'techStack', tIdx, val)
                                        : undefined
                                    }
                                    editMode={editMode}
                                    multiline
                                    label={`Project ${idx + 1} Tech`}
                                    onFocusSection={() => onSelectSection?.('projects')}
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}

                      {part.resultsPart && part.resultsPart.items.length > 0 && (
                        <div>
                          {!part.resultsPart.isContinued && (
                            <h4 className="font-bold text-slate-900 mb-1.5" style={sz(16)}>
                              Results
                            </h4>
                          )}
                          <ul className={isTightCard ? 'space-y-0.5' : isDenseCard ? 'space-y-1' : 'space-y-1.5'}>
                            {part.resultsPart.items.map(({ text: resLine, rIdx }) => (
                              <li key={rIdx} className="flex items-start gap-2.5 text-slate-700 leading-snug" style={sz(15)}>
                                <span
                                  className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                                  style={{ backgroundColor: accent }}
                                />
                                <span className="flex-1 min-w-0">
                                  <InlineText
                                    value={resLine}
                                    onChange={
                                      onUpdateProjectArrayItem
                                        ? (val) => onUpdateProjectArrayItem(projId, 'results', rIdx, val)
                                        : undefined
                                    }
                                    editMode={editMode}
                                    multiline
                                    asBlock
                                    label={`Project ${idx + 1} Result ${rIdx + 1}`}
                                    onFocusSection={() => onSelectSection?.('projects')}
                                  />
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {part.showQuote && (
                        <div className={!part.isContinuation ? (isTightCard ? 'mt-auto pt-0.5' : isDenseCard ? 'mt-auto pt-1' : 'mt-auto pt-2') : 'pt-2'}>
                          <div className={`bg-[#F8FAFC] border-l-4 border-emerald-500 rounded-r-lg ${isTightCard ? 'p-3.5' : 'p-4.5'}`}>
                            <StarRow rating="5" />
                            <p
                              className="italic text-slate-700 leading-relaxed"
                              style={{ ...sz(13.5), ...extractBlockSpacingStyle(project.clientQuote) }}
                            >
                              <InlineText
                                value={project.clientQuote}
                                onChange={
                                  onUpdateProjectField
                                    ? (val) => onUpdateProjectField(projId, 'clientQuote', val)
                                    : undefined
                                }
                                editMode={editMode}
                                multiline
                                preserveInline
                                label={`Project ${idx + 1} Quote`}
                                onFocusSection={() => onSelectSection?.('projects')}
                              />
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </EditableRegion>
                )}
              </div>

              <PageFooter
                companyName={templateData.companyName}
                footerLabel={footerLabel}
                pageNumber={currentPageNumber}
                sz={sz}
                editMode={editMode}
                onUpdateFooterLabel={onUpdateField ? (val) => onUpdateField('portfolioFooterLabel', val) : undefined}
                onFocusSection={() => onSelectSection?.('cover')}
              />
            </section>
          );
        });
      })}

      {/* ==================== CLIENT TESTIMONIALS ==================== */}
      {testimonialPages.map((pageReviews, revPageIdx) => {
        pageNum += 1;
        const currentPageNumber = pageNum;
        const isFirstReviewPage = revPageIdx === 0;
        const isLastReviewPage = revPageIdx === testimonialPages.length - 1;

        return (
          <section
            key={`reviews-${revPageIdx}`}
            ref={isFirstReviewPage ? reviewsRef : undefined}
            className="a4-page scroll-mt-24 px-13 py-9"
          >
            <EditableRegion
              editMode={editMode}
              label="Client Testimonials"
              onEdit={() => onSelectSection?.('reviews')}
              className="flex-1 flex flex-col pb-3"
            >
              {isFirstReviewPage && (
                <>
                  <SectionHeading
                    title={templateData.testimonialsTitle || 'Client Testimonials'}
                    accent={accent}
                    sz={sz}
                    underlined
                    editMode={editMode}
                    onChange={onUpdateField ? (val) => onUpdateField('testimonialsTitle', val) : undefined}
                    label="Testimonials Heading"
                    onFocusSection={() => onSelectSection?.('reviews')}
                  />
                  <p className="text-slate-700 mb-3.5 leading-relaxed" style={sz(13.5)}>
                    <InlineText
                      value={templateData.testimonialsSubtitle}
                      onChange={onUpdateField ? (val) => onUpdateField('testimonialsSubtitle', val) : undefined}
                      editMode={editMode}
                      asBlock
                      label="Testimonials Subtitle"
                      onFocusSection={() => onSelectSection?.('reviews')}
                    />
                  </p>
                </>
              )}

              <div className="space-y-3">
                {pageReviews.map((entry, rIdx) => {
                  const review = entry.review || entry;
                  const globalRevIdx = entry.globalIdx ?? rIdx;
                  return (
                    <div
                      key={globalRevIdx}
                      className="bg-[#F8FAFC] border-l-4 border-emerald-500 rounded-r-lg px-4 py-3.5 space-y-1"
                    >
                      <StarRow rating={review.rating || '5'} />
                      <p
                        className="italic text-slate-800 leading-[1.5]"
                        style={{ ...sz(13), ...extractBlockSpacingStyle(review.quote) }}
                      >
                        &ldquo;
                        <InlineText
                          value={review.quote}
                          onChange={
                            onUpdateListItem
                              ? (val) => onUpdateListItem('testimonials', globalRevIdx, 'quote', val)
                              : undefined
                          }
                          editMode={editMode}
                          preserveInline
                          label={`Review ${globalRevIdx + 1} Quote`}
                          onFocusSection={() => onSelectSection?.('reviews')}
                        />
                      &rdquo;
                      </p>
                      <div className="font-bold pt-0.5" style={{ color: accent, ...sz(14) }}>
                        <InlineText
                          value={review.author}
                          onChange={
                            onUpdateListItem
                              ? (val) => onUpdateListItem('testimonials', globalRevIdx, 'author', val)
                              : undefined
                          }
                          editMode={editMode}
                          multiline
                          label={`Review ${globalRevIdx + 1} Author`}
                          defaultBold
                          onFocusSection={() => onSelectSection?.('reviews')}
                        />
                      </div>
                      {(editMode || hasText(review.meta)) && (
                        <div className="text-slate-500" style={sz(12)}>
                          <InlineText
                            value={review.meta}
                            onChange={
                              onUpdateListItem
                                ? (val) => onUpdateListItem('testimonials', globalRevIdx, 'meta', val)
                                : undefined
                            }
                            editMode={editMode}
                            multiline
                            asBlock
                            label={`Review ${globalRevIdx + 1} Meta`}
                            onFocusSection={() => onSelectSection?.('reviews')}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </EditableRegion>

            <PageFooter
              companyName={templateData.companyName}
              footerLabel={footerLabel}
              pageNumber={currentPageNumber}
              sz={sz}
              editMode={editMode}
              onUpdateFooterLabel={onUpdateField ? (val) => onUpdateField('portfolioFooterLabel', val) : undefined}
              onFocusSection={() => onSelectSection?.('cover')}
            />
          </section>
        );
      })}

      {/* ==================== WHY CHOOSE US & WORK ENVIRONMENT ==================== */}
      {(() => {
        pageNum += 1;
        const whyPageNumber = pageNum;
        return (
          <section ref={whyRef} className="a4-page scroll-mt-24 px-13 py-9">
            <div className="flex-1 flex flex-col pb-3">
              <EditableRegion
                editMode={editMode}
                label="Why Choose Us"
                onEdit={() => onSelectSection?.('why')}
              >
                <SectionHeading
                  title={templateData.whyChooseTitle || `Why Choose ${templateData.companyName}`}
                  accent={accent}
                  sz={sz}
                  underlined
                  editMode={editMode}
                  onChange={onUpdateField ? (val) => onUpdateField('whyChooseTitle', val) : undefined}
                  label="Why Choose Heading"
                  onFocusSection={() => onSelectSection?.('why')}
                />

                <div className="grid grid-cols-3 gap-5 mt-6">
                  {(templateData.whyChooseStats || []).slice(0, 3).map((stat, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl py-8 px-4 text-center text-white shadow-xs flex flex-col justify-center"
                      style={{ background: blueGradient }}
                    >
                      <div className="font-extrabold leading-tight" style={sz(36)}>
                        <InlineText
                          value={stat.value}
                          onChange={onUpdateListItem ? (val) => onUpdateListItem('whyChooseStats', idx, 'value', val) : undefined}
                          editMode={editMode}
                          multiline
                          label={`Why Card ${idx + 1} Value`}
                          defaultBold
                          onFocusSection={() => onSelectSection?.('why')}
                        />
                      </div>
                      <div className="font-normal text-blue-50 mt-2" style={sz(13.5)}>
                        <InlineText
                          value={stat.label}
                          onChange={onUpdateListItem ? (val) => onUpdateListItem('whyChooseStats', idx, 'label', val) : undefined}
                          editMode={editMode}
                          multiline
                          label={`Why Card ${idx + 1} Label`}
                          onFocusSection={() => onSelectSection?.('why')}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-x-10 gap-y-6 mt-8">
                  {(templateData.whyChoosePillars || []).map((pillar, idx) => (
                    <div key={idx}>
                      <h3 className="font-bold text-slate-900 mb-2" style={sz(16.5)}>
                        <InlineText
                          value={pillar.title}
                          onChange={onUpdateListItem ? (val) => onUpdateListItem('whyChoosePillars', idx, 'title', val) : undefined}
                          editMode={editMode}
                          multiline
                          label={`Pillar ${idx + 1} Title`}
                          defaultBold
                          onFocusSection={() => onSelectSection?.('why')}
                        />
                      </h3>
                      <ul className="space-y-2">
                        {(pillar.bullets || []).map((bullet, bIdx) => {
                          if (!hasText(bullet)) return null;
                          return (
                            <li key={bIdx} className="flex items-start gap-2.5 text-slate-700 leading-snug" style={sz(13)}>
                              <span
                                className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                                style={{ backgroundColor: accent }}
                              />
                              <span className="flex-1 min-w-0">
                                <InlineText
                                  value={bullet}
                                  onChange={
                                    onUpdateListItem
                                      ? (val) => {
                                          const nextBullets = [...(pillar.bullets || [])];
                                          nextBullets[bIdx] = val;
                                          onUpdateListItem('whyChoosePillars', idx, 'bullets', nextBullets);
                                        }
                                      : undefined
                                  }
                                  editMode={editMode}
                                  multiline
                                  asBlock
                                  label={`Pillar ${idx + 1} Bullet`}
                                  onFocusSection={() => onSelectSection?.('why')}
                                />
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </EditableRegion>

              <EditableRegion
                editMode={editMode}
                label="Work Environment"
                onEdit={() => onSelectSection?.('why')}
                className="mt-9"
              >
                <div
                  className="rounded-xl bg-[#F8FAFC] border-l-4 px-6 py-6"
                  style={{ borderLeftColor: accent }}
                >
                  <h3 className="font-bold text-slate-900 mb-1.5" style={sz(18)}>
                    <InlineText
                      value={templateData.workEnvironmentTitle || 'Professional Work Environment'}
                      onChange={onUpdateField ? (val) => onUpdateField('workEnvironmentTitle', val) : undefined}
                      editMode={editMode}
                      multiline
                      label="Work Environment Heading"
                      defaultBold
                      onFocusSection={() => onSelectSection?.('why')}
                    />
                  </h3>
                  <p className="text-slate-700 mb-3 leading-relaxed" style={sz(13.5)}>
                    <InlineText
                      value={templateData.workEnvironmentSubtitle}
                      onChange={onUpdateField ? (val) => onUpdateField('workEnvironmentSubtitle', val) : undefined}
                      editMode={editMode}
                      asBlock
                      label="Work Environment Subtitle"
                      onFocusSection={() => onSelectSection?.('why')}
                    />
                  </p>
                  <ul className="space-y-2">
                    {(templateData.workEnvironmentPoints || []).map((pt, idx) => {
                      if (!hasText(pt)) return null;
                      return (
                        <li key={idx} className="flex items-start gap-2.5 text-slate-700 leading-snug" style={sz(13.5)}>
                          <span
                            className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                            style={{ backgroundColor: accent }}
                          />
                          <span className="flex-1 min-w-0">
                            <InlineText
                              value={pt}
                              onChange={onUpdateArrayItem ? (val) => onUpdateArrayItem('workEnvironmentPoints', idx, val) : undefined}
                              editMode={editMode}
                              multiline
                              asBlock
                              label={`Work Env Point ${idx + 1}`}
                              onFocusSection={() => onSelectSection?.('why')}
                            />
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </EditableRegion>
            </div>

            <PageFooter
              companyName={templateData.companyName}
              footerLabel={footerLabel}
              pageNumber={whyPageNumber}
              sz={sz}
              editMode={editMode}
              onUpdateFooterLabel={onUpdateField ? (val) => onUpdateField('portfolioFooterLabel', val) : undefined}
              onFocusSection={() => onSelectSection?.('cover')}
            />
          </section>
        );
      })()}

      {/* ==================== INDUSTRIES WE SERVE & FEATURED CLIENT HIGHLIGHTS ==================== */}
      {(() => {
        pageNum += 1;
        const industriesPageNumber = pageNum;
        return (
          <section ref={industriesRef} className="a4-page scroll-mt-24 px-13 py-9">
            <div className="flex-1 flex flex-col pb-3">
              <EditableRegion
                editMode={editMode}
                label="Industries We Serve"
                onEdit={() => onSelectSection?.('industries')}
              >
                <SectionHeading
                  title={templateData.industriesTitle || 'Industries We Serve'}
                  accent={accent}
                  sz={sz}
                  underlined
                  editMode={editMode}
                  onChange={onUpdateField ? (val) => onUpdateField('industriesTitle', val) : undefined}
                  label="Industries Heading"
                  onFocusSection={() => onSelectSection?.('industries')}
                />

                <div className="grid grid-cols-3 gap-4 mt-5">
                  {(templateData.industries || []).map((ind, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg bg-[#F8FAFC] border-l-[3px] p-4 min-h-[142px]"
                      style={{ borderLeftColor: accent }}
                    >
                      <h3 className="font-bold leading-snug mb-1.5" style={{ color: accent, ...sz(15.5) }}>
                        <InlineText
                          value={ind.title}
                          onChange={onUpdateListItem ? (val) => onUpdateListItem('industries', idx, 'title', val) : undefined}
                          editMode={editMode}
                          multiline
                          label={`Industry ${idx + 1} Title`}
                          defaultBold
                          onFocusSection={() => onSelectSection?.('industries')}
                        />
                      </h3>
                      <p className="text-slate-700 leading-[1.48]" style={sz(13.5)}>
                        <InlineText
                          value={ind.description}
                          onChange={onUpdateListItem ? (val) => onUpdateListItem('industries', idx, 'description', val) : undefined}
                          editMode={editMode}
                          asBlock
                          label={`Industry ${idx + 1} Description`}
                          onFocusSection={() => onSelectSection?.('industries')}
                        />
                      </p>
                    </div>
                  ))}
                </div>
              </EditableRegion>

              <EditableRegion
                editMode={editMode}
                label="Featured Client Highlights"
                onEdit={() => onSelectSection?.('industries')}
                className="mt-10"
              >
                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-6 py-5">
                  <h3 className="font-bold text-slate-900 mb-3.5" style={sz(18)}>
                    <InlineText
                      value={templateData.featuredClientsTitle || 'Featured Client Projects by Industry'}
                      onChange={onUpdateField ? (val) => onUpdateField('featuredClientsTitle', val) : undefined}
                      editMode={editMode}
                      multiline
                      label="Featured Clients Heading"
                      defaultBold
                      onFocusSection={() => onSelectSection?.('industries')}
                    />
                  </h3>
                  <ul className="space-y-2.5">
                    {(templateData.featuredClientsByIndustry || []).map((line, idx) => {
                      if (!hasText(line)) return null;
                      return (
                        <li key={idx} className="flex items-start gap-2.5 text-slate-700 leading-snug" style={sz(13.5)}>
                          <span
                            className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                            style={{ backgroundColor: accent }}
                          />
                          <span className="flex-1 min-w-0">
                            <InlineText
                              value={line}
                              onChange={
                                onUpdateArrayItem ? (val) => onUpdateArrayItem('featuredClientsByIndustry', idx, val) : undefined
                              }
                              editMode={editMode}
                              multiline
                              asBlock
                              label={`Client Highlight ${idx + 1}`}
                              onFocusSection={() => onSelectSection?.('industries')}
                            />
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </EditableRegion>
            </div>

            <PageFooter
              companyName={templateData.companyName}
              footerLabel={footerLabel}
              pageNumber={industriesPageNumber}
              sz={sz}
              editMode={editMode}
              onUpdateFooterLabel={onUpdateField ? (val) => onUpdateField('portfolioFooterLabel', val) : undefined}
              onFocusSection={() => onSelectSection?.('cover')}
            />
          </section>
        );
      })()}

      {/* ==================== LET'S BUILD YOUR NEXT DIGITAL SOLUTION ==================== */}
      {(() => {
        pageNum += 1;
        const ctaPageNumber = pageNum;
        return (
          <section ref={ctaRef} className="a4-page scroll-mt-24 px-13 py-9">
            <EditableRegion
              editMode={editMode}
              label="Closing Solution CTA"
              onEdit={() => onSelectSection?.('cta')}
              className="flex-1 flex flex-col pb-4"
            >
              <SectionHeading
                title={templateData.closingTitle || "Let's Build Your Next Digital Solution"}
                accent={accent}
                sz={sz}
                underlined
                editMode={editMode}
                onChange={onUpdateField ? (val) => onUpdateField('closingTitle', val) : undefined}
                label="Closing Solution Heading"
                onFocusSection={() => onSelectSection?.('cta')}
              />
              <p className="text-slate-700 leading-[1.7] mt-4 mb-14" style={sz(15)}>
                <InlineText
                  value={templateData.closingSubtitle}
                  onChange={onUpdateField ? (val) => onUpdateField('closingSubtitle', val) : undefined}
                  editMode={editMode}
                  asBlock
                  label="Closing Solution Subtitle"
                  onFocusSection={() => onSelectSection?.('cta')}
                />
              </p>

              <div
                className="rounded-xl px-11 py-12 text-white text-center shadow-xs"
                style={{ background: blueGradient }}
              >
                  <h3 className="font-bold" style={sz(28)}>
                    <InlineText
                      value={templateData.ctaBoxTitle || 'Ready to Get Started?'}
                      onChange={onUpdateField ? (val) => onUpdateField('ctaBoxTitle', val) : undefined}
                      editMode={editMode}
                      multiline
                      label="CTA Box Heading"
                      defaultBold
                      onFocusSection={() => onSelectSection?.('cta')}
                    />
                  </h3>
                  <p className="text-blue-50 mt-3.5 max-w-lg mx-auto leading-relaxed" style={sz(14.5)}>
                    <InlineText
                      value={templateData.ctaBoxSubtitle}
                      onChange={onUpdateField ? (val) => onUpdateField('ctaBoxSubtitle', val) : undefined}
                      editMode={editMode}
                      asBlock
                      label="CTA Box Subtitle"
                      onFocusSection={() => onSelectSection?.('cta')}
                    />
                  </p>

                  <div
                    className="mt-8 w-full rounded-xl bg-white/15 border border-white/15 p-7 text-left space-y-3.5 max-w-lg mx-auto"
                    style={sz(15)}
                  >
                    {(editMode || hasText(templateData.companyEmail)) && (
                      <div className="flex items-center gap-2.5">
                        <Mail className="w-4 h-4 shrink-0" />
                        <span>
                          <strong>Email:</strong>{' '}
                          <InlineText
                            value={templateData.companyEmail}
                            onChange={onUpdateField ? (val) => onUpdateField('companyEmail', val) : undefined}
                            editMode={editMode}
                            multiline
                            label="Email"
                            onFocusSection={() => onSelectSection?.('cover')}
                          />
                        </span>
                      </div>
                    )}
                    {(editMode || hasText(templateData.companyPhone)) && (
                      <div className="flex items-center gap-2.5">
                        <Phone className="w-4 h-4 shrink-0" />
                        <span>
                          <strong>Phone:</strong>{' '}
                          <InlineText
                            value={templateData.companyPhone}
                            onChange={onUpdateField ? (val) => onUpdateField('companyPhone', val) : undefined}
                            editMode={editMode}
                            multiline
                            label="Phone"
                            onFocusSection={() => onSelectSection?.('cover')}
                          />
                        </span>
                      </div>
                    )}
                    {(editMode || hasText(templateData.companyWebsite)) && (
                      <div className="flex items-center gap-2.5">
                        <Globe className="w-4 h-4 shrink-0" />
                        <span>
                          <strong>Website:</strong>{' '}
                          <InlineText
                            value={templateData.companyWebsite}
                            onChange={onUpdateField ? (val) => onUpdateField('companyWebsite', val) : undefined}
                            editMode={editMode}
                            multiline
                            label="Website"
                            onFocusSection={() => onSelectSection?.('cover')}
                          />
                        </span>
                      </div>
                    )}
                    {(editMode || hasText(templateData.companyLocation)) && (
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-4 h-4 shrink-0" />
                        <span>
                          <strong>Office:</strong>{' '}
                          <InlineText
                            value={templateData.companyLocation}
                            onChange={onUpdateField ? (val) => onUpdateField('companyLocation', val) : undefined}
                            editMode={editMode}
                            multiline
                            label="Office Address"
                            onFocusSection={() => onSelectSection?.('cover')}
                          />
                        </span>
                      </div>
                    )}
                  </div>

                  {(editMode || hasText(templateData.freelancerUrl)) && (
                    <div className="mt-8 text-blue-50" style={sz(14.5)}>
                      <div className="font-bold text-white">Freelancer.com Profile (Top 3% Verified):</div>
                      <div className="mt-1">
                        <InlineText
                          value={templateData.freelancerUrl}
                          onChange={onUpdateField ? (val) => onUpdateField('freelancerUrl', val) : undefined}
                          editMode={editMode}
                          multiline
                          label="Freelancer URL"
                          onFocusSection={() => onSelectSection?.('cta')}
                        />
                      </div>
                    </div>
                  )}
                </div>
            </EditableRegion>

            <PageFooter
              companyName={templateData.companyName}
              footerLabel={footerLabel}
              pageNumber={ctaPageNumber}
              sz={sz}
              editMode={editMode}
              onUpdateFooterLabel={onUpdateField ? (val) => onUpdateField('portfolioFooterLabel', val) : undefined}
              onFocusSection={() => onSelectSection?.('cover')}
            />
          </section>
        );
      })()}

      {/* ==================== WHAT TO EXPECT & WHY REACH OUT ==================== */}
      {(() => {
        pageNum += 1;
        const expectPageNumber = pageNum;
        return (
          <section className="a4-page scroll-mt-24 px-13 py-8">
            <EditableRegion
              editMode={editMode}
              label="What to Expect & Mission"
              onEdit={() => onSelectSection?.('cta')}
              className="flex-1 flex flex-col pb-3"
            >
              <SectionHeading
                title={templateData.whatToExpectTitle || 'What to Expect'}
                accent={accent}
                sz={sz}
                underlined
                editMode={editMode}
                onChange={onUpdateField ? (val) => onUpdateField('whatToExpectTitle', val) : undefined}
                label="What to Expect Heading"
                onFocusSection={() => onSelectSection?.('cta')}
              />
              <div className="grid grid-cols-2 gap-4">
                {(templateData.whatToExpectSteps || []).map((step, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="font-bold" style={{ color: accent, ...sz(16.5) }}>
                      <InlineText
                        value={step.title}
                        onChange={onUpdateListItem ? (val) => onUpdateListItem('whatToExpectSteps', idx, 'title', val) : undefined}
                        editMode={editMode}
                        multiline
                        label={`Step ${idx + 1} Title`}
                        defaultBold
                        onFocusSection={() => onSelectSection?.('cta')}
                      />
                    </div>
                    <div className="text-slate-600 mt-1.5 leading-relaxed" style={sz(14)}>
                      <InlineText
                        value={step.description}
                        onChange={onUpdateListItem ? (val) => onUpdateListItem('whatToExpectSteps', idx, 'description', val) : undefined}
                        editMode={editMode}
                        asBlock
                        label={`Step ${idx + 1} Description`}
                        onFocusSection={() => onSelectSection?.('cta')}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <h3 className="font-bold text-slate-900 mb-3.5" style={sz(20)}>
                  <InlineText
                    value={templateData.whyReachOutTitle || 'Why Reach Out?'}
                    onChange={onUpdateField ? (val) => onUpdateField('whyReachOutTitle', val) : undefined}
                    editMode={editMode}
                    multiline
                    label="Why Reach Out Heading"
                    defaultBold
                    onFocusSection={() => onSelectSection?.('cta')}
                  />
                </h3>
                <ul className="space-y-3.5">
                  {(templateData.whyReachOutPoints || []).map((pt, idx) => {
                    if (!hasText(pt)) return null;
                    return (
                      <li key={idx} className="flex items-start gap-2.5 text-slate-700 leading-snug" style={sz(14.5)}>
                        <span
                          className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                          style={{ backgroundColor: accent }}
                        />
                        <span className="flex-1 min-w-0">
                          <InlineText
                            value={pt}
                            onChange={onUpdateArrayItem ? (val) => onUpdateArrayItem('whyReachOutPoints', idx, val) : undefined}
                            editMode={editMode}
                            multiline
                            asBlock
                            label={`Why Reach Out ${idx + 1}`}
                            onFocusSection={() => onSelectSection?.('cta')}
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-8 rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-10 py-8 text-center">
                <div className="font-bold" style={{ color: accent, ...sz(19) }}>
                  <InlineText
                    value={templateData.missionBannerTitle || 'Your Success is Our Mission'}
                    onChange={onUpdateField ? (val) => onUpdateField('missionBannerTitle', val) : undefined}
                    editMode={editMode}
                    multiline
                    label="Mission Banner Title"
                    defaultBold
                    onFocusSection={() => onSelectSection?.('cta')}
                  />
                </div>
                <p className="text-slate-700 mt-3.5 leading-[1.7] max-w-xl mx-auto" style={sz(14.5)}>
                  <InlineText
                    value={templateData.missionBannerText}
                    onChange={onUpdateField ? (val) => onUpdateField('missionBannerText', val) : undefined}
                    editMode={editMode}
                    asBlock
                    label="Mission Banner Text"
                    onFocusSection={() => onSelectSection?.('cta')}
                  />
                </p>
                {(editMode || hasText(templateData.missionBannerCta)) && (
                  <div className="font-bold mt-5" style={{ color: accent, ...sz(16) }}>
                    <InlineText
                      value={templateData.missionBannerCta}
                      onChange={onUpdateField ? (val) => onUpdateField('missionBannerCta', val) : undefined}
                      editMode={editMode}
                      multiline
                      label="Mission Banner CTA"
                      defaultBold
                      onFocusSection={() => onSelectSection?.('cta')}
                    />
                  </div>
                )}
              </div>
            </EditableRegion>

            <PageFooter
              companyName={templateData.companyName}
              footerLabel={footerLabel}
              pageNumber={expectPageNumber}
              sz={sz}
              editMode={editMode}
              onUpdateFooterLabel={onUpdateField ? (val) => onUpdateField('portfolioFooterLabel', val) : undefined}
              onFocusSection={() => onSelectSection?.('cover')}
            />
          </section>
        );
      })()}

      {/* ==================== BACK COVER ==================== */}
      <section
        ref={backRef}
        className="a4-page scroll-mt-24 px-14 pt-12 pb-8 text-white"
        style={{ background: blueGradient, justifyContent: 'flex-start' }}
      >
        <div className="flex flex-col items-center text-center">
          <CoverLogoBadge companyName={templateData.companyName} />
          <EditableRegion
            editMode={editMode}
            label="Back Cover"
            onEdit={() => onSelectSection?.('cta')}
            className="px-4 py-1"
          >
            <h2
              className="font-extrabold tracking-wide uppercase leading-[1.35] text-white max-w-[600px] mx-auto"
              style={sz(44)}
            >
              <InlineText
                value={companyTitleDisplay}
                onChange={onUpdateField ? (val) => onUpdateField('coverTitle', val) : undefined}
                editMode={editMode}
                multiline
                label="Back Cover Title"
                defaultBold
                onFocusSection={() => onSelectSection?.('cover')}
              />
            </h2>
            <p className="text-white/95 mt-5 font-normal" style={sz(20)}>
              <InlineText
                value={templateData.backCoverTagline || 'Your Trusted Technology Partner Since 2012'}
                onChange={onUpdateField ? (val) => onUpdateField('backCoverTagline', val) : undefined}
                editMode={editMode}
                multiline
                label="Back Cover Tagline"
                onFocusSection={() => onSelectSection?.('cta')}
              />
            </p>
          </EditableRegion>

          <div className="mt-11 grid grid-cols-2 gap-6 w-full max-w-[600px]">
            {(templateData.backCoverStats || []).slice(0, 4).map((stat, idx) => {
              const iconType = stat.icon || ['crown', 'star', 'trophy', 'users'][idx] || '';
              return (
              <div
                key={idx}
                className="rounded-xl px-5 py-8 min-h-[148px] bg-white/15 border border-white/15 text-center flex flex-col items-center justify-center"
              >
                <div
                  className="font-extrabold leading-none text-white flex items-center justify-center gap-2.5"
                  style={sz(36)}
                >
                  {iconType === 'crown' && (
                    <Crown className="w-7 h-7 text-amber-300 fill-amber-300/25 shrink-0" strokeWidth={2.1} />
                  )}
                  {iconType === 'star' && (
                    <Star className="w-7 h-7 fill-amber-400 text-amber-400 shrink-0" />
                  )}
                  {iconType === 'trophy' && (
                    <Trophy className="w-7 h-7 text-amber-300 fill-amber-300/20 shrink-0" strokeWidth={2.2} />
                  )}
                  {iconType === 'users' && (
                    <Users className="w-7 h-7 text-amber-300 fill-amber-300/20 shrink-0" strokeWidth={2.2} />
                  )}
                  <span>
                    <InlineText
                      value={stat.value}
                      onChange={onUpdateListItem ? (val) => onUpdateListItem('backCoverStats', idx, 'value', val) : undefined}
                      editMode={editMode}
                      multiline
                      label={`Back Stat ${idx + 1} Value`}
                      defaultBold
                      onFocusSection={() => onSelectSection?.('cta')}
                    />
                  </span>
                </div>
                <div className="font-normal text-white/90 mt-3" style={sz(14)}>
                  <InlineText
                    value={stat.label}
                    onChange={onUpdateListItem ? (val) => onUpdateListItem('backCoverStats', idx, 'label', val) : undefined}
                    editMode={editMode}
                    multiline
                    label={`Back Stat ${idx + 1} Label`}
                    onFocusSection={() => onSelectSection?.('cta')}
                  />
                </div>
              </div>
              );
            })}
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <EditableRegion
            editMode={editMode}
            label="Back Cover Footer"
            onEdit={() => onSelectSection?.('cta')}
            className="text-center text-white/95 space-y-2 px-4 py-1"
          >
            <div className="font-bold text-white mb-3" style={sz(22)}>
              <InlineText
                value={templateData.backCoverClosing || "Let's Build Something Amazing Together"}
                onChange={onUpdateField ? (val) => onUpdateField('backCoverClosing', val) : undefined}
                editMode={editMode}
                multiline
                label="Back Cover Closing Line"
                defaultBold
                onFocusSection={() => onSelectSection?.('cta')}
              />
            </div>
            <div className="inline-flex flex-col items-start mx-auto space-y-2 text-left">
              {(editMode || hasText(templateData.companyEmail)) && (
                <div className="flex items-center gap-2.5" style={sz(14.5)}>
                  <Mail className="w-4 h-4 shrink-0" />
                  <InlineText
                    value={templateData.companyEmail}
                    onChange={onUpdateField ? (val) => onUpdateField('companyEmail', val) : undefined}
                    editMode={editMode}
                    multiline
                    label="Email"
                    onFocusSection={() => onSelectSection?.('cover')}
                  />
                </div>
              )}
              {(editMode || hasText(templateData.companyPhone)) && (
                <div className="flex items-center gap-2.5" style={sz(14.5)}>
                  <Phone className="w-4 h-4 shrink-0" />
                  <InlineText
                    value={templateData.companyPhone}
                    onChange={onUpdateField ? (val) => onUpdateField('companyPhone', val) : undefined}
                    editMode={editMode}
                    multiline
                    label="Phone"
                    onFocusSection={() => onSelectSection?.('cover')}
                  />
                </div>
              )}
              {(editMode || hasText(templateData.companyWebsite)) && (
                <div className="flex items-center gap-2.5" style={sz(14.5)}>
                  <Globe className="w-4 h-4 shrink-0" />
                  <InlineText
                    value={templateData.companyWebsite}
                    onChange={onUpdateField ? (val) => onUpdateField('companyWebsite', val) : undefined}
                    editMode={editMode}
                    multiline
                    label="Website"
                    onFocusSection={() => onSelectSection?.('cover')}
                  />
                </div>
              )}
              {(editMode || hasText(templateData.backCoverLocation || templateData.companyLocation)) && (
                <div className="flex items-center gap-2.5" style={sz(14.5)}>
                  <MapPin className="w-4 h-4 shrink-0" />
                  <InlineText
                    value={templateData.backCoverLocation || templateData.companyLocation}
                    onChange={onUpdateField ? (val) => onUpdateField('backCoverLocation', val) : undefined}
                    editMode={editMode}
                    multiline
                    label="Back Cover Location"
                    onFocusSection={() => onSelectSection?.('cta')}
                  />
                </div>
              )}
            </div>
          </EditableRegion>
        </div>
      </section>
    </div>
  );
}
