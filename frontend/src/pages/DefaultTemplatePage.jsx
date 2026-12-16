import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, RotateCcw, ArrowRight, LayoutTemplate } from 'lucide-react';
import toast from 'react-hot-toast';
import { templateApi } from '../api/services';
import PortfolioTemplate from '../components/PortfolioTemplate';
import TemplateEditorSidebar from '../components/TemplateEditorSidebar';
import { formatDate } from '../utils/url';

export default function DefaultTemplatePage() {
  const [templateData, setTemplateData] = useState(null);
  const [updatedAt, setUpdatedAt] = useState('');
  const [activeTab, setActiveTab] = useState('page1');
  const [scrollTarget, setScrollTarget] = useState(null);
  const previewContainerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadDefault = async () => {
    setLoading(true);
    try {
      const res = await templateApi.getDefault();
      setTemplateData(res.data);
      setUpdatedAt(res.data?.updatedAt || '');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDefault();
  }, []);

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

  const handleSaveDefaults = async () => {
    if (!templateData) return;
    setSaving(true);
    try {
      const res = await templateApi.updateDefault(templateData);
      setTemplateData(res.data);
      setUpdatedAt(res.data?.updatedAt || '');
      toast.success('Default company template saved! New portfolios will use these defaults.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!window.confirm('Reset company default template back to original starter text?')) return;
    try {
      const res = await templateApi.resetDefault();
      setTemplateData(res.data);
      setUpdatedAt(res.data?.updatedAt || '');
      toast.success('Default template reset');
    } catch (err) {
      toast.error(err.message);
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
      {/* Header Bar */}
      <div className="shrink-0 bg-white rounded-2xl border border-slate-200 px-5 py-3.5 mb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <LayoutTemplate className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Saved Company Default Template</h1>
            {updatedAt && (
              <div className="text-xs text-indigo-600 font-medium">
                Last saved: {formatDate(updatedAt)}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>

          <button
            type="button"
            onClick={handleSaveDefaults}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Default Template'}
          </button>

          <Link
            to="/generator"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
          >
            Use in Generator
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Live Preview + Side Editor */}
      {templateData && (
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_390px] gap-5 items-stretch">
          <div
            ref={previewContainerRef}
            className="lg:h-full overflow-y-auto overflow-x-auto pr-2 pb-6"
          >
            <div className="min-w-[210mm]">
              <PortfolioTemplate
                categoryName="Selected Category"
                displayCountText="15+"
                totalProjectsInCategory={15}
                selectedProjects={[]}
                templateData={templateData}
                editMode={true}
                onSelectSection={(tab) => handleTabChange(tab)}
                scrollTarget={scrollTarget}
                scrollContainerRef={previewContainerRef}
              />
            </div>
          </div>

          <div className="lg:h-full min-h-0">
            <TemplateEditorSidebar
              activeTab={activeTab}
              onTabChange={handleTabChange}
              onFieldFocus={handleFieldFocus}
              templateData={templateData}
              setTemplateData={setTemplateData}
              hidePortfolioMeta={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}
