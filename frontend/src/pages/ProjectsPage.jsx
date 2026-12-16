import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  Star,
  PlayCircle,
  ExternalLink,
  Github,
  X,
  Upload,
  Check,
  Images,
  FolderOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi, projectApi } from '../api/services';
import { resolveAssetUrl } from '../utils/url';

const EMPTY_PROJECT_FORM = {
  title: '',
  category: '',
  description: '',
  techStack: '',
  youtubeLink: '',
  liveLink: '',
  githubLink: '',
  isFeatured: true,
};

export default function ProjectsPage() {
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categorySearch, setCategorySearch] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Category modal state
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({ name: '', description: '', accentColor: '#4F46E5' });

  // Project modal state (supports multiple images)
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [existingImages, setExistingImages] = useState([]); // [{ url, publicId }]
  const [newImageFiles, setNewImageFiles] = useState([]); // File[]
  const [newImagePreviews, setNewImagePreviews] = useState([]); // string[]
  const [submitting, setSubmitting] = useState(false);

  // Inline quick category creation inside Project modal
  const [quickCatOpen, setQuickCatOpen] = useState(false);
  const [quickCatName, setQuickCatName] = useState('');

  const fetchData = async () => {
    try {
      const params = {};
      if (selectedCategory !== 'all') params.category = selectedCategory;
      if (search.trim()) params.search = search.trim();

      const [catRes, projRes] = await Promise.all([
        categoryApi.getAll(),
        projectApi.getAll(params),
      ]);
      setCategories(catRes.data || []);
      setProjects(projRes.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCategory]);

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, categorySearch]);

  const totalAllProjects = useMemo(
    () => categories.reduce((sum, c) => sum + (c.projectCount || 0), 0),
    [categories]
  );

  const selectedCategoryObj = useMemo(
    () => categories.find((c) => c._id === selectedCategory) || null,
    [categories, selectedCategory]
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  const openAddCategory = () => {
    setEditingCat(null);
    setCatForm({ name: '', description: '', accentColor: '#4F46E5' });
    setShowCatModal(true);
  };

  const openEditCategory = (cat) => {
    setEditingCat(cat);
    setCatForm({
      name: cat.name,
      description: cat.description || '',
      accentColor: cat.accentColor || '#4F46E5',
    });
    setShowCatModal(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      if (editingCat) {
        await categoryApi.update(editingCat._id, catForm);
        toast.success('Category updated');
      } else {
        await categoryApi.create(catForm);
        toast.success('Category created');
      }
      setShowCatModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await categoryApi.remove(cat._id);
      toast.success('Category deleted');
      if (selectedCategory === cat._id) setSelectedCategory('all');
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openAddProject = () => {
    setEditingProject(null);
    setProjectForm({
      ...EMPTY_PROJECT_FORM,
      category:
        selectedCategory !== 'all'
          ? selectedCategory
          : categories[0]?._id || '',
    });
    setExistingImages([]);
    setNewImageFiles([]);
    setNewImagePreviews([]);
    setQuickCatOpen(false);
    setShowProjectModal(true);
  };

  const openEditProject = (proj) => {
    setEditingProject(proj);
    setProjectForm({
      title: proj.title,
      category: proj.category?._id || proj.category,
      description: proj.description,
      techStack: (proj.techStack || []).join(', '),
      youtubeLink: proj.youtubeLink || '',
      liveLink: proj.liveLink || '',
      githubLink: proj.githubLink || '',
      isFeatured: Boolean(proj.isFeatured),
    });
    setExistingImages(proj.images || []);
    setNewImageFiles([]);
    setNewImagePreviews([]);
    setQuickCatOpen(false);
    setShowProjectModal(true);
  };

  const handleQuickCreateCategory = async () => {
    if (!quickCatName.trim()) return;
    try {
      const res = await categoryApi.create({ name: quickCatName.trim() });
      const created = res.data;
      toast.success(`Category "${created.name}" added`);
      setCategories((prev) => [...prev, { ...created, projectCount: 0 }]);
      setProjectForm((prev) => ({ ...prev, category: created._id }));
      setQuickCatName('');
      setQuickCatOpen(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleMultipleImageSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const totalCount = existingImages.length + newImageFiles.length + files.length;
    if (totalCount > 10) {
      toast.error('Maximum 10 images allowed per project');
      return;
    }

    const previews = files.map((file) => URL.createObjectURL(file));
    setNewImageFiles((prev) => [...prev, ...files]);
    setNewImagePreviews((prev) => [...prev, ...previews]);
    e.target.value = '';
  };

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const removeNewImage = (index) => {
    setNewImageFiles((prev) => prev.filter((_, idx) => idx !== index));
    setNewImagePreviews((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();

    if (existingImages.length + newImageFiles.length === 0) {
      toast.error('Please upload at least 1 project image');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', projectForm.title);
      fd.append('category', projectForm.category);
      fd.append('description', projectForm.description);
      fd.append('techStack', projectForm.techStack);
      fd.append('youtubeLink', projectForm.youtubeLink);
      fd.append('liveLink', projectForm.liveLink);
      fd.append('githubLink', projectForm.githubLink);
      fd.append('isFeatured', String(projectForm.isFeatured));

      if (editingProject) {
        fd.append('existingImages', JSON.stringify(existingImages));
      }

      newImageFiles.forEach((file) => {
        fd.append('images', file);
      });

      if (editingProject) {
        await projectApi.update(editingProject._id, fd);
        toast.success('Project updated');
      } else {
        await projectApi.create(fd);
        toast.success('Project added & images uploaded to Cloudinary');
      }

      setShowProjectModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleFeatured = async (proj) => {
    try {
      const fd = new FormData();
      fd.append('isFeatured', String(!proj.isFeatured));
      await projectApi.update(proj._id, fd);
      toast.success(!proj.isFeatured ? 'Included in Top 5 priority' : 'Removed from Top 5 priority');
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteProject = async (proj) => {
    if (!window.confirm(`Delete project "${proj.title}"?`)) return;
    try {
      await projectApi.remove(proj._id);
      toast.success('Project deleted');
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Categories & Project Library
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Organize domains on the left and manage your project case studies, screenshots, and YouTube links.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddProject}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-500/20 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add New Project
        </button>
      </div>

      {/* Main Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start">
        {/* ==================== LEFT: SCALABLE CATEGORY SIDEBAR (50+ READY) ==================== */}
        <aside className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden lg:sticky lg:top-22">
          <div className="px-4 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Categories</h2>
              <span className="text-[11px] text-slate-500">{categories.length} total</span>
            </div>
            <button
              type="button"
              onClick={openAddCategory}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              New
            </button>
          </div>

          {/* Search Categories (handles 50+ categories cleanly) */}
          <div className="p-3 border-b border-slate-100">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Scrollable List */}
          <div className="p-2 max-h-[460px] overflow-y-auto space-y-0.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2">
                <FolderOpen className="w-3.5 h-3.5" />
                All Projects
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] ${
                  selectedCategory === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {totalAllProjects}
              </span>
            </button>

            {filteredCategories.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400">
                No matching categories
              </div>
            ) : (
              filteredCategories.map((cat) => {
                const active = selectedCategory === cat._id;
                return (
                  <div
                    key={cat._id}
                    className={`group flex items-center justify-between rounded-xl px-2.5 py-2 transition-colors ${
                      active ? 'bg-indigo-50 text-indigo-950' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(cat._id)}
                      className="flex-1 flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: cat.accentColor || '#4F46E5' }}
                      />
                      <span className="text-xs font-semibold truncate">{cat.name}</span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0 ml-2">
                      {/* Edit / Delete appear cleanly only on hover or when selected */}
                      <div className="hidden group-hover:flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => openEditCategory(cat)}
                          title="Edit category"
                          className="p-1 rounded hover:bg-white text-slate-400 hover:text-slate-800 cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          title="Delete category"
                          className="p-1 rounded hover:bg-white text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          active
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {cat.projectCount ?? 0}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* ==================== RIGHT: PROJECTS WORKSPACE ==================== */}
        <section className="space-y-5 min-w-0">
          {/* Search & Active Filter Header */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-slate-900">
                {selectedCategoryObj ? selectedCategoryObj.name : 'All Projects'}
                <span className="ml-2 text-xs font-normal text-slate-500">
                  ({projects.length} shown)
                </span>
              </div>
              {selectedCategoryObj?.description && (
                <p className="text-xs text-slate-500 mt-0.5">{selectedCategoryObj.description}</p>
              )}
            </div>

            <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search projects..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900/10"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-semibold cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>

          {/* Projects Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
              <p className="text-slate-600 text-sm font-medium">
                No projects found in this selection.
              </p>
              <button
                type="button"
                onClick={openAddProject}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {projects.map((proj) => {
                const imgs = proj.images || [];
                const coverImg = imgs[0]?.url || '';
                return (
                  <div
                    key={proj._id}
                    className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:border-indigo-200 hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="relative h-44 bg-slate-100 border-b border-slate-100">
                      {coverImg && (
                        <img
                          src={resolveAssetUrl(coverImg)}
                          alt={proj.title}
                          className="w-full h-full object-cover"
                        />
                      )}

                      {/* Subtle Category Tag */}
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur text-[11px] font-semibold text-indigo-700 border border-indigo-100 shadow-xs">
                        {proj.category?.name || 'Category'}
                      </span>

                      {/* Multi-image badge */}
                      {imgs.length > 1 && (
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/75 text-white text-[10px] font-semibold">
                          <Images className="w-3 h-3" />
                          {imgs.length} photos
                        </span>
                      )}

                      {/* Featured Star Toggle */}
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(proj)}
                        title={proj.isFeatured ? 'Featured in Top 5' : 'Mark as Featured'}
                        className={`absolute top-3 right-3 p-1.5 rounded-lg border shadow-xs transition-colors cursor-pointer ${
                          proj.isFeatured
                            ? 'bg-amber-50 border-amber-200 text-amber-500'
                            : 'bg-white/95 border-slate-200 text-slate-400 hover:text-amber-500'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${proj.isFeatured ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                          {proj.title}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                          {proj.description}
                        </p>

                        {proj.techStack?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-3">
                            {proj.techStack.slice(0, 3).map((tech, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          {proj.liveLink && (
                            <a
                              href={proj.liveLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Live
                            </a>
                          )}
                          {proj.githubLink && (
                            <a
                              href={proj.githubLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 hover:underline"
                            >
                              <Github className="w-3.5 h-3.5" />
                              GitHub
                            </a>
                          )}
                          {proj.youtubeLink && (
                            <a
                              href={proj.youtubeLink}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                            >
                              <PlayCircle className="w-3.5 h-3.5" />
                              Demo
                            </a>
                          )}
                          {!proj.liveLink && !proj.githubLink && !proj.youtubeLink && (
                            <span className="text-[11px] text-slate-400">No links</span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditProject(proj)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                            title="Edit Project"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(proj)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                            title="Delete Project"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ==================== CATEGORY MODAL ==================== */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">
                {editingCat ? 'Edit Category' : 'Create Category'}
              </h2>
              <button
                type="button"
                onClick={() => setShowCatModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  placeholder="e.g., MERN Stack, WordPress, Shopify"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Theme Accent Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={catForm.accentColor}
                    onChange={(e) => setCatForm({ ...catForm, accentColor: e.target.value })}
                    className="w-9 h-9 rounded cursor-pointer border border-slate-200"
                  />
                  <span className="text-xs font-mono text-slate-600">{catForm.accentColor}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCatModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {editingCat ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== PROJECT MODAL (MULTIPLE CLOUDINARY IMAGES) ==================== */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">
                {editingProject ? 'Edit Project' : 'Add New Project'}
              </h2>
              <button
                type="button"
                onClick={() => setShowProjectModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                    placeholder="e.g., FinFlow Billing SaaS"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">Category *</label>
                    <button
                      type="button"
                      onClick={() => setQuickCatOpen(!quickCatOpen)}
                      className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                    >
                      {quickCatOpen ? 'Cancel' : '+ Quick Add'}
                    </button>
                  </div>

                  {quickCatOpen ? (
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={quickCatName}
                        onChange={(e) => setQuickCatName(e.target.value)}
                        placeholder="Category name"
                        className="flex-1 px-2.5 py-2 rounded-xl border border-indigo-300 text-sm"
                      />
                      <button
                        type="button"
                        onClick={handleQuickCreateCategory}
                        className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <select
                      required
                      value={projectForm.category}
                      onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={projectForm.description}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, description: e.target.value })
                  }
                  placeholder="Key features, architecture, and business outcome..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tech Stack (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={projectForm.techStack}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, techStack: e.target.value })
                    }
                    placeholder="MongoDB, Express, React, Node.js"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    YouTube Demo Link
                  </label>
                  <input
                    type="url"
                    value={projectForm.youtubeLink}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, youtubeLink: e.target.value })
                    }
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Live Link
                  </label>
                  <input
                    type="url"
                    value={projectForm.liveLink}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, liveLink: e.target.value })
                    }
                    placeholder="https://your-live-project.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    GitHub Link
                  </label>
                  <input
                    type="url"
                    value={projectForm.githubLink}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, githubLink: e.target.value })
                    }
                    placeholder="https://github.com/username/repo"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {/* Multiple Images Upload (Cloudinary) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Project Images (Select Multiple) *
                  </label>
                  <span className="text-[11px] text-slate-500">
                    {existingImages.length + newImageFiles.length} / 10 selected
                  </span>
                </div>

                {(existingImages.length > 0 || newImagePreviews.length > 0) && (
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {existingImages.map((img, idx) => (
                      <div
                        key={`existing-${idx}`}
                        className="relative group rounded-lg overflow-hidden border border-slate-200 h-16 bg-slate-100"
                      >
                        <img
                          src={resolveAssetUrl(img.url)}
                          alt="Project"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingImage(idx)}
                          className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-900/75 text-white opacity-90 hover:opacity-100 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    {newImagePreviews.map((src, idx) => (
                      <div
                        key={`new-${idx}`}
                        className="relative group rounded-lg overflow-hidden border border-indigo-200 h-16 bg-slate-100"
                      >
                        <img
                          src={src}
                          alt="New upload"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeNewImage(idx)}
                          className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-900/75 text-white opacity-90 hover:opacity-100 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <label className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                  <Upload className="w-4 h-4 text-slate-500" />
                  <span>Choose One or Multiple Screenshots (Uploads to Cloudinary)</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleMultipleImageSelect}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Clear Featured Checkbox (Priority removed!) */}
              <div className="pt-2 border-t border-slate-100">
                <label className="inline-flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={projectForm.isFeatured}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, isFeatured: e.target.checked })
                    }
                    className="w-4 h-4 mt-0.5 rounded text-indigo-600"
                  />
                  <div>
                    <div className="text-xs font-semibold text-slate-800">
                      Show in Top 5 Portfolio (Featured)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Checked projects appear first automatically when generating a portfolio.
                    </div>
                  </div>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                >
                  {submitting
                    ? 'Uploading & Saving...'
                    : editingProject
                      ? 'Save Changes'
                      : 'Add Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
