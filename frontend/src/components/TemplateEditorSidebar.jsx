import { useState } from 'react';
import {
  Upload,
  RotateCcw,
  CheckSquare,
  Square,
  Palette,
  FileText,
  Building2,
  Layers,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadApi } from '../api/services';
import { resolveAssetUrl } from '../utils/url';

const PRESET_COLORS = ['#4F46E5', '#0284C7', '#059669', '#7C3AED', '#DC2626', '#0F172A'];

export default function TemplateEditorSidebar({
  activeTab,
  onTabChange,
  onFieldFocus,
  portfolioTitle,
  setPortfolioTitle,
  clientName,
  setClientName,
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
  hidePortfolioMeta = false,
}) {
  const [uploadingField, setUploadingField] = useState(null);

  const updateField = (key, value) => {
    setTemplateData((prev) => ({ ...prev, [key]: value }));
  };

  const updateStat = (idx, key, value) => {
    setTemplateData((prev) => {
      const next = [...(prev.stats || [])];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, stats: next };
    });
  };

  const updateService = (idx, key, value) => {
    setTemplateData((prev) => {
      const next = [...(prev.services || [])];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, services: next };
    });
  };

  const handleImageUpload = async (fieldKey, event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const res = await uploadApi.uploadImage(file);
      updateField(fieldKey, res.data.url);
      toast.success('Image uploaded to Cloudinary');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingField(null);
    }
  };

  const tabs = [
    { id: 'page1', label: 'Page 1 Cover', icon: FileText },
    { id: 'page2', label: 'Page 2 Company', icon: Building2 },
    { id: 'page3', label: 'Page 3 Projects', icon: Layers },
  ];

  return (
    <aside className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col lg:h-full max-h-[calc(100vh-140px)] lg:max-h-none">
      <div className="px-4 py-3 border-b border-slate-200 bg-indigo-50/40 shrink-0">
        <h3 className="text-sm font-bold text-slate-900">Template Edit Panel</h3>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50/50 shrink-0">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-indigo-600 text-indigo-700 bg-white'
                  : 'border-transparent text-slate-500 hover:text-indigo-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form Fields */}
      <div className="p-4 overflow-y-auto space-y-4 text-sm">
        {activeTab === 'page1' && (
          <div className="space-y-4" onFocus={() => onFieldFocus?.('page1')}>
            {!hidePortfolioMeta && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Portfolio Title (Saved Name)
                  </label>
                  <input
                    type="text"
                    value={portfolioTitle}
                    onChange={(e) => setPortfolioTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Prepared For (Client Name)
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g., Acme Corp"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/15"
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={templateData.companyName}
                  onChange={(e) => updateField('companyName', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cover Badge
                </label>
                <input
                  type="text"
                  value={templateData.coverBadge}
                  onChange={(e) => updateField('coverBadge', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company Tagline
              </label>
              <input
                type="text"
                value={templateData.companyTagline}
                onChange={(e) => updateField('companyTagline', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cover Main Heading
              </label>
              <input
                type="text"
                value={templateData.coverTitle}
                onChange={(e) => updateField('coverTitle', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cover Subtitle
              </label>
              <textarea
                rows={3}
                value={templateData.coverSubtitle}
                onChange={(e) => updateField('coverSubtitle', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Cover Banner Image
              </label>
              <div className="flex items-center gap-3">
                <img
                  src={resolveAssetUrl(templateData.coverImageUrl)}
                  alt="Cover preview"
                  className="w-20 h-14 object-cover rounded-lg border border-slate-200"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingField === 'coverImageUrl' ? 'Uploading...' : 'Replace Image'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload('coverImageUrl', e)}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <Palette className="w-3.5 h-3.5" />
                Template Accent Color
              </label>
              <div className="flex items-center gap-2">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => updateField('accentColor', color)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                      templateData.accentColor === color
                        ? 'border-slate-900 scale-110'
                        : 'border-white shadow'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
                <input
                  type="color"
                  value={templateData.accentColor}
                  onChange={(e) => updateField('accentColor', colorValue(e.target.value))}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Page 1 Stats (e.g., 300+ to 400+)
              </label>
              <div className="space-y-2">
                {(templateData.stats || []).map((stat, idx) => (
                  <div key={idx} className="grid grid-cols-[90px_1fr] gap-2">
                    <input
                      type="text"
                      value={stat.value}
                      onChange={(e) => updateStat(idx, 'value', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                    />
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => updateStat(idx, 'label', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'page2' && (
          <div className="space-y-4" onFocus={() => onFieldFocus?.('page2')}>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Page 2 Heading (About Company)
              </label>
              <input
                type="text"
                value={templateData.aboutTitle}
                onChange={(e) => updateField('aboutTitle', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Company Description
              </label>
              <textarea
                rows={4}
                value={templateData.aboutDescription}
                onChange={(e) => updateField('aboutDescription', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Page 2 Overview Image
              </label>
              <div className="flex items-center gap-3">
                <img
                  src={resolveAssetUrl(templateData.aboutImageUrl)}
                  alt="Overview preview"
                  className="w-20 h-14 object-cover rounded-lg border border-slate-200"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingField === 'aboutImageUrl' ? 'Uploading...' : 'Replace Image'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload('aboutImageUrl', e)}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Core Service Pillars (4 Cards)
              </label>
              <div className="space-y-3">
                {(templateData.services || []).map((srv, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                    <input
                      type="text"
                      value={srv.title}
                      onChange={(e) => updateService(idx, 'title', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs font-semibold bg-white"
                    />
                    <textarea
                      rows={2}
                      value={srv.description}
                      onChange={(e) => updateService(idx, 'description', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="text"
                  value={templateData.companyEmail}
                  onChange={(e) => updateField('companyEmail', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={templateData.companyPhone}
                  onChange={(e) => updateField('companyPhone', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Website</label>
                <input
                  type="text"
                  value={templateData.companyWebsite}
                  onChange={(e) => updateField('companyWebsite', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={templateData.companyLocation}
                  onChange={(e) => updateField('companyLocation', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'page3' && (
          <div className="space-y-4" onFocus={() => onFieldFocus?.('page3')}>
            {!hidePortfolioMeta && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-900">
                    Category Project Count Display
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDisplayCountText(
                        totalProjectsInCategory > 0 ? `${totalProjectsInCategory}+` : '0'
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Sync DB ({totalProjectsInCategory}+)
                  </button>
                </div>
                <input
                  type="text"
                  value={displayCountText}
                  onChange={(e) => setDisplayCountText(e.target.value)}
                  placeholder="e.g., 15+ or 400+"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-900"
                />
                <p className="text-[11px] text-slate-500">
                  DB has <strong>{totalProjectsInCategory}</strong> projects in this category; edit freely if needed.
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Count Banner Label
              </label>
              <input
                type="text"
                value={templateData.countLabel}
                onChange={(e) => updateField('countLabel', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Page 3 Section Heading
              </label>
              <input
                type="text"
                value={templateData.page3Heading}
                onChange={(e) => updateField('page3Heading', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Page 3 Subheading
              </label>
              <textarea
                rows={2}
                value={templateData.page3Subheading}
                onChange={(e) => updateField('page3Subheading', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            {!hidePortfolioMeta && (
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-800">
                    Selected Projects ({selectedProjectIds.length} / {allCategoryProjects.length})
                  </label>
                  <select
                    value={featuredLimit}
                    onChange={(e) => onLimitChange(Number(e.target.value))}
                    className="px-2 py-1 rounded border border-slate-300 text-xs font-medium bg-white"
                  >
                    <option value={3}>Top 3</option>
                    <option value={5}>Top 5 (Default)</option>
                    <option value={8}>Top 8</option>
                    <option value={allCategoryProjects.length || 15}>Show All</option>
                  </select>
                </div>

                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                  {allCategoryProjects.map((proj) => {
                    const checked = selectedProjectIds.includes(proj._id);
                    return (
                      <button
                        key={proj._id}
                        type="button"
                        onClick={() => onToggleProject(proj._id)}
                        className={`w-full flex items-start gap-2 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                          checked
                            ? 'bg-indigo-50 text-indigo-950 border-indigo-200'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold truncate">{proj.title}</div>
                          <div className={`text-[10px] ${checked ? 'text-indigo-700' : 'text-slate-500'}`}>
                            {proj.isFeatured ? '★ Featured in Top 5' : 'Standard Project'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 space-y-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Closing CTA Title
                </label>
                <input
                  type="text"
                  value={templateData.closingTitle}
                  onChange={(e) => updateField('closingTitle', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Closing CTA Subtitle
                </label>
                <textarea
                  rows={2}
                  value={templateData.closingSubtitle}
                  onChange={(e) => updateField('closingSubtitle', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

const colorValue = (val) => val || '#4F46E5';
