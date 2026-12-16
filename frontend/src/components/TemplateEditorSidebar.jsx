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

const PRESET_COLORS = ['#2563EB', '#4F46E5', '#0EA5E9', '#059669', '#6366F1', '#334155'];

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
    { id: 'page1', label: 'Page 1', icon: FileText },
    { id: 'page2', label: 'Page 2', icon: Building2 },
    { id: 'page3', label: 'Page 3', icon: Layers },
  ];

  return (
    <aside className="bg-white border border-blue-100 rounded-2xl shadow-sm shadow-blue-900/5 overflow-hidden flex flex-col lg:h-full max-h-[460px] lg:max-h-none">
      {/* Light Sky-Blue Header */}
      <div className="px-4 py-3 border-b border-blue-100 bg-gradient-to-r from-[#EBF4FF] to-[#EEF0FF] shrink-0">
        <h3 className="text-sm font-bold text-slate-900">Template Edit Panel</h3>
      </div>

      {/* Modern Pill Tabs */}
      <div className="p-2 border-b border-blue-100/80 bg-[#F7FAFF] shrink-0">
        <div className="grid grid-cols-3 gap-1 bg-blue-100/60 p-1 rounded-xl">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-blue-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Fields */}
      <div className="p-4 overflow-y-auto space-y-4 text-sm">
        {activeTab === 'page1' && (
          <div className="space-y-4" onFocus={() => onFieldFocus?.('page1')}>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Portfolio Title
              </label>
              <input
                type="text"
                value={portfolioTitle}
                onChange={(e) => setPortfolioTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={templateData.companyName}
                  onChange={(e) => updateField('companyName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#F7FAFF] border border-blue-100">
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Cover Banner Image
              </label>
              <div className="flex items-center gap-3">
                <img
                  src={resolveAssetUrl(templateData.coverImageUrl)}
                  alt="Cover preview"
                  className="w-20 h-14 object-cover rounded-lg border border-blue-100 bg-white"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-xs font-semibold text-blue-700 cursor-pointer transition-colors">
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
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
                <Palette className="w-3.5 h-3.5 text-blue-600" />
                Template Accent Color
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => updateField('accentColor', color)}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                      templateData.accentColor === color
                        ? 'border-blue-900 scale-110'
                        : 'border-white shadow'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
                <input
                  type="color"
                  value={templateData.accentColor}
                  onChange={(e) => updateField('accentColor', e.target.value || '#2563EB')}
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
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 text-xs font-bold focus:bg-white focus:outline-none focus:border-blue-500"
                    />
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => updateStat(idx, 'label', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50/50 text-xs focus:bg-white focus:outline-none focus:border-blue-500"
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
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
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
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#F7FAFF] border border-blue-100">
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Page 2 Overview Image
              </label>
              <div className="flex items-center gap-3">
                <img
                  src={resolveAssetUrl(templateData.aboutImageUrl)}
                  alt="Overview preview"
                  className="w-20 h-14 object-cover rounded-lg border border-blue-100 bg-white"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-xs font-semibold text-blue-700 cursor-pointer transition-colors">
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
              <div className="space-y-2.5">
                {(templateData.services || []).map((srv, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-[#F7FAFF] border border-blue-100 space-y-1.5">
                    <input
                      type="text"
                      value={srv.title}
                      onChange={(e) => updateService(idx, 'title', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white focus:outline-none focus:border-blue-500"
                    />
                    <textarea
                      rows={2}
                      value={srv.description}
                      onChange={(e) => updateService(idx, 'description', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="text"
                  value={templateData.companyEmail}
                  onChange={(e) => updateField('companyEmail', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                <input
                  type="text"
                  value={templateData.companyPhone}
                  onChange={(e) => updateField('companyPhone', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Website</label>
                <input
                  type="text"
                  value={templateData.companyWebsite}
                  onChange={(e) => updateField('companyWebsite', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={templateData.companyLocation}
                  onChange={(e) => updateField('companyLocation', e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'page3' && (
          <div className="space-y-4" onFocus={() => onFieldFocus?.('page3')}>
            <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#F3F4FF] border border-blue-200/80 space-y-2">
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
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline cursor-pointer"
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
                className="w-full px-3 py-2 rounded-lg border border-blue-200 bg-white text-sm font-bold text-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
              <p className="text-[11px] text-slate-600">
                DB has <strong>{totalProjectsInCategory}</strong> projects in this category; customize freely if needed.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Count Banner Label
              </label>
              <input
                type="text"
                value={templateData.countLabel}
                onChange={(e) => updateField('countLabel', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-blue-500"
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
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-blue-500"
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
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-blue-500"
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
                        <div className="text-xs font-semibold truncate">{proj.title}</div>
                        <div className={`text-[10px] ${checked ? 'text-blue-700' : 'text-slate-500'}`}>
                          {proj.isFeatured ? '★ Featured in Top 5' : 'Standard Project'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Closing CTA Title
                </label>
                <input
                  type="text"
                  value={templateData.closingTitle}
                  onChange={(e) => updateField('closingTitle', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-blue-500"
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
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:bg-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
