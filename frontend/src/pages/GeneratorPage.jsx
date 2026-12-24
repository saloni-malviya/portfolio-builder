import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Pencil,
  Save,
  FileDown,
  Sparkles,
  PanelRightClose,
  PanelRightOpen,
  Link2,
  Check,
  ExternalLink,
  ArrowLeft,
  Eye,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi, portfolioApi, projectApi, templateApi } from '../api/services';
import PortfolioTemplate from '../components/PortfolioTemplate';
import ResponsiveA4Preview from '../components/ResponsiveA4Preview';
import TemplateEditorSidebar from '../components/TemplateEditorSidebar';
import { RichTextProvider, RichTextToolbar } from '../components/RichTextEditor';
import { getPublicShareUrl } from '../utils/url';
import {
  validateEmailAddress,
  validatePhoneNumber,
  validateProjectTitle,
  validateReadableText,
} from '../utils/validation';

export default function GeneratorPage() {
  const { id: portfolioId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [portfolioTitle, setPortfolioTitle] = useState('');
  const [totalProjectsInCategory, setTotalProjectsInCategory] = useState(0);
  const [displayCountText, setDisplayCountText] = useState('0');
  const [featuredLimit, setFeaturedLimit] = useState(5);
  const [allCategoryProjects, setAllCategoryProjects] = useState([]);
  const [selectedProjectIds, setSelectedProjectIds] = useState([]);
  const [projectEdits, setProjectEdits] = useState({});
  const [templateData, setTemplateData] = useState(null);
  const [savedPortfolio, setSavedPortfolio] = useState(null);

  const [editMode, setEditMode] = useState(true);
  const [activeTab, setActiveTab] = useState('cover');
  const [scrollTarget, setScrollTarget] = useState(null);
  const previewContainerRef = useRef(null);

  // Preview Step Modal state (opens when user clicks "Generate Portfolio")
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [saveAsCompanyDefault, setSaveAsCompanyDefault] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [generatingLink, setGeneratingLink] = useState(false);

  const triggerScrollToPage = (tab) => {
    setScrollTarget({ tab, seq: Date.now() });
  };

  const handleFieldFocus = (tab) => {
    if (window.innerWidth >= 1024 && scrollTarget?.tab !== tab) {
      triggerScrollToPage(tab);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    triggerScrollToPage(tab);
  };

  const loadDraftForCategory = async (catId, limit = 5) => {
    const draftRes = await portfolioApi.prepareDraft(catId, limit);
    const draft = draftRes.data;
    setSelectedCategoryId(catId);
    setTotalProjectsInCategory(draft.totalProjectsInCategory);
    setDisplayCountText(draft.displayCountText);
    setFeaturedLimit(draft.featuredLimit);
    setAllCategoryProjects(draft.allCategoryProjects || []);
    setSelectedProjectIds((draft.recommendedProjects || []).map((p) => p._id));
    setProjectEdits({});
    setTemplateData(draft.templateData);
    setPortfolioTitle(`${draft.category.name} Portfolio`);
    setSavedPortfolio(null);
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        const catRes = await categoryApi.getAll();
        const cats = catRes.data || [];
        setCategories(cats);

        if (portfolioId) {
          const portRes = await portfolioApi.getById(portfolioId);
          const p = portRes.data;
          const catId = p.category?._id || p.category;
          const allProjRes = await projectApi.getAll({ category: catId });
          setSelectedCategoryId(catId);
          setPortfolioTitle(p.portfolioTitle);
          setTotalProjectsInCategory(p.totalProjectsInCategory);
          setDisplayCountText(p.displayCountText);
          setFeaturedLimit(p.featuredLimit || 5);
          setAllCategoryProjects(allProjRes.data || []);
          setSelectedProjectIds(
            (p.selectedProjects || []).map((item) => String(item.projectId))
          );
          const loadedSnapshots = {};
          (p.selectedProjects || []).forEach((item) => {
            loadedSnapshots[String(item.projectId)] = item;
          });
          setProjectEdits(loadedSnapshots);
          setTemplateData(p.templateData);
          setSavedPortfolio(p);
        } else {
          const requestedCatId = searchParams.get('categoryId');
          const initialCat =
            cats.find((c) => c._id === requestedCatId) ||
            cats.find((c) => c.projectCount > 0) ||
            cats[0];
          if (initialCat) {
            await loadDraftForCategory(initialCat._id, 5);
          }
        }
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [portfolioId]);

  const handleCategoryChange = async (catId) => {
    if (!catId) return;
    try {
      if (portfolioId) {
        navigate(`/generator?categoryId=${catId}`);
      } else {
        await loadDraftForCategory(catId, featuredLimit);
        toast.success('Category loaded');
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleLimitChange = (nextLimit) => {
    setFeaturedLimit(nextLimit);
    setSelectedProjectIds(allCategoryProjects.slice(0, nextLimit).map((p) => p._id));
  };

  const handleToggleProject = (projId) => {
    setSelectedProjectIds((prev) =>
      prev.includes(projId)
        ? prev.filter((id) => id !== projId)
        : [...prev, projId]
    );
  };

  const selectedProjects = useMemo(() => {
    const map = new Map(allCategoryProjects.map((p) => [String(p._id), p]));
    return selectedProjectIds
      .map((id) => {
        const sid = String(id);
        const base = map.get(sid);
        const edit = projectEdits[sid];
        if (!base && !edit) return null;
        return { ...(base || {}), ...(edit || {}), _id: base?._id || sid, projectId: sid };
      })
      .filter(Boolean);
  }, [allCategoryProjects, selectedProjectIds, projectEdits]);

  const currentCategoryName = useMemo(() => {
    const found = categories.find((c) => c._id === selectedCategoryId);
    return found?.name || 'Portfolio';
  }, [categories, selectedCategoryId]);

  const handleSelectSection = (tabName, { scroll = false } = {}) => {
    setEditMode(true);
    setActiveTab(tabName);
    if (scroll) {
      triggerScrollToPage(tabName);
    }
  };

  const handleUpdateField = (key, value) => {
    setTemplateData((prev) => ({ ...prev, [key]: value }));
  };

  const handleUpdateListItem = (listKey, idx, key, value) => {
    setTemplateData((prev) => {
      const next = [...(prev[listKey] || [])];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, [listKey]: next };
    });
  };

  const handleUpdateArrayItem = (arrayKey, idx, value) => {
    setTemplateData((prev) => {
      const next = [...(prev[arrayKey] || [])];
      next[idx] = value;
      return { ...prev, [arrayKey]: next };
    });
  };

  const handleUpdateProjectField = (projId, key, value) => {
    const sid = String(projId);
    setProjectEdits((prev) => ({
      ...prev,
      [sid]: { ...(prev[sid] || {}), [key]: value },
    }));
  };

  const handleUpdateProjectArrayItem = (projId, arrayKey, idx, value) => {
    const sid = String(projId);
    const currentProj = selectedProjects.find((p) => String(p.projectId || p._id) === sid);
    const baseArr = [...(projectEdits[sid]?.[arrayKey] || currentProj?.[arrayKey] || [])];
    baseArr[idx] = value;
    setProjectEdits((prev) => ({
      ...prev,
      [sid]: { ...(prev[sid] || {}), [arrayKey]: baseArr },
    }));
  };

  const savePortfolioRecord = async () => {
    if (!selectedCategoryId) {
      toast.error('Please select a category first');
      return null;
    }
    if (selectedProjectIds.length === 0) {
      toast.error('Please select at least 1 project for the portfolio');
      return null;
    }

    const finalPortfolioTitle = portfolioTitle.trim() || `${currentCategoryName} Portfolio`;
    const validationError =
      validateProjectTitle(finalPortfolioTitle, 'Portfolio title', 140) ||
      validateReadableText(templateData?.companyName, 'Company name', { required: true, minLen: 2, maxLen: 200 }) ||
      validateReadableText(templateData?.coverTitle, 'Cover heading', { required: true, minLen: 2, maxLen: 200 }) ||
      validateReadableText(templateData?.aboutTitle, 'Executive Summary heading', { required: true, minLen: 2, maxLen: 200 }) ||
      (saveAsCompanyDefault
        ? validateReadableText(templateData?.aboutDescription, 'Executive Summary description', {
            required: true,
            minLen: 5,
            maxLen: 2500,
          })
        : null) ||
      validateReadableText(templateData?.page3Heading, 'Projects section heading', { required: true, minLen: 2, maxLen: 200 }) ||
      validateReadableText(templateData?.countLabel, 'Project count label', { required: true, minLen: 2, maxLen: 120 }) ||
      validateEmailAddress(templateData?.companyEmail, 'Company email') ||
      validatePhoneNumber(templateData?.companyPhone, 'Company phone');

    if (validationError) {
      toast.error(validationError);
      return null;
    }

    const payload = {
      portfolioTitle: finalPortfolioTitle,
      categoryId: selectedCategoryId,
      displayCountText: displayCountText.trim() || `${totalProjectsInCategory}+`,
      featuredLimit,
      selectedProjectIds,
      selectedProjects: selectedProjects.map((proj) => ({
        projectId: String(proj.projectId || proj._id),
        title: proj.title,
        highlights: proj.highlights || [],
        challenge: proj.challenge || '',
        solution: proj.solution || '',
        results: proj.results || [],
        clientQuote: proj.clientQuote || '',
        description: proj.description || '',
        techStack: proj.techStack || [],
        imageHeight: proj.imageHeight ?? null,
        imageFit: proj.imageFit === 'contain' ? 'contain' : 'cover',
      })),
      templateData,
    };

    let saved;
    if (portfolioId || savedPortfolio?._id) {
      const targetId = portfolioId || savedPortfolio._id;
      const res = await portfolioApi.update(targetId, payload);
      setSavedPortfolio(res.data);
      saved = res.data;
    } else {
      const res = await portfolioApi.create(payload);
      setSavedPortfolio(res.data);
      navigate(`/generator/${res.data._id}`, { replace: true });
      saved = res.data;
    }

    if (saveAsCompanyDefault && templateData) {
      const { _id, key, createdAt, updatedAt, ...cleanDefault } = templateData;
      await templateApi.updateDefault(cleanDefault);
      setSaveAsCompanyDefault(false);
      toast.success('Company Default Template updated for future portfolios!');
    }

    return saved;
  };

  const handleOpenGeneratePreview = () => {
    if (!selectedCategoryId || selectedProjectIds.length === 0) {
      toast.error('Please select a category and at least 1 project first');
      return;
    }
    setCopiedLink(false);
    setSaveAsCompanyDefault(false);
    setShowPreviewModal(true);
  };

  const handleSaveInsidePreview = async () => {
    setSaving(true);
    try {
      const saved = await savePortfolioRecord();
      if (saved) {
        toast.success('Portfolio saved to Saved Portfolios!');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateAndCopyPublicLink = async () => {
    setGeneratingLink(true);
    try {
      const saved = await savePortfolioRecord();
      if (!saved) return;
      const publicUrl = getPublicShareUrl(saved.shareId || saved._id);
      await navigator.clipboard.writeText(publicUrl);
      setCopiedLink(true);
      toast.success('Public share link generated & copied!');
    } catch (err) {
      toast.error(err.message || 'Could not generate link');
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const saved = await savePortfolioRecord();
      if (!saved?._id) return;

      const pdfUrl = portfolioApi.getPdfUrl(saved._id);
      const response = await fetch(pdfUrl);
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Failed to generate PDF');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${(saved.portfolioTitle || 'portfolio').replace(/[^a-z0-9-_]+/gi, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('PDF downloaded successfully!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const currentShareUrl = savedPortfolio
    ? getPublicShareUrl(savedPortfolio.shareId || savedPortfolio._id)
    : '';

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto p-6">
        <div className="h-14 bg-blue-100/70 rounded-xl animate-pulse mb-6" />
        <div className="h-[600px] bg-blue-100/50 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-4 lg:h-[calc(100vh-64px)] lg:overflow-hidden flex flex-col">
      {/* Light Clean Toolbar */}
      <div className="no-print shrink-0 bg-white rounded-2xl border border-blue-100 px-3 sm:px-4 py-3 mb-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs font-semibold text-slate-600 shrink-0">Category:</span>
            <select
              value={selectedCategoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="flex-1 sm:flex-initial px-3 py-2 rounded-xl border border-blue-200 text-xs sm:text-sm font-semibold bg-[#F7FAFF] text-slate-800 sm:min-w-[210px] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name} ({cat.projectCount} projects)
                </option>
              ))}
            </select>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-sky-50 text-blue-700 border border-sky-100 text-xs font-semibold hidden sm:inline">
            Top {selectedProjects.length} of {totalProjectsInCategory} projects
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setEditMode((prev) => !prev)}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              editMode
                ? 'bg-sky-50 text-blue-700 border-blue-200'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {editMode ? (
              <>
                <PanelRightClose className="w-3.5 h-3.5" />
                Template Edit: ON
              </>
            ) : (
              <>
                <PanelRightOpen className="w-3.5 h-3.5" />
                <Pencil className="w-3 h-3" />
                Template Edit
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleOpenGeneratePreview}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm shadow-blue-500/20 cursor-pointer transition-colors"
          >
            <Eye className="w-4 h-4" />
            Generate Portfolio
          </button>
        </div>
      </div>

      {/* Split Screen: Responsive A4 Preview (with Top Formatting Bar on Left) + Clean Side Panel */}
      {templateData ? (
        <RichTextProvider>
          <div
            className={`flex-1 min-h-0 grid gap-5 items-stretch ${
              editMode ? 'grid-cols-1 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_360px]' : 'grid-cols-1'
            }`}
          >
            <div className="order-2 lg:order-1 lg:h-full min-h-0 flex flex-col">
              {editMode && (
                <div className="no-print shrink-0 mb-2.5 relative z-30">
                  <RichTextToolbar
                    compact
                    placeholderText="Click any heading, text, or highlight 1 word directly below to change Font (Tahoma default), Size (A-/A+), Color & Bold"
                    className="bg-white/95 backdrop-blur-xs border-blue-200 shadow-xs"
                  />
                </div>
              )}

              <div
                ref={previewContainerRef}
                className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden lg:pr-2 pb-6"
              >
                <ResponsiveA4Preview>
                  <PortfolioTemplate
                    portfolioTitle={portfolioTitle}
                    categoryName={currentCategoryName}
                    totalProjectsInCategory={totalProjectsInCategory}
                    displayCountText={displayCountText}
                    selectedProjects={selectedProjects}
                    templateData={templateData}
                    editMode={editMode}
                    onSelectSection={handleSelectSection}
                    onUpdateField={handleUpdateField}
                    onUpdateListItem={handleUpdateListItem}
                    onUpdateArrayItem={handleUpdateArrayItem}
                    onUpdateProjectField={handleUpdateProjectField}
                    onUpdateProjectArrayItem={handleUpdateProjectArrayItem}
                    scrollTarget={scrollTarget}
                    scrollContainerRef={previewContainerRef}
                  />
                </ResponsiveA4Preview>
              </div>
            </div>

            {editMode && (
              <div className="no-print order-1 lg:order-2 lg:h-full min-h-0">
                <TemplateEditorSidebar
                  activeTab={activeTab}
                  onTabChange={handleTabChange}
                  onFieldFocus={handleFieldFocus}
                  portfolioTitle={portfolioTitle}
                  setPortfolioTitle={setPortfolioTitle}
                  displayCountText={displayCountText}
                  setDisplayCountText={setDisplayCountText}
                  totalProjectsInCategory={totalProjectsInCategory}
                  featuredLimit={featuredLimit}
                  onLimitChange={handleLimitChange}
                  allCategoryProjects={allCategoryProjects}
                  selectedProjectIds={selectedProjectIds}
                  onToggleProject={handleToggleProject}
                  templateData={templateData}
                  setTemplateData={setTemplateData}
                />
              </div>
            )}
          </div>
        </RichTextProvider>
      ) : (
        <div className="bg-white rounded-2xl border border-dashed border-blue-200 p-12 text-center">
          <Sparkles className="w-8 h-8 text-blue-500 mx-auto mb-2" />
          <p className="text-slate-600 text-sm">
            Please add at least one category and project first from Categories &amp; Projects.
          </p>
        </div>
      )}

      {/* ==================== PREVIEW STEP MODAL BEFORE SAVE / PDF / SHARE LINK ==================== */}
      {showPreviewModal && templateData && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex flex-col">
          {/* Top Preview Bar */}
          <div className="bg-white border-b border-blue-100 px-4 sm:px-6 py-3 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-sky-50 text-blue-600 flex items-center justify-center shrink-0">
                <Eye className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  Final Portfolio Preview — {portfolioTitle}
                </h2>
                <p className="text-xs text-slate-500 hidden sm:block">
                  Review your pages below, then Save, Download PDF, or Generate a Public Share Link.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPreviewModal(false)}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Clean A4 Preview */}
          <div className="flex-1 overflow-y-auto bg-[#EBF3FF]/90 py-5 sm:py-8 px-2 sm:px-4">
            <ResponsiveA4Preview>
              <PortfolioTemplate
                portfolioTitle={portfolioTitle}
                categoryName={currentCategoryName}
                totalProjectsInCategory={totalProjectsInCategory}
                displayCountText={displayCountText}
                selectedProjects={selectedProjects}
                templateData={templateData}
                editMode={false}
              />
            </ResponsiveA4Preview>
          </div>

          {/* Bottom Sticky Action Bar */}
          <div className="bg-white border-t border-blue-100 px-3 sm:px-6 py-3 sm:py-3.5 shrink-0 shadow-lg">
            <div className="max-w-5xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Public URL display + Company Default option */}
              <div className="flex-1 min-w-0 space-y-1.5">
                {currentShareUrl ? (
                  <div className="flex items-center gap-2 bg-[#F4F8FF] border border-blue-200 rounded-xl px-3 py-1.5 max-w-full lg:max-w-md">
                    <Link2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="text-xs font-medium text-slate-700 truncate">
                      {currentShareUrl}
                    </span>
                    <a
                      href={currentShareUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center gap-0.5 shrink-0"
                    >
                      Open <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500 hidden sm:inline block">
                    Tip: Click &ldquo;Generate &amp; Copy Link&rdquo; to publish a shareable public URL.
                  </span>
                )}
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 font-medium cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={saveAsCompanyDefault}
                    onChange={(e) => setSaveAsCompanyDefault(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span>Also update Company Default Template for future portfolios</span>
                </label>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(false)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Edit
                </button>

                <button
                  type="button"
                  onClick={handleSaveInsidePreview}
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl border border-blue-200 bg-sky-50 hover:bg-sky-100 text-blue-700 text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : savedPortfolio ? 'Save Changes' : 'Generate & Save'}
                </button>

                <button
                  type="button"
                  onClick={handleGenerateAndCopyPublicLink}
                  disabled={generatingLink}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer shadow-xs"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Link Copied!
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" />
                      {generatingLink ? 'Generating...' : 'Generate & Copy Link'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf}
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer shadow-xs"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  {downloadingPdf ? 'Downloading...' : 'Download PDF'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
