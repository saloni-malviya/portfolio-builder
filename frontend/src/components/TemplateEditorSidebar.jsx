import { useEffect, useMemo, useState } from 'react';
import {
  RotateCcw,
  CheckSquare,
  Square,
  Palette,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from 'lucide-react';
import { hasRichHtmlTags, splitRichCommaList, stripRichText } from '../utils/richText';
import { TITLE_INVALID_CHARS_REGEX, validateProjectTitle } from '../utils/validation';
import Pagination, { usePagination } from './Pagination';

const PRESET_COLORS = ['#0066CC', '#0B63CE', '#1D4ED8', '#0284C7', '#0F766E', '#334155'];

const EDITOR_SECTIONS = [
  { id: 'cover', label: 'Cover Hero & Contact' },
  { id: 'summary', label: 'Executive Summary & Mission' },
  { id: 'tech', label: 'Technology Stack & Skills' },
  { id: 'services', label: 'Service Offerings (6 Cards)' },
  { id: 'projects', label: 'Featured Projects' },
  { id: 'reviews', label: 'Client Testimonials' },
  { id: 'why', label: 'Why Choose Us & Work Env' },
  { id: 'industries', label: 'Industries & Highlights' },
  { id: 'cta', label: 'Solution CTA, Expect & Back Cover' },
];

const QUICK_TABS = [
  { id: 'cover', label: 'Cover' },
  { id: 'summary', label: 'Summary' },
  { id: 'projects', label: 'Projects' },
  { id: 'reviews', label: 'Reviews' },
];

const plain = (val, preserveNewlines = false) =>
  stripRichText(val || '', { preserveNewlines });

function FieldLabel({ label, value }) {
  const styled = hasRichHtmlTags(value);
  return (
    <div className="flex items-center justify-between gap-2 mb-1">
      <label className="text-xs font-semibold text-slate-700">{label}</label>
      {styled && (
        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700">
          Styled on left
        </span>
      )}
    </div>
  );
}

export default function TemplateEditorSidebar({
  activeTab,
  onTabChange,
  onFieldFocus,
  portfolioTitle,
  setPortfolioTitle,
  displayCountText,
  setDisplayCountText,
  totalProjectsInCategory = 0,
  featuredLimit = 5,
  onLimitChange,
  allCategoryProjects = [],
  selectedProjectIds = [],
  onToggleProject,
  templateData,
  setTemplateData,
}) {
  const [titleHint, setTitleHint] = useState('');
  const [projectSearch, setProjectSearch] = useState('');
  const currentIdx = Math.max(0, EDITOR_SECTIONS.findIndex((s) => s.id === activeTab));
  const currentSection = EDITOR_SECTIONS[currentIdx] || EDITOR_SECTIONS[0];

  const filteredCategoryProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return allCategoryProjects;
    const terms = q.split(/\s+/).filter(Boolean);
    return allCategoryProjects.filter((proj) => {
      const haystack = [
        plain(proj.title),
        plain(proj.description),
        plain(proj.challenge),
        plain(proj.solution),
        proj.category?.name || '',
        ...(proj.techStack || []).map((t) => plain(t)),
        ...(proj.highlights || []).map((h) => plain(h)),
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [allCategoryProjects, projectSearch]);

  const {
    currentPage: projectPage,
    pageSize: projectPageSize,
    totalItems: projectTotalItems,
    totalPages: projectTotalPages,
    paginatedItems: paginatedCategoryProjects,
    setPage: setProjectPage,
    resetPage: resetProjectPage,
  } = usePagination(filteredCategoryProjects, { defaultPageSize: 8 });

  useEffect(() => {
    resetProjectPage();
  }, [projectSearch, allCategoryProjects, resetProjectPage]);

  const updateField = (key, value) => {
    setTemplateData((prev) => ({ ...prev, [key]: value }));
  };

  const updateListItem = (listKey, idx, key, value) => {
    setTemplateData((prev) => {
      const next = [...(prev[listKey] || [])];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, [listKey]: next };
    });
  };

  const addTestimonial = () => {
    setTemplateData((prev) => ({
      ...prev,
      testimonials: [
        ...(prev.testimonials || []),
        {
          rating: '5',
          quote: 'Great engineering team and timely delivery!',
          author: 'Client Name - Country',
          meta: 'Web Application | Tech Stack',
        },
      ],
    }));
  };

  const removeTestimonial = (idx) => {
    setTemplateData((prev) => ({
      ...prev,
      testimonials: (prev.testimonials || []).filter((_, i) => i !== idx),
    }));
  };

  const parseLines = (text) =>
    String(text || '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

  const parseCommaList = (text) => splitRichCommaList(text);

  return (
    <aside className="bg-white border border-blue-100 rounded-2xl shadow-sm shadow-blue-900/5 overflow-hidden flex flex-col lg:h-full max-h-[520px] lg:max-h-none">
      {/* Header */}
      <div className="px-4 py-3 border-b border-blue-100 bg-gradient-to-r from-[#EBF4FF] to-[#EEF0FF] shrink-0 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900">Template Panel</h3>
        <span className="text-[11px] text-blue-700 font-semibold">
          {10 + Math.max(1, selectedProjectIds.length)} Pages &amp; Projects
        </span>
      </div>

      {/* Theme Bar (Clean — Formatting Bar is on the Left Preview) */}
      <div className="px-3.5 py-2.5 border-b border-blue-100/80 bg-[#F9FBFF] shrink-0 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Palette className="w-3.5 h-3.5 text-blue-600" />
            Theme Color
          </span>
          <div className="flex items-center gap-1.5">
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => updateField('accentColor', color)}
                className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform ${
                  (templateData.accentColor || '#0066CC') === color
                    ? 'border-slate-900 scale-110'
                    : 'border-white shadow-xs'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
            <input
              type="color"
              value={templateData.accentColor || '#0066CC'}
              onChange={(e) => updateField('accentColor', e.target.value || '#0066CC')}
              className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
              title="Custom theme color"
            />
          </div>
        </div>
        <p className="text-[11px] text-slate-500 leading-snug">
          Click any heading, paragraph, or word on the left preview to style Font, Size, Color &amp; Bold directly.
        </p>
      </div>

      {/* Quick Shortcut Pills + Full 17-Page Selector */}
      <div className="p-2.5 border-b border-blue-100/80 bg-[#F4F8FF] shrink-0 space-y-2">
        <div className="grid grid-cols-4 gap-1 bg-blue-100/60 p-1 rounded-xl">
          {QUICK_TABS.map((tab) => {
            const active = currentSection.id === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentIdx <= 0}
            onClick={() => onTabChange(EDITOR_SECTIONS[currentIdx - 1].id)}
            className="p-1.5 rounded-lg border border-blue-200 bg-white text-slate-700 hover:bg-blue-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            title="Previous page group"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <select
            value={currentSection.id}
            onChange={(e) => onTabChange(e.target.value)}
            className="flex-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {EDITOR_SECTIONS.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={currentIdx >= EDITOR_SECTIONS.length - 1}
            onClick={() => onTabChange(EDITOR_SECTIONS[currentIdx + 1].id)}
            className="p-1.5 rounded-lg border border-blue-200 bg-white text-slate-700 hover:bg-blue-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            title="Next page group"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Clean Scrollable Editor Fields */}
      <div className="p-4 overflow-y-auto space-y-3.5 text-sm flex-1">
        {/* ==================== 1. COVER HERO (PAGE 1) ==================== */}
        {currentSection.id === 'cover' && (
          <div className="space-y-3.5" onFocus={() => onFieldFocus?.('cover')}>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Saved Portfolio Name (Internal)
              </label>
              <input
                type="text"
                value={portfolioTitle}
                onChange={(e) => {
                  const val = e.target.value;
                  setPortfolioTitle(val);
                  if (TITLE_INVALID_CHARS_REGEX.test(val)) {
                    setTitleHint(validateProjectTitle(val, 'Portfolio title', 140) || '');
                  } else if (titleHint) {
                    setTitleHint(validateProjectTitle(val, 'Portfolio title', 140) || '');
                  }
                }}
                onBlur={() => {
                  if (portfolioTitle.trim()) {
                    setTitleHint(validateProjectTitle(portfolioTitle, 'Portfolio title', 140) || '');
                  } else {
                    setTitleHint('');
                  }
                }}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-medium ${
                  titleHint ? 'border-red-400 bg-red-50/30' : 'border-slate-200'
                }`}
              />
              {titleHint && (
                <p className="mt-1 text-[11px] font-medium text-red-600">{titleHint}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <FieldLabel label="Cover Heading" value={templateData.coverTitle} />
                <input
                  type="text"
                  value={plain(templateData.coverTitle)}
                  onChange={(e) => updateField('coverTitle', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <FieldLabel label="Company Name" value={templateData.companyName} />
                <input
                  type="text"
                  value={plain(templateData.companyName)}
                  onChange={(e) => updateField('companyName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <FieldLabel label="Cover Tagline (Subtitle)" value={templateData.coverSubtitle} />
              <input
                type="text"
                value={plain(templateData.coverSubtitle)}
                onChange={(e) => updateField('coverSubtitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <FieldLabel label="Footer Portfolio Label" value={templateData.portfolioFooterLabel} />
              <input
                type="text"
                value={plain(templateData.portfolioFooterLabel)}
                onChange={(e) => updateField('portfolioFooterLabel', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Cover 4 Stat Boxes
              </label>
              <div className="space-y-1.5">
                {(templateData.stats || []).map((stat, idx) => (
                  <div key={idx} className="grid grid-cols-[85px_1fr] gap-2">
                    <input
                      type="text"
                      value={plain(stat.value)}
                      onChange={(e) => updateListItem('stats', idx, 'value', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={plain(stat.label)}
                      onChange={(e) => updateListItem('stats', idx, 'label', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-800">Company Contact Info</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={plain(templateData.companyPhone)}
                  onChange={(e) => updateField('companyPhone', e.target.value)}
                  placeholder="Phone"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={plain(templateData.companyEmail)}
                  onChange={(e) => updateField('companyEmail', e.target.value)}
                  placeholder="Email"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <input
                type="text"
                value={plain(templateData.companyWebsite)}
                onChange={(e) => updateField('companyWebsite', e.target.value)}
                placeholder="Website"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={plain(templateData.companyLocation)}
                onChange={(e) => updateField('companyLocation', e.target.value)}
                placeholder="Office Address"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
          </div>
        )}

        {/* ==================== 2. EXECUTIVE SUMMARY (PAGE 2) ==================== */}
        {currentSection.id === 'summary' && (
          <div className="space-y-3.5" onFocus={() => onFieldFocus?.('summary')}>
            <div>
              <FieldLabel label="Page 2 Heading" value={templateData.aboutTitle} />
              <input
                type="text"
                value={plain(templateData.aboutTitle)}
                onChange={(e) => updateField('aboutTitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <FieldLabel label="Intro Paragraph 1" value={templateData.aboutDescription} />
              <textarea
                rows={3}
                value={plain(templateData.aboutDescription, true)}
                onChange={(e) => updateField('aboutDescription', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <FieldLabel
                label="Intro Paragraph 2 (Founder & Team)"
                value={templateData.aboutSecondaryDescription}
              />
              <textarea
                rows={3}
                value={plain(templateData.aboutSecondaryDescription, true)}
                onChange={(e) => updateField('aboutSecondaryDescription', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <FieldLabel label="Mission Heading & Text" value={templateData.missionDescription} />
              <input
                type="text"
                value={plain(templateData.missionTitle)}
                onChange={(e) => updateField('missionTitle', e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs mb-1.5 font-semibold"
              />
              <textarea
                rows={3}
                value={plain(templateData.missionDescription, true)}
                onChange={(e) => updateField('missionDescription', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                3 Summary Blue Cards
              </label>
              <div className="space-y-1.5">
                {(templateData.summaryStats || []).map((st, idx) => (
                  <div key={idx} className="grid grid-cols-[80px_1fr] gap-2">
                    <input
                      type="text"
                      value={plain(st.value)}
                      onChange={(e) => updateListItem('summaryStats', idx, 'value', e.target.value)}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={plain(st.label)}
                      onChange={(e) => updateListItem('summaryStats', idx, 'label', e.target.value)}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Key Achievements (1 bullet per line)
              </label>
              <textarea
                rows={5}
                value={(templateData.achievements || []).map((x) => plain(x)).join('\n')}
                onChange={(e) => updateField('achievements', parseLines(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        )}

        {/* ==================== 3. TECHNOLOGY STACK (PAGE 3) ==================== */}
        {currentSection.id === 'tech' && (
          <div className="space-y-3.5" onFocus={() => onFieldFocus?.('tech')}>
            <div>
              <FieldLabel label="Page 3 Heading" value={templateData.techStackTitle} />
              <input
                type="text"
                value={plain(templateData.techStackTitle)}
                onChange={(e) => updateField('techStackTitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <FieldLabel label="Intro Line" value={templateData.techStackSubtitle} />
              <textarea
                rows={2}
                value={plain(templateData.techStackSubtitle, true)}
                onChange={(e) => updateField('techStackSubtitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            {(templateData.techGroups || []).map((grp, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <input
                  type="text"
                  value={plain(grp.category)}
                  onChange={(e) => updateListItem('techGroups', idx, 'category', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                />
                <textarea
                  rows={2}
                  value={(grp.items || []).map((x) => plain(x)).join(', ')}
                  onChange={(e) =>
                    updateListItem('techGroups', idx, 'items', parseCommaList(e.target.value))
                  }
                  placeholder="Comma-separated technologies"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Specialized Skills (1 bullet per line)
              </label>
              <textarea
                rows={5}
                value={(templateData.specializedSkills || []).map((x) => plain(x)).join('\n')}
                onChange={(e) => updateField('specializedSkills', parseLines(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>
        )}

        {/* ==================== 4. SERVICE OFFERINGS (PAGE 4) ==================== */}
        {currentSection.id === 'services' && (
          <div className="space-y-3" onFocus={() => onFieldFocus?.('services')}>
            <div>
              <FieldLabel label="Page 4 Heading" value={templateData.servicesTitle} />
              <input
                type="text"
                value={plain(templateData.servicesTitle)}
                onChange={(e) => updateField('servicesTitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            {(templateData.services || []).map((srv, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-[#F7FAFF] border border-blue-100 space-y-1.5">
                <input
                  type="text"
                  value={plain(srv.title)}
                  onChange={(e) => updateListItem('services', idx, 'title', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                />
                <textarea
                  rows={3}
                  value={(srv.bullets || []).map((x) => plain(x)).join('\n')}
                  onChange={(e) =>
                    updateListItem('services', idx, 'bullets', parseLines(e.target.value))
                  }
                  placeholder="1 bullet per line"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
                />
                <input
                  type="text"
                  value={plain(srv.techNote)}
                  onChange={(e) => updateListItem('services', idx, 'techNote', e.target.value)}
                  placeholder="Tech: ..."
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold"
                />
              </div>
            ))}
          </div>
        )}

        {/* ==================== 5. FEATURED PROJECTS (PAGES 5+) ==================== */}
        {currentSection.id === 'projects' && (
          <div className="space-y-4" onFocus={() => onFieldFocus?.('projects')}>
            <div className="p-3 rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#F3F4FF] border border-blue-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-900">
                  Category Project Count
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDisplayCountText(
                      totalProjectsInCategory > 0 ? `${totalProjectsInCategory}+` : '0'
                    )
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Sync ({totalProjectsInCategory}+)
                </button>
              </div>
              <input
                type="text"
                value={displayCountText}
                onChange={(e) => setDisplayCountText(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg border border-blue-200 bg-white text-xs font-bold text-blue-900"
              />
            </div>

            <div>
              <FieldLabel label="Page 5 Heading" value={templateData.page3Heading} />
              <input
                type="text"
                value={plain(templateData.page3Heading)}
                onChange={(e) => updateField('page3Heading', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label className="text-xs font-bold text-slate-800">
                  Selected Projects ({selectedProjectIds.length} / {allCategoryProjects.length})
                </label>
                <select
                  value={featuredLimit}
                  onChange={(e) => onLimitChange(Number(e.target.value))}
                  className="px-2 py-1 rounded-lg border border-blue-200 text-xs font-semibold text-blue-700 bg-blue-50/60"
                >
                  <option value={4}>Default 4 (14 Pages)</option>
                  <option value={5}>Top 5 (15 Pages)</option>
                  <option value={8}>Top 8 (18 Pages)</option>
                  <option value={allCategoryProjects.length || 15}>Show All</option>
                </select>
              </div>

              <div className="relative mb-2">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  placeholder="Search project to select..."
                  className="w-full pl-8 pr-8 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                {projectSearch && (
                  <button
                    type="button"
                    onClick={() => setProjectSearch('')}
                    title="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
                {allCategoryProjects.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                    No projects in this category yet.
                  </div>
                ) : filteredCategoryProjects.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                    No matching projects found.
                  </div>
                ) : (
                  paginatedCategoryProjects.map((proj) => {
                    const checked = selectedProjectIds.includes(proj._id);
                    return (
                      <button
                        key={proj._id}
                        type="button"
                        onClick={() => onToggleProject(proj._id)}
                        className={`w-full flex items-start gap-2 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          checked
                            ? 'bg-gradient-to-r from-[#EFF6FF] to-[#F3F4FF] text-slate-900 border-blue-200'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold truncate">{plain(proj.title)}</div>
                          <div className={`text-[10px] ${checked ? 'text-blue-700' : 'text-slate-500'}`}>
                            {proj.isFeatured ? '★ Featured Priority' : 'Standard Project'}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <Pagination
                compact
                currentPage={projectPage}
                totalPages={projectTotalPages}
                totalItems={projectTotalItems}
                pageSize={projectPageSize}
                onPageChange={setProjectPage}
                itemLabel="projects"
              />
            </div>
          </div>
        )}

        {/* ==================== 6. TESTIMONIALS (PAGES 9–10) ==================== */}
        {currentSection.id === 'reviews' && (
          <div className="space-y-3.5" onFocus={() => onFieldFocus?.('reviews')}>
            <div>
              <FieldLabel label="Testimonials Heading" value={templateData.testimonialsTitle} />
              <input
                type="text"
                value={plain(templateData.testimonialsTitle)}
                onChange={(e) => updateField('testimonialsTitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <FieldLabel label="Intro Subtitle" value={templateData.testimonialsSubtitle} />
              <textarea
                rows={2}
                value={plain(templateData.testimonialsSubtitle, true)}
                onChange={(e) => updateField('testimonialsSubtitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bold text-slate-900">
                Reviews ({(templateData.testimonials || []).length})
              </span>
              <button
                type="button"
                onClick={addTestimonial}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Review
              </button>
            </div>
            <div className="space-y-2.5">
              {(templateData.testimonials || []).map((rev, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={plain(rev.author)}
                      onChange={(e) => updateListItem('testimonials', idx, 'author', e.target.value)}
                      className="flex-1 px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => removeTestimonial(idx)}
                      className="p-1 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={plain(rev.quote, true)}
                    onChange={(e) => updateListItem('testimonials', idx, 'quote', e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                  />
                  <div className="grid grid-cols-[60px_1fr] gap-1.5">
                    <select
                      value={rev.rating || '5'}
                      onChange={(e) => updateListItem('testimonials', idx, 'rating', e.target.value)}
                      className="px-1.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                    >
                      <option value="5">5★</option>
                      <option value="4.5">4.5★</option>
                      <option value="4">4★</option>
                    </select>
                    <input
                      type="text"
                      value={plain(rev.meta)}
                      onChange={(e) => updateListItem('testimonials', idx, 'meta', e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 7. WHY CHOOSE & WORK ENV ==================== */}
        {currentSection.id === 'why' && (
          <div className="space-y-3.5" onFocus={() => onFieldFocus?.('why')}>
            <div>
              <FieldLabel label="Why Choose Heading" value={templateData.whyChooseTitle} />
              <input
                type="text"
                value={plain(templateData.whyChooseTitle)}
                onChange={(e) => updateField('whyChooseTitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                3 Blue Cards
              </label>
              <div className="space-y-1.5">
                {(templateData.whyChooseStats || []).map((st, idx) => (
                  <div key={idx} className="grid grid-cols-[80px_1fr] gap-2">
                    <input
                      type="text"
                      value={plain(st.value)}
                      onChange={(e) => updateListItem('whyChooseStats', idx, 'value', e.target.value)}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={plain(st.label)}
                      onChange={(e) => updateListItem('whyChooseStats', idx, 'label', e.target.value)}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
            {(templateData.whyChoosePillars || []).map((pil, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <input
                  type="text"
                  value={plain(pil.title)}
                  onChange={(e) => updateListItem('whyChoosePillars', idx, 'title', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                />
                <textarea
                  rows={3}
                  value={(pil.bullets || []).map((x) => plain(x)).join('\n')}
                  onChange={(e) =>
                    updateListItem('whyChoosePillars', idx, 'bullets', parseLines(e.target.value))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px]"
                />
              </div>
            ))}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                Work Environment
              </label>
              <input
                type="text"
                value={plain(templateData.workEnvironmentTitle)}
                onChange={(e) => updateField('workEnvironmentTitle', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
              />
              <input
                type="text"
                value={plain(templateData.workEnvironmentSubtitle)}
                onChange={(e) => updateField('workEnvironmentSubtitle', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              <textarea
                rows={4}
                value={(templateData.workEnvironmentPoints || []).map((x) => plain(x)).join('\n')}
                onChange={(e) => updateField('workEnvironmentPoints', parseLines(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
          </div>
        )}

        {/* ==================== 8. INDUSTRIES & CLIENTS ==================== */}
        {currentSection.id === 'industries' && (
          <div className="space-y-3.5" onFocus={() => onFieldFocus?.('industries')}>
            <div>
              <FieldLabel label="Industries Heading" value={templateData.industriesTitle} />
              <input
                type="text"
                value={plain(templateData.industriesTitle)}
                onChange={(e) => updateField('industriesTitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            {(templateData.industries || []).map((ind, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <input
                  type="text"
                  value={plain(ind.title)}
                  onChange={(e) => updateListItem('industries', idx, 'title', e.target.value)}
                  className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                />
                <textarea
                  rows={2}
                  value={plain(ind.description, true)}
                  onChange={(e) => updateListItem('industries', idx, 'description', e.target.value)}
                  className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                />
              </div>
            ))}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                Featured Client Highlights
              </label>
              <input
                type="text"
                value={plain(templateData.featuredClientsTitle)}
                onChange={(e) => updateField('featuredClientsTitle', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
              />
              <textarea
                rows={5}
                value={(templateData.featuredClientsByIndustry || []).map((x) => plain(x)).join('\n')}
                onChange={(e) => updateField('featuredClientsByIndustry', parseLines(e.target.value))}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>
          </div>
        )}

        {/* ==================== 9. CTA, WHAT TO EXPECT & BACK COVER ==================== */}
        {currentSection.id === 'cta' && (
          <div className="space-y-3.5" onFocus={() => onFieldFocus?.('cta')}>
            <div className="text-xs font-bold text-slate-800">Solution CTA</div>
            <input
              type="text"
              value={plain(templateData.closingTitle)}
              onChange={(e) => updateField('closingTitle', e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
            />
            <textarea
              rows={3}
              value={plain(templateData.closingSubtitle, true)}
              onChange={(e) => updateField('closingSubtitle', e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={plain(templateData.ctaBoxTitle)}
              onChange={(e) => updateField('ctaBoxTitle', e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
            <textarea
              rows={2}
              value={plain(templateData.ctaBoxSubtitle, true)}
              onChange={(e) => updateField('ctaBoxSubtitle', e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
            />
            <input
              type="text"
              value={plain(templateData.freelancerUrl)}
              onChange={(e) => updateField('freelancerUrl', e.target.value)}
              placeholder="Freelancer URL"
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
            />

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-800">What to Expect &amp; Mission</div>
              {(templateData.whatToExpectSteps || []).map((st, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                  <input
                    type="text"
                    value={plain(st.title)}
                    onChange={(e) => updateListItem('whatToExpectSteps', idx, 'title', e.target.value)}
                    className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={plain(st.description)}
                    onChange={(e) => updateListItem('whatToExpectSteps', idx, 'description', e.target.value)}
                    className="w-full px-2 py-1 rounded border border-slate-200 bg-white text-[11px]"
                  />
                </div>
              ))}
              <textarea
                rows={4}
                value={(templateData.whyReachOutPoints || []).map((x) => plain(x)).join('\n')}
                onChange={(e) => updateField('whyReachOutPoints', parseLines(e.target.value))}
                placeholder="Why Reach Out bullets"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={plain(templateData.missionBannerTitle)}
                onChange={(e) => updateField('missionBannerTitle', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
              />
              <textarea
                rows={2}
                value={plain(templateData.missionBannerText, true)}
                onChange={(e) => updateField('missionBannerText', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={plain(templateData.missionBannerCta)}
                onChange={(e) => updateField('missionBannerCta', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="text-xs font-bold text-slate-800">Back Cover</div>
              <input
                type="text"
                value={plain(templateData.backCoverTagline)}
                onChange={(e) => updateField('backCoverTagline', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={plain(templateData.backCoverClosing)}
                onChange={(e) => updateField('backCoverClosing', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={plain(templateData.backCoverLocation)}
                onChange={(e) => updateField('backCoverLocation', e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
              />
              {(templateData.backCoverStats || []).map((st, idx) => (
                <div key={idx} className="grid grid-cols-[85px_1fr] gap-2">
                  <input
                    type="text"
                    value={plain(st.value)}
                    onChange={(e) => updateListItem('backCoverStats', idx, 'value', e.target.value)}
                    className="px-2 py-1 rounded border border-slate-200 text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={plain(st.label)}
                    onChange={(e) => updateListItem('backCoverStats', idx, 'label', e.target.value)}
                    className="px-2 py-1 rounded border border-slate-200 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
