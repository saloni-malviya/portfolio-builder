import { useEffect, useRef } from 'react';
import { PlayCircle, Globe, Mail, Phone, MapPin, Pencil, Award, ExternalLink, Github } from 'lucide-react';
import { resolveAssetUrl } from '../utils/url';

const chunkProjects = (projects, firstPageCount = 3, perPageCount = 3) => {
  if (!projects || projects.length === 0) return [[]];
  const pages = [];
  pages.push(projects.slice(0, firstPageCount));
  let idx = firstPageCount;
  while (idx < projects.length) {
    pages.push(projects.slice(idx, idx + perPageCount));
    idx += perPageCount;
  }
  return pages;
};

const getProjectImageUrls = (project) => {
  if (!project) return [];
  if (Array.isArray(project.images) && project.images.length > 0) {
    return project.images.map((item) => (typeof item === 'string' ? item : item.url)).filter(Boolean);
  }
  if (project.imageUrl) return [project.imageUrl];
  return [];
};

function EditableRegion({ editMode, label, onEdit, className = '', children }) {
  if (!editMode) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onEdit?.();
      }}
      title={`Click to edit ${label}`}
      className={`group relative rounded-lg transition-all cursor-pointer hover:ring-2 hover:ring-indigo-500/60 hover:bg-indigo-50/20 ${className}`}
    >
      <span className="no-print opacity-0 group-hover:opacity-100 transition-opacity absolute -top-2.5 right-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-semibold shadow-sm pointer-events-none">
        <Pencil className="w-2.5 h-2.5" />
        Edit {label}
      </span>
      {children}
    </div>
  );
}

/**
 * Isolated A4 multi-page corporate template component.
 * When Sir gives the final company HTML/CSS template, only this file needs updating
 * and Live Preview, Default Template, and PDF Export all update automatically.
 */
export default function PortfolioTemplate({
  clientName = '',
  categoryName = 'Category',
  displayCountText = '0',
  totalProjectsInCategory = 0,
  selectedProjects = [],
  templateData,
  editMode = false,
  onSelectSection,
  scrollTarget = null,
  scrollContainerRef = null,
}) {
  const page1Ref = useRef(null);
  const page2Ref = useRef(null);
  const page3Ref = useRef(null);

  useEffect(() => {
    if (!scrollTarget?.tab) return;
    const refMap = {
      page1: page1Ref,
      page2: page2Ref,
      page3: page3Ref,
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

  const accent = templateData.accentColor || '#4F46E5';
  const projectPages = chunkProjects(selectedProjects, 3, 3);
  const totalPagesCount = 2 + projectPages.length;

  return (
    <div className="w-full" data-pdf-ready="true">
      {/* ==================== PAGE 1: COVER & OVERVIEW ==================== */}
      <section ref={page1Ref} className="a4-page scroll-mt-24 p-10">
        <div
          className="absolute top-0 left-0 right-0 h-1.5"
          style={{ backgroundColor: accent }}
        />

        <div>
          <EditableRegion
            editMode={editMode}
            label="Brand Header"
            onEdit={() => onSelectSection?.('page1', 'companyName')}
            className="flex items-start justify-between border-b border-slate-200 pb-4"
          >
            <div>
              <div className="text-2xl font-extrabold tracking-tight" style={{ color: accent }}>
                {templateData.companyName}
              </div>
              <div className="text-xs font-medium text-slate-500 mt-0.5">
                {templateData.companyTagline}
              </div>
            </div>
            <div className="text-right text-xs text-slate-500">
              <div className="font-semibold text-slate-700">{categoryName} Portfolio</div>
              <div>{new Date().getFullYear()} Edition</div>
            </div>
          </EditableRegion>

          <EditableRegion
            editMode={editMode}
            label="Cover Title & Intro"
            onEdit={() => onSelectSection?.('page1', 'coverTitle')}
            className="mt-7"
          >
            {templateData.coverBadge && (
              <span
                className="inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase mb-3"
                style={{ backgroundColor: `${accent}15`, color: accent }}
              >
                {templateData.coverBadge}
              </span>
            )}
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-[1.15] tracking-tight">
              {templateData.coverTitle}
            </h1>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-2xl">
              {templateData.coverSubtitle}
            </p>
          </EditableRegion>

          <EditableRegion
            editMode={editMode}
            label="Client Details"
            onEdit={() => onSelectSection?.('page1', 'clientName')}
            className="mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200"
          >
            <div className="text-xs text-slate-600">
              {clientName ? (
                <>
                  Prepared exclusively for{' '}
                  <span className="font-bold text-slate-900">{clientName}</span>
                </>
              ) : (
                'Tailored Company Capability Showcase'
              )}
            </div>
            <span
              className="px-2.5 py-0.5 rounded-md text-xs font-semibold text-white"
              style={{ backgroundColor: accent }}
            >
              Domain: {categoryName}
            </span>
          </EditableRegion>

          <EditableRegion
            editMode={editMode}
            label="Cover Image"
            onEdit={() => onSelectSection?.('page1', 'coverImageUrl')}
            className="mt-5"
          >
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-56">
              <img
                src={resolveAssetUrl(templateData.coverImageUrl)}
                alt="Portfolio Cover"
                className="w-full h-full object-cover"
              />
            </div>
          </EditableRegion>

          <EditableRegion
            editMode={editMode}
            label="Company Stats"
            onEdit={() => onSelectSection?.('page1', 'stats')}
            className="mt-5 grid grid-cols-4 gap-3"
          >
            {(templateData.stats || []).map((stat, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center"
              >
                <div className="text-xl font-extrabold" style={{ color: accent }}>
                  {stat.value}
                </div>
                <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </EditableRegion>
        </div>

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-4">
            {templateData.companyEmail && (
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3 h-3" /> {templateData.companyEmail}
              </span>
            )}
            {templateData.companyPhone && (
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3 h-3" /> {templateData.companyPhone}
              </span>
            )}
          </div>
          <span>Page 1 of {totalPagesCount}</span>
        </div>
      </section>

      {/* ==================== PAGE 2: COMPANY OVERVIEW & DESIGNING ==================== */}
      <section ref={page2Ref} className="a4-page scroll-mt-24 p-10">
        <div
          className="absolute top-0 left-0 right-0 h-1.5"
          style={{ backgroundColor: accent }}
        />

        <div>
          <EditableRegion
            editMode={editMode}
            label="About Company"
            onEdit={() => onSelectSection?.('page2', 'aboutTitle')}
          >
            <span
              className="inline-block px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase mb-2.5"
              style={{ backgroundColor: `${accent}15`, color: accent }}
            >
              Company Overview & Methodology
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {templateData.aboutTitle}
            </h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {templateData.aboutDescription}
            </p>
          </EditableRegion>

          <EditableRegion
            editMode={editMode}
            label="Overview Image"
            onEdit={() => onSelectSection?.('page2', 'aboutImageUrl')}
            className="mt-5"
          >
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-48">
              <img
                src={resolveAssetUrl(templateData.aboutImageUrl)}
                alt="Company Capabilities"
                className="w-full h-full object-cover"
              />
            </div>
          </EditableRegion>

          <EditableRegion
            editMode={editMode}
            label="Services & Capabilities"
            onEdit={() => onSelectSection?.('page2', 'services')}
            className="mt-5"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Core Engineering Pillars
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              {(templateData.services || []).map((srv, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200"
                  style={{ borderLeftWidth: '4px', borderLeftColor: accent }}
                >
                  <div className="text-sm font-bold text-slate-900">{srv.title}</div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {srv.description}
                  </p>
                </div>
              ))}
            </div>
          </EditableRegion>
        </div>

        <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-4">
            {templateData.companyWebsite && (
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3 h-3" /> {templateData.companyWebsite}
              </span>
            )}
            {templateData.companyLocation && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {templateData.companyLocation}
              </span>
            )}
          </div>
          <span>Page 2 of {totalPagesCount}</span>
        </div>
      </section>

      {/* ==================== PAGE 3+: DYNAMIC COUNT + COMPACT FIXED-HEIGHT PROJECT CARDS ==================== */}
      {projectPages.map((pageProjects, pageIndex) => {
        const isFirstProjectPage = pageIndex === 0;
        const isLastProjectPage = pageIndex === projectPages.length - 1;
        const pageNumber = 3 + pageIndex;
        const startNumber = pageIndex === 0 ? 1 : 4 + (pageIndex - 1) * 3;

        return (
          <section
            key={pageIndex}
            ref={isFirstProjectPage ? page3Ref : undefined}
            className="a4-page scroll-mt-24 px-10 py-8"
          >
            <div
              className="absolute top-0 left-0 right-0 h-1.5"
              style={{ backgroundColor: accent }}
            />

            <div>
              {isFirstProjectPage ? (
                <>
                  <EditableRegion
                    editMode={editMode}
                    label="Project Count Banner"
                    onEdit={() => onSelectSection?.('page3', 'displayCountText')}
                    className="rounded-xl shadow-xs"
                  >
                    <div
                      className="w-full rounded-xl px-5 py-4 text-white flex items-center justify-between gap-4"
                      style={{ backgroundColor: accent }}
                    >
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/85">
                          <Award className="w-3.5 h-3.5" />
                          {categoryName} Track Record
                        </div>
                        <div className="text-lg font-bold mt-0.5">{templateData.countLabel}</div>
                        <div className="text-xs text-white/85 mt-0.5">
                          {selectedProjects.length > 0
                            ? `Showing Top ${selectedProjects.length} curated showcase${
                                totalProjectsInCategory > selectedProjects.length
                                  ? ` out of ${totalProjectsInCategory} builds`
                                  : ''
                              }`
                            : 'Dynamic category projects appear here when generating'}
                        </div>
                      </div>
                      <div className="text-right shrink-0 bg-white/15 px-4 py-2.5 rounded-lg border border-white/25">
                        <div className="text-3xl font-black leading-none">{displayCountText}</div>
                        <div className="text-[10px] uppercase tracking-wider text-white/85 mt-1 font-semibold">
                          Total Builds
                        </div>
                      </div>
                    </div>
                  </EditableRegion>

                  <EditableRegion
                    editMode={editMode}
                    label="Projects Section Heading"
                    onEdit={() => onSelectSection?.('page3', 'page3Heading')}
                    className="mt-3 mb-3"
                  >
                    <h2 className="text-xl font-extrabold text-slate-900">
                      {templateData.page3Heading}
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {templateData.page3Subheading}
                    </p>
                  </EditableRegion>
                </>
              ) : (
                <div className="mb-3 pb-2 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: accent }}>
                      {categoryName} Showcase (Continued)
                    </div>
                    <h2 className="text-base font-bold text-slate-900">
                      {templateData.page3Heading}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {displayCountText} {categoryName} Projects
                  </span>
                </div>
              )}

              {pageProjects.length === 0 ? (
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-10 text-center text-slate-500 text-xs">
                  Project showcase cards for the selected category will appear in this section.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {pageProjects.map((project, idx) => {
                    const displayIdx = String(startNumber + idx).padStart(2, '0');
                    const imgUrls = getProjectImageUrls(project);
                    const primaryImg = imgUrls[0] || '';
                    const extraThumbs = imgUrls.slice(1, 3);

                    const cardHeightClass = isFirstProjectPage
                      ? isLastProjectPage
                        ? 'h-[252px]'
                        : 'h-[276px]'
                      : 'h-[264px]';

                    return (
                      <div
                        key={project.projectId || project._id || idx}
                        className={`avoid-break grid grid-cols-[215px_1fr] gap-4 p-4 rounded-xl border border-slate-200 bg-white overflow-hidden ${cardHeightClass}`}
                      >
                        <div className="flex flex-col gap-2 h-full min-h-0">
                          <div className="flex-1 min-h-0 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                            {primaryImg && (
                              <img
                                src={resolveAssetUrl(primaryImg)}
                                alt={project.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          {extraThumbs.length > 0 && (
                            <div className="grid grid-cols-2 gap-1.5 h-[56px] shrink-0">
                              {extraThumbs.map((thumb, tIdx) => (
                                <img
                                  key={tIdx}
                                  src={resolveAssetUrl(thumb)}
                                  alt=""
                                  className="w-full h-full object-cover rounded border border-slate-200"
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col justify-between min-w-0 h-full overflow-hidden">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="text-[11px] font-bold uppercase tracking-wider"
                                style={{ color: accent }}
                              >
                                Project {displayIdx} · {categoryName}
                              </span>
                            </div>

                            <h3 className="text-base font-bold text-slate-900 mt-1 leading-snug line-clamp-2">
                              {project.title}
                            </h3>

                            <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-5">
                              {project.description}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1.5 overflow-hidden max-h-6">
                              {(project.techStack || []).slice(0, 5).map((tech, tIdx) => (
                                <span
                                  key={tIdx}
                                  className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              {project.liveLink && (
                                <a
                                  href={project.liveLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  Live
                                </a>
                              )}
                              {project.githubLink && (
                                <a
                                  href={project.githubLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:underline"
                                >
                                  <Github className="w-3 h-3" />
                                  GitHub
                                </a>
                              )}
                              {project.youtubeLink && (
                                <a
                                  href={project.youtubeLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline"
                                >
                                  <PlayCircle className="w-3.5 h-3.5" />
                                  Demo
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {isLastProjectPage && (
                <EditableRegion
                  editMode={editMode}
                  label="Closing CTA"
                  onEdit={() => onSelectSection?.('page3', 'closingTitle')}
                  className="mt-3 p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-bold">{templateData.closingTitle}</div>
                    <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
                      {templateData.closingSubtitle}
                    </p>
                  </div>
                  <div className="text-right text-xs shrink-0">
                    <div className="font-semibold text-white">{templateData.companyEmail}</div>
                    <div className="text-slate-300">{templateData.companyPhone}</div>
                  </div>
                </EditableRegion>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
              <span>{templateData.companyName} · Confidential Client Portfolio</span>
              <span>Page {pageNumber} of {totalPagesCount}</span>
            </div>
          </section>
        );
      })}
    </div>
  );
}
