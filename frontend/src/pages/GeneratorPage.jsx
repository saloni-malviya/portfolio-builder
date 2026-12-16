import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Pencil,
  Save,
  FileDown,
  Printer,
  BookmarkCheck,
  Sparkles,
  PanelRightClose,
  PanelRightOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi, portfolioApi, projectApi, templateApi } from '../api/services';
import PortfolioTemplate from '../components/PortfolioTemplate';
import TemplateEditorSidebar from '../components/TemplateEditorSidebar';

export default function GeneratorPage() {
  const { id: portfolioId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [portfolioTitle, setPortfolioTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [totalProjectsInCategory, setTotalProjectsInCategory] = useState(0);
  const [displayCountText, setDisplayCountText] = useState('0');
  const [featuredLimit, setFeaturedLimit] = useState(5);
  const [allCategoryProjects, setAllCategoryProjects] = useState([]);
  const [selectedProjectIds, setSelectedProjectIds] = useState([]);
  const [templateData, setTemplateData] = useState(null);

  const [editMode, setEditMode] = useState(true);
  const [activeTab, setActiveTab] = useState('page1');
  const [scrollTarget, setScrollTarget] = useState(null);
  const previewContainerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const triggerScrollToPage = (tab) => {
    setScrollTarget({ tab, seq: Date.now() });
  };

  const handleFieldFocus = (tab) => {
    if (scrollTarget?.tab !== tab) {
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
    setTemplateData(draft.templateData);
    setPortfolioTitle(`${draft.category.name} Client Portfolio`);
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
          setClientName(p.clientName || '');
          setTotalProjectsInCategory(p.totalProjectsInCategory);
          setDisplayCountText(p.displayCountText);
          setFeaturedLimit(p.featuredLimit || 5);
          setAllCategoryProjects(allProjRes.data || []);
          setSelectedProjectIds(
            (p.selectedProjects || []).map((item) => String(item.projectId))
          );
          setTemplateData(p.templateData);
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
    return selectedProjectIds.map((id) => map.get(String(id))).filter(Boolean);
  }, [allCategoryProjects, selectedProjectIds]);

  const currentCategoryName = useMemo(() => {
    const found = categories.find((c) => c._id === selectedCategoryId);
    return found?.name || 'Portfolio';
  }, [categories, selectedCategoryId]);

  const handleSelectSection = (tabName) => {
    setEditMode(true);
    setActiveTab(tabName);
    triggerScrollToPage(tabName);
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

    const payload = {
      portfolioTitle: portfolioTitle.trim() || `${currentCategoryName} Portfolio`,
      clientName: clientName.trim(),
      categoryId: selectedCategoryId,
      displayCountText: displayCountText.trim() || `${totalProjectsInCategory}+`,
      featuredLimit,
      selectedProjectIds,
      templateData,
    };

    if (portfolioId) {
      const res = await portfolioApi.update(portfolioId, payload);
      return res.data;
    }

    const res = await portfolioApi.create(payload);
    navigate(`/generator/${res.data._id}`, { replace: true });
    return res.data;
  };

  const handleGenerateAndSave = async () => {
    setSaving(true);
    try {
      const saved = await savePortfolioRecord();
      if (saved) {
        toast.success('Portfolio generated & saved!');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAsDefaultTemplate = async () => {
    if (!templateData) return;
    try {
      await templateApi.updateDefault(templateData);
      toast.success('Saved! You can view or edit it anytime in the "Default Template" tab.');
    } catch (err) {
      toast.error(err.message);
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

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto p-6">
        <div className="h-14 bg-slate-200 rounded-xl animate-pulse mb-6" />
        <div className="h-[600px] bg-slate-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 lg:h-[calc(100vh-64px)] lg:overflow-hidden flex flex-col">
      {/* Clean Minimal Toolbar (Client Name & Count Box removed from top bar) */}
      <div className="no-print shrink-0 bg-white rounded-2xl border border-slate-200 px-4 py-3 mb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Category:</span>
            <select
              value={selectedCategoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold bg-white min-w-[210px] focus:outline-none focus:ring-2 focus:ring-slate-900/10"
            >
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name} ({cat.projectCount} projects)
                </option>
              ))}
            </select>
          </div>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Showing Top {selectedProjects.length} of {totalProjectsInCategory} projects
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEditMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              editMode
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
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
            onClick={handleSaveAsDefaultTemplate}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-semibold cursor-pointer transition-colors"
          >
            <BookmarkCheck className="w-3.5 h-3.5" />
            Save Default
          </button>

          <button
            type="button"
            onClick={handleGenerateAndSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : portfolioId ? 'Update Portfolio' : 'Generate Portfolio'}
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            {downloadingPdf ? 'Preparing PDF...' : 'Download PDF'}
          </button>

          {portfolioId && (
            <button
              type="button"
              onClick={() => window.open(`/portfolios/${portfolioId}/print`, '_blank')}
              className="p-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
              title="Open print preview"
            >
              <Printer className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Split Screen: Left A4 Preview (Independent Scroll) + Fixed Right Side Form */}
      {templateData ? (
        <div
          className={`flex-1 min-h-0 grid gap-5 items-stretch ${
            editMode ? 'grid-cols-1 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_390px]' : 'grid-cols-1'
          }`}
        >
          <div
            ref={previewContainerRef}
            className="lg:h-full overflow-y-auto overflow-x-auto pr-2 pb-6"
          >
            <div className="min-w-[210mm]">
              <PortfolioTemplate
                portfolioTitle={portfolioTitle}
                clientName={clientName}
                categoryName={currentCategoryName}
                totalProjectsInCategory={totalProjectsInCategory}
                displayCountText={displayCountText}
                selectedProjects={selectedProjects}
                templateData={templateData}
                editMode={editMode}
                onSelectSection={handleSelectSection}
                scrollTarget={scrollTarget}
                scrollContainerRef={previewContainerRef}
              />
            </div>
          </div>

          {editMode && (
            <div className="no-print lg:h-full min-h-0">
              <TemplateEditorSidebar
                activeTab={activeTab}
                onTabChange={handleTabChange}
                onFieldFocus={handleFieldFocus}
                portfolioTitle={portfolioTitle}
                setPortfolioTitle={setPortfolioTitle}
                clientName={clientName}
                setClientName={setClientName}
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
      ) : (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <Sparkles className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-slate-600 text-sm">
            Please add at least one category and project first from Categories & Projects.
          </p>
        </div>
      )}
    </div>
  );
}
