import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  LayoutGrid,
  List,
  Eye,
  ChevronLeft,
  ChevronRight,
  Wand2,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi, projectApi } from '../api/services';
import { resolveAssetUrl } from '../utils/url';
import { showDeleteConfirmToast } from '../utils/confirmToast';
import Pagination, { usePagination } from '../components/Pagination';
import {
  RichBulletListField,
  RichTagListField,
  RichTextField,
  RichTextProvider,
  RichTextToolbar,
} from '../components/RichTextEditor';
import {
  formatRichHtml,
  hasRichHtmlTags,
  sanitizeRichHtml,
  splitRichCommaList,
  stripRichText,
} from '../utils/richText';
import {
  CATEGORY_INVALID_CHARS_REGEX,
  TITLE_INVALID_CHARS_REGEX,
  validateCategoryDescription,
  validateCategoryName,
  validateHttpUrl,
  validateProjectTitle,
  validateReadableText,
  validateTagItem,
  validateTagItems,
} from '../utils/validation';

const EMPTY_PROJECT_FORM = {
  title: '',
  category: '',
  highlights: [],
  challenge: '',
  solution: '',
  results: [],
  clientQuote: '',
  techStack: [],
  youtubeLink: '',
  liveLink: '',
  githubLink: '',
  isFeatured: true,
};

function CategoryActions({ cat, onViewProjects, onGenerate, onEdit, onDelete, pushIconsRight = false }) {
  return (
    <>
      <button
        type="button"
        onClick={() => onViewProjects(cat._id)}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-sky-50/70 hover:bg-sky-100 text-blue-700 text-xs font-semibold cursor-pointer"
      >
        View Projects <ArrowRight className="w-3 h-3" />
      </button>
      <button
        type="button"
        disabled={(cat.projectCount ?? 0) === 0}
        onClick={() => onGenerate(cat._id)}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold cursor-pointer disabled:cursor-not-allowed"
      >
        <Wand2 className="w-3 h-3" />
        Generate
      </button>
      <div className={`${pushIconsRight ? 'ml-auto ' : ''}flex items-center gap-1.5`}>
        <button
          type="button"
          onClick={() => onEdit(cat)}
          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-700 cursor-pointer"
          title="Edit Category"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(cat)}
          className="p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
          title="Delete Category"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </>
  );
}

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialView = searchParams.get('view') === 'categories' ? 'categories' : 'projects';

  const [viewMode, setViewMode] = useState(initialView); // 'projects' | 'categories'
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categorySearch, setCategorySearch] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Full Project Detail Modal state
  const [viewingProject, setViewingProject] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Category modal state
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({ name: '', description: '', accentColor: '#2563EB' });
  const [catErrors, setCatErrors] = useState({ name: '', description: '' });

  // Project modal state (multiple local images)
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [projectErrors, setProjectErrors] = useState({});
  const [highlightsDraft, setHighlightsDraft] = useState('');
  const [techStackDraft, setTechStackDraft] = useState('');
  const [existingImages, setExistingImages] = useState([]);
  const [newImageFiles, setNewImageFiles] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Inline quick category creation inside Project modal
  const [quickCatOpen, setQuickCatOpen] = useState(false);
  const [quickCatName, setQuickCatName] = useState('');
  const [quickCatError, setQuickCatError] = useState('');

  useEffect(() => {
    const paramView = searchParams.get('view');
    if (paramView === 'categories' || paramView === 'projects') {
      setViewMode(paramView);
    }
  }, [searchParams]);

  const switchViewMode = (mode) => {
    setViewMode(mode);
    setSearchParams(mode === 'categories' ? { view: 'categories' } : {});
  };

  const fetchData = async () => {
    try {
      const params = {};
      if (selectedCategory !== 'all') params.category = selectedCategory;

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
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
    );
  }, [categories, categorySearch]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    const terms = q.split(/\s+/).filter(Boolean);
    return projects.filter((proj) => {
      const haystack = [
        stripRichText(proj.title),
        stripRichText(proj.description),
        stripRichText(proj.challenge),
        stripRichText(proj.solution),
        stripRichText(proj.clientQuote),
        proj.category?.name || '',
        ...(proj.techStack || []).map((t) => stripRichText(t)),
        ...(proj.highlights || []).map((h) => stripRichText(h)),
        ...(proj.results || []).map((r) => stripRichText(r)),
      ]
        .join(' ')
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [projects, search]);

  const {
    currentPage: catPage,
    pageSize: catPageSize,
    totalItems: catTotalItems,
    totalPages: catTotalPages,
    paginatedItems: paginatedCategories,
    setPage: setCatPage,
    resetPage: resetCatPage,
    setPageSize: setCatPageSize,
  } = usePagination(filteredCategories, { defaultPageSize: 10 });

  const {
    currentPage: projPage,
    pageSize: projPageSize,
    totalItems: projTotalItems,
    totalPages: projTotalPages,
    paginatedItems: paginatedProjects,
    setPage: setProjPage,
    resetPage: resetProjPage,
    setPageSize: setProjPageSize,
  } = usePagination(filteredProjects, { defaultPageSize: 6 });

  useEffect(() => {
    resetCatPage();
  }, [categorySearch, resetCatPage]);

  useEffect(() => {
    resetProjPage();
  }, [selectedCategory, search, resetProjPage]);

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
  };

  const openProjectDetail = (proj) => {
    setViewingProject(proj);
    setActiveImageIdx(0);
  };

  const openAddCategory = () => {
    setEditingCat(null);
    setCatForm({ name: '', description: '', accentColor: '#2563EB' });
    setCatErrors({ name: '', description: '' });
    setShowCatModal(true);
  };

  const openEditCategory = (cat) => {
    setEditingCat(cat);
    setCatForm({
      name: cat.name,
      description: cat.description || '',
      accentColor: cat.accentColor || '#2563EB',
    });
    setCatErrors({ name: '', description: '' });
    setShowCatModal(true);
  };

  const handleCategoryNameInput = (rawValue) => {
    setCatForm((prev) => ({ ...prev, name: rawValue }));
    setCatErrors((prev) => {
      if (CATEGORY_INVALID_CHARS_REGEX.test(rawValue)) {
        return { ...prev, name: validateCategoryName(rawValue) || '' };
      }
      if (prev.name) {
        return { ...prev, name: validateCategoryName(rawValue) || '' };
      }
      return prev;
    });
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    const nameErr = validateCategoryName(catForm.name);
    const descErr = validateCategoryDescription(catForm.description);
    if (nameErr || descErr) {
      setCatErrors({ name: nameErr || '', description: descErr || '' });
      toast.error(nameErr || descErr);
      return;
    }

    const payload = {
      ...catForm,
      name: catForm.name.trim().replace(/\s+/g, ' '),
      description: catForm.description.trim(),
    };

    try {
      if (editingCat) {
        await categoryApi.update(editingCat._id, payload);
        toast.success('Category updated');
      } else {
        await categoryApi.create(payload);
        toast.success('Category created');
      }
      setShowCatModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteCategory = (cat) => {
    showDeleteConfirmToast(`Delete category "${cat.name}"?`, async () => {
      try {
        await categoryApi.remove(cat._id);
        toast.success('Category deleted');
        if (selectedCategory === cat._id) setSelectedCategory('all');
        fetchData();
      } catch (err) {
        toast.error(err.message);
      }
    });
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
    setHighlightsDraft('');
    setTechStackDraft('');
    setProjectErrors({});
    setExistingImages([]);
    setNewImageFiles([]);
    setNewImagePreviews([]);
    setQuickCatOpen(false);
    setQuickCatError('');
    setShowProjectModal(true);
  };

  const openEditProject = (proj) => {
    setViewingProject(null);
    setEditingProject(proj);
    setProjectForm({
      title: proj.title,
      category: proj.category?._id || proj.category,
      highlights: Array.isArray(proj.highlights)
        ? proj.highlights
          .map((h) =>
            hasRichHtmlTags(h) ? sanitizeRichHtml(h, { multiline: false }) : stripRichText(h)
          )
          .filter((h) => stripRichText(h).length > 0)
        : [],
      challenge: proj.challenge || proj.description || '',
      solution: proj.solution || '',
      results: Array.isArray(proj.results) ? proj.results : [],
      clientQuote: proj.clientQuote || '',
      techStack: Array.isArray(proj.techStack) ? proj.techStack : [],
      youtubeLink: proj.youtubeLink || '',
      liveLink: proj.liveLink || '',
      githubLink: proj.githubLink || '',
      isFeatured: Boolean(proj.isFeatured),
    });
    setHighlightsDraft('');
    setTechStackDraft('');
    setProjectErrors({});
    setExistingImages(proj.images || []);
    setNewImageFiles([]);
    setNewImagePreviews([]);
    setQuickCatOpen(false);
    setQuickCatError('');
    setShowProjectModal(true);
  };

  const handleQuickCatNameInput = (rawValue) => {
    setQuickCatName(rawValue);
    setQuickCatError((prev) => {
      if (CATEGORY_INVALID_CHARS_REGEX.test(rawValue)) {
        return validateCategoryName(rawValue) || '';
      }
      if (prev) {
        return validateCategoryName(rawValue) || '';
      }
      return prev;
    });
  };

  const handleQuickCreateCategory = async () => {
    const nameErr = validateCategoryName(quickCatName);
    if (nameErr) {
      setQuickCatError(nameErr);
      toast.error(nameErr);
      return;
    }

    try {
      const cleanName = quickCatName.trim().replace(/\s+/g, ' ');
      const res = await categoryApi.create({ name: cleanName });
      const created = res.data;
      toast.success(`Category "${created.name}" added`);
      setCategories((prev) => [...prev, { ...created, projectCount: 0 }]);
      setProjectForm((prev) => ({ ...prev, category: created._id }));
      setProjectErrors((prev) => ({ ...prev, category: '' }));
      setQuickCatName('');
      setQuickCatError('');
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
    setProjectErrors((prev) => ({ ...prev, images: '' }));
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

    const pendingHighlights = splitRichCommaList(highlightsDraft);
    const parsedHighlights = [
      ...(Array.isArray(projectForm.highlights) ? projectForm.highlights : []),
      ...pendingHighlights,
    ]
      .map((h) => String(h || '').trim())
      .filter((h) => stripRichText(h).length > 0);
    const cleanResults = (Array.isArray(projectForm.results) ? projectForm.results : [])
      .map((r) => String(r || '').trim())
      .filter((r) => stripRichText(r).length > 0);
    const pendingTech = splitRichCommaList(techStackDraft);
    const cleanTechStack = [
      ...(Array.isArray(projectForm.techStack) ? projectForm.techStack : []),
      ...pendingTech,
    ]
      .map((t) => String(t || '').trim())
      .filter((t) => stripRichText(t).length > 0);

    const nextErrors = {};
    const titleErr = validateProjectTitle(projectForm.title, 'Project name', 120);
    if (titleErr) nextErrors.title = titleErr;

    if (!projectForm.category) {
      nextErrors.category = 'Please select a Category';
    }

    const highlightsErr = validateTagItems(parsedHighlights, 'Highlight badge', { requireWord: true });
    if (highlightsErr) nextErrors.highlights = highlightsErr;

    const challengeErr = validateReadableText(projectForm.challenge, 'Challenge', {
      required: false,
      minLen: 5,
      maxLen: 1500,
      requireWord: true,
    });
    if (challengeErr) nextErrors.challenge = challengeErr;

    const solutionErr = validateReadableText(projectForm.solution, 'Solution', {
      required: false,
      minLen: 5,
      maxLen: 1500,
      requireWord: true,
    });
    if (solutionErr) nextErrors.solution = solutionErr;

    const hasChallengeOrSolution =
      !validateReadableText(projectForm.challenge, 'Challenge', {
        required: true,
        minLen: 5,
        maxLen: 1500,
        requireWord: true,
      }) ||
      !validateReadableText(projectForm.solution, 'Solution', {
        required: true,
        minLen: 5,
        maxLen: 1500,
        requireWord: true,
      });

    if (!hasChallengeOrSolution && !nextErrors.challenge && !nextErrors.solution) {
      nextErrors.challenge = 'Please enter Challenge & Solution with words (at least 5 characters)';
    }

    const resultsErr = validateTagItems(cleanResults, 'Result', {
      requireWord: true,
      maxItemLen: 300,
    });
    if (resultsErr) nextErrors.results = resultsErr;

    const quoteErr = validateReadableText(projectForm.clientQuote, 'Client quote', {
      required: false,
      minLen: 5,
      maxLen: 500,
      requireWord: true,
    });
    if (quoteErr) nextErrors.clientQuote = quoteErr;

    const techErr = validateTagItems(cleanTechStack, 'Tech stack', {
      requireWord: false,
      maxLen: 80,
    });
    if (techErr) nextErrors.techStack = techErr;

    const ytErr = validateHttpUrl(projectForm.youtubeLink, 'YouTube Demo Link');
    if (ytErr) nextErrors.youtubeLink = ytErr;

    const liveErr = validateHttpUrl(projectForm.liveLink, 'Live Link');
    if (liveErr) nextErrors.liveLink = liveErr;

    const gitErr = validateHttpUrl(projectForm.githubLink, 'GitHub Link');
    if (gitErr) nextErrors.githubLink = gitErr;

    if (existingImages.length + newImageFiles.length === 0) {
      nextErrors.images = 'Please upload at least 1 project image';
    }

    setProjectErrors(nextErrors);
    const firstError = Object.values(nextErrors)[0];
    if (firstError) {
      toast.error(firstError);
      return;
    }

    setSubmitting(true);
    try {
      const combinedDesc = [projectForm.challenge, projectForm.solution]
        .map((s) => String(s || '').trim())
        .filter((s) => stripRichText(s).length > 0)
        .join('<br /><br />');

      const fd = new FormData();
      fd.append('title', projectForm.title);
      fd.append('category', projectForm.category);
      fd.append('highlights', JSON.stringify(parsedHighlights));
      fd.append('challenge', projectForm.challenge);
      fd.append('solution', projectForm.solution);
      fd.append('results', JSON.stringify(cleanResults));
      fd.append('clientQuote', projectForm.clientQuote);
      fd.append('description', combinedDesc);
      fd.append('techStack', JSON.stringify(cleanTechStack));
      fd.append('youtubeLink', projectForm.youtubeLink.trim());
      fd.append('liveLink', projectForm.liveLink.trim());
      fd.append('githubLink', projectForm.githubLink.trim());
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
        toast.success('Project added & images uploaded');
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

  const handleDeleteProject = (proj) => {
    showDeleteConfirmToast(`Delete project "${stripRichText(proj.title)}"?`, async () => {
      try {
        await projectApi.remove(proj._id);
        toast.success('Project deleted');
        if (viewingProject?._id === proj._id) setViewingProject(null);
        fetchData();
      } catch (err) {
        toast.error(err.message);
      }
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Page Header + View Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Categories &amp; Project Library
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Browse all categories, view complete project details &amp; galleries, or add new builds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {/* View Toggle: Projects vs Full Categories List */}
          <div className="inline-flex items-center p-1 rounded-xl bg-blue-100/70 border border-blue-200/70 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => switchViewMode('projects')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${viewMode === 'projects'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-slate-600 hover:text-blue-700'
                }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Projects ({projects.length})
            </button>
            <button
              type="button"
              onClick={() => switchViewMode('categories')}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${viewMode === 'categories'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-slate-600 hover:text-blue-700'
                }`}
            >
              <List className="w-3.5 h-3.5" />
              All Categories ({categories.length})
            </button>
          </div>

          <button
            type="button"
            onClick={openAddCategory}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-blue-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </button>

          <button
            type="button"
            onClick={openAddProject}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-blue-500/20 transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Project
          </button>
        </div>
      </div>

      {/* ==================== TAB A: FULL CATEGORIES DIRECTORY VIEW ==================== */}
      {viewMode === 'categories' ? (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-blue-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="text-sm font-bold text-slate-900">
              All Categories Directory ({filteredCategories.length})
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={categorySearch}
                onChange={(e) => setCategorySearch(e.target.value)}
                placeholder="Search category name or description..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-blue-200 p-12 text-center text-sm text-slate-500">
              No categories found.
            </div>
          ) : (
            <>
              {/* Mobile Cards View (< 768px) */}
              <div className="md:hidden space-y-3">
                {paginatedCategories.map((cat) => (
                  <div
                    key={cat._id}
                    className="bg-white rounded-2xl border border-blue-100 p-4 shadow-2xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: cat.accentColor || '#2563EB' }}
                        />
                        <span className="font-bold text-slate-900 text-sm truncate">{cat.name}</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-blue-700 border border-sky-100 text-xs font-bold shrink-0">
                        {cat.projectCount ?? 0} projects
                      </span>
                    </div>

                    {cat.description && (
                      <p className="text-xs text-slate-600 leading-relaxed">{cat.description}</p>
                    )}

                    <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
                      <CategoryActions
                        cat={cat}
                        onViewProjects={(catId) => {
                          setSelectedCategory(catId);
                          switchViewMode('projects');
                        }}
                        onGenerate={(catId) => navigate(`/generator?categoryId=${catId}`)}
                        onEdit={openEditCategory}
                        onDelete={handleDeleteCategory}
                        pushIconsRight
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Tablet / Laptop / Desktop Table View (>= 768px) */}
              <div className="hidden md:block bg-white rounded-2xl border border-blue-100 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#EEF5FF] border-b border-blue-100 text-xs uppercase text-slate-600">
                      <tr>
                        <th className="px-5 py-3.5 font-semibold">Category</th>
                        <th className="px-5 py-3.5 font-semibold">Description</th>
                        <th className="px-5 py-3.5 font-semibold">Projects</th>
                        <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedCategories.map((cat) => (
                        <tr key={cat._id} className="hover:bg-[#F7FAFF] transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2.5">
                              <span
                                className="w-3 h-3 rounded-full shrink-0"
                                style={{ backgroundColor: cat.accentColor || '#2563EB' }}
                              />
                              <span className="font-bold text-slate-900">{cat.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-xs text-slate-600 max-w-md">
                            {cat.description || '—'}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span className="px-2.5 py-1 rounded-full bg-sky-50 text-blue-700 border border-sky-100 text-xs font-bold">
                              {cat.projectCount ?? 0} projects
                            </span>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2">
                              <CategoryActions
                                cat={cat}
                                onViewProjects={(catId) => {
                                  setSelectedCategory(catId);
                                  switchViewMode('projects');
                                }}
                                onGenerate={(catId) => navigate(`/generator?categoryId=${catId}`)}
                                onEdit={openEditCategory}
                                onDelete={handleDeleteCategory}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <Pagination
                currentPage={catPage}
                totalPages={catTotalPages}
                totalItems={catTotalItems}
                pageSize={catPageSize}
                onPageChange={setCatPage}
                onPageSizeChange={setCatPageSize}
                pageSizeOptions={[5, 10, 20, 50]}
                itemLabel="categories"
              />
            </>
          )}
        </div>
      ) : (
        /* ==================== TAB B: SIDEBAR + PROJECTS GRID ==================== */
        <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start">
          {/* LEFT: SCALABLE CATEGORY SIDEBAR */}
          <aside className="bg-white rounded-2xl border border-blue-100 shadow-2xs overflow-hidden lg:sticky lg:top-22">
            <div className="px-4 py-3.5 border-b border-blue-100 bg-gradient-to-r from-[#EBF4FF] to-[#EEF0FF] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Categories</h2>
                <span className="text-[11px] text-slate-600">{categories.length} total</span>
              </div>
              <button
                type="button"
                onClick={() => switchViewMode('categories')}
                className="text-[11px] font-bold text-blue-700 hover:underline cursor-pointer"
              >
                See All List
              </button>
            </div>

            <div className="p-3 border-b border-slate-100">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  placeholder="Search categories..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="p-2 max-h-56 lg:max-h-[460px] overflow-y-auto space-y-0.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${selectedCategory === 'all'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'text-slate-700 hover:bg-blue-50/70'
                  }`}
              >
                <span className="flex items-center gap-2">
                  <FolderOpen className="w-3.5 h-3.5" />
                  All Projects
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] ${selectedCategory === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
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
                      className={`group flex items-center justify-between rounded-xl px-2.5 py-2 transition-colors ${active ? 'bg-sky-50 text-blue-900 border border-blue-200/70' : 'text-slate-700 hover:bg-slate-50'
                        }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(cat._id)}
                        className="flex-1 flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: cat.accentColor || '#2563EB' }}
                        />
                        <span className="text-xs font-semibold truncate">{cat.name}</span>
                      </button>

                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <div className="flex lg:hidden lg:group-hover:flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => openEditCategory(cat)}
                            title="Edit category"
                            className="p-1 rounded hover:bg-white text-slate-400 hover:text-blue-700 cursor-pointer"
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
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${active ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-500'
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

          {/* RIGHT: PROJECTS WORKSPACE */}
          <section className="space-y-5 min-w-0">
            <div className="bg-white rounded-2xl border border-blue-100 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {selectedCategoryObj ? selectedCategoryObj.name : 'All Projects'}
                  <span className="ml-2 text-xs font-normal text-slate-500">
                    ({filteredProjects.length} shown)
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
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-blue-200 text-blue-700 text-xs font-semibold cursor-pointer"
                >
                  Search
                </button>
              </form>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-72 rounded-2xl bg-blue-100/60 animate-pulse" />
                ))}
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-blue-200 p-8 sm:p-12 text-center">
                <p className="text-slate-600 text-sm font-medium">
                  No projects found in this selection.
                </p>
                <button
                  type="button"
                  onClick={openAddProject}
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Project
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {paginatedProjects.map((proj) => {
                  const imgs = proj.images || [];
                  const coverImg = imgs[0]?.url || '';
                  return (
                    <div
                      key={proj._id}
                      className="bg-white rounded-2xl border border-blue-100 overflow-hidden shadow-2xs hover:border-blue-300 hover:shadow-md transition-all flex flex-col"
                    >
                      <div
                        onClick={() => openProjectDetail(proj)}
                        className="relative h-44 bg-slate-100 border-b border-slate-100 cursor-pointer group"
                      >
                        {coverImg && (
                          <img
                            src={resolveAssetUrl(coverImg)}
                            alt={stripRichText(proj.title)}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                        )}

                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur text-[11px] font-semibold text-blue-700 border border-blue-100 shadow-xs">
                          {proj.category?.name || 'Category'}
                        </span>

                        {imgs.length > 1 && (
                          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/75 text-white text-[10px] font-semibold">
                            <Images className="w-3 h-3" />
                            {imgs.length} photos
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleFeatured(proj);
                          }}
                          title={proj.isFeatured ? 'Featured in Top 5' : 'Mark as Featured'}
                          className={`absolute top-3 right-3 p-1.5 rounded-lg border shadow-xs transition-colors cursor-pointer ${proj.isFeatured
                              ? 'bg-amber-50 border-amber-200 text-amber-500'
                              : 'bg-white/95 border-slate-200 text-slate-400 hover:text-amber-500'
                            }`}
                        >
                          <Star className={`w-3.5 h-3.5 ${proj.isFeatured ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h3
                            onClick={() => openProjectDetail(proj)}
                            className="text-sm font-bold text-slate-900 hover:text-blue-700 line-clamp-1 cursor-pointer"
                          >
                            {stripRichText(proj.title)}
                          </h3>
                          <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                            {stripRichText(proj.challenge || proj.description)}
                          </p>

                          {proj.techStack?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-3">
                              {proj.techStack.slice(0, 3).map((tech, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded-md bg-sky-50 text-blue-700 text-[10px] font-medium"
                                >
                                  {stripRichText(tech)}
                                </span>
                              ))}
                              {proj.techStack.length > 3 && (
                                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">
                                  +{proj.techStack.length - 3} more
                                </span>
                              )}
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
                                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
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
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:underline"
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
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openProjectDetail(proj)}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                              title="View Full Details"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditProject(proj)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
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

            <Pagination
              currentPage={projPage}
              totalPages={projTotalPages}
              totalItems={projTotalItems}
              pageSize={projPageSize}
              onPageChange={setProjPage}
              onPageSizeChange={setProjPageSize}
              pageSizeOptions={[6, 9, 12, 24]}
              itemLabel="projects"
            />
          </section>
        </div>
      )}

      {/* ==================== FULL PROJECT DETAIL MODAL (GALLERY + FULL INFO) ==================== */}
      {viewingProject && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-blue-100">
            {/* Sticky Modal Top Header */}
            <div className="shrink-0 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-blue-100 bg-gradient-to-r from-[#EBF4FF] to-[#EEF0FF] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <span className="px-2.5 py-1 rounded-lg bg-white text-blue-700 border border-blue-200 text-xs font-bold shrink-0">
                  {viewingProject.category?.name || 'Project'}
                </span>
                {viewingProject.isFeatured && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold shrink-0">
                    <Star className="w-3 h-3 fill-current" /> Top 5 Featured
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setViewingProject(null)}
                className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-slate-600 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1">
              {/* Interactive Multi-Image Gallery */}
              {(() => {
                const imgs = viewingProject.images || [];
                const activeImg = imgs[activeImageIdx]?.url || imgs[0]?.url || '';
                return (
                  <div className="space-y-3">
                    <div className="relative rounded-2xl overflow-hidden border border-blue-100 bg-slate-100 h-52 sm:h-72 md:h-80">
                      {activeImg && (
                        <img
                          src={resolveAssetUrl(activeImg)}
                          alt={stripRichText(viewingProject.title)}
                          className="w-full h-full object-contain bg-slate-950/5"
                        />
                      )}
                      {imgs.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveImageIdx((prev) => (prev - 1 + imgs.length) % imgs.length)
                            }
                            className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveImageIdx((prev) => (prev + 1) % imgs.length)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-xs font-semibold">
                            {activeImageIdx + 1} / {imgs.length}
                          </span>
                        </>
                      )}
                    </div>

                    {imgs.length > 1 && (
                      <div className="flex gap-2.5 overflow-x-auto pb-1">
                        {imgs.map((img, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setActiveImageIdx(idx)}
                            className={`w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${activeImageIdx === idx
                                ? 'border-blue-600 shadow-sm'
                                : 'border-slate-200 opacity-70 hover:opacity-100'
                              }`}
                          >
                            <img
                              src={resolveAssetUrl(img.url)}
                              alt={`Screenshot ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Full Case Study Info */}
              <div className="space-y-4">
                <div>
                  <h2
                    className="text-xl font-extrabold text-slate-900"
                    dangerouslySetInnerHTML={{
                      __html: formatRichHtml(viewingProject.title, { multiline: false }),
                    }}
                  />
                  {viewingProject.highlights?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {viewingProject.highlights.map((tag, hIdx) => (
                        <span
                          key={hIdx}
                          className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-100 text-xs font-semibold"
                          dangerouslySetInnerHTML={{
                            __html: formatRichHtml(tag, { multiline: false }),
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {(viewingProject.challenge || viewingProject.description) && (
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      {viewingProject.challenge ? 'Challenge' : 'Overview'}
                    </div>
                    <p
                      className="text-sm text-slate-700 leading-relaxed whitespace-pre-line"
                      dangerouslySetInnerHTML={{
                        __html: formatRichHtml(
                          viewingProject.challenge || viewingProject.description
                        ),
                      }}
                    />
                  </div>
                )}

                {viewingProject.solution && (
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      Solution
                    </div>
                    <p
                      className="text-sm text-slate-700 leading-relaxed whitespace-pre-line"
                      dangerouslySetInnerHTML={{
                        __html: formatRichHtml(viewingProject.solution),
                      }}
                    />
                  </div>
                )}

                {viewingProject.results?.length > 0 && (
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      Results
                    </div>
                    <ul className="space-y-1 text-sm text-slate-700 list-disc pl-5">
                      {viewingProject.results.map((resLine, rIdx) => (
                        <li
                          key={rIdx}
                          dangerouslySetInnerHTML={{
                            __html: formatRichHtml(resLine, { multiline: false }),
                          }}
                        />
                      ))}
                    </ul>
                  </div>
                )}

                {viewingProject.clientQuote && (
                  <div className="bg-slate-50 border-l-4 border-emerald-500 rounded-r-xl p-3.5 text-sm italic text-slate-700">

                    <span
                      dangerouslySetInnerHTML={{
                        __html: formatRichHtml(viewingProject.clientQuote, { multiline: false }),
                      }}
                    />

                  </div>
                )}
              </div>

              {/* Complete Tech Stack */}
              {viewingProject.techStack?.length > 0 && (
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Tech Stack
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {viewingProject.techStack.map((tech, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full bg-sky-50 text-blue-700 border border-sky-100 text-xs font-semibold"
                        dangerouslySetInnerHTML={{
                          __html: formatRichHtml(tech, { multiline: false }),
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* All Project Links + Edit Action */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  {viewingProject.liveLink && (
                    <a
                      href={viewingProject.liveLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Live Site
                    </a>
                  )}
                  {viewingProject.githubLink && (
                    <a
                      href={viewingProject.githubLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
                    >
                      <Github className="w-3.5 h-3.5" />
                      View GitHub
                    </a>
                  )}
                  {viewingProject.youtubeLink && (
                    <a
                      href={viewingProject.youtubeLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      Watch YouTube Demo
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openEditProject(viewingProject)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-blue-200 bg-sky-50 hover:bg-sky-100 text-blue-700 text-xs font-semibold cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Project
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CATEGORY MODAL ==================== */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-blue-100">
            <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-blue-100 bg-gradient-to-r from-[#EBF4FF] to-[#EEF0FF] flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {editingCat ? 'Edit Category' : 'Create Category'}
              </h2>
              <button
                type="button"
                onClick={() => setShowCatModal(false)}
                className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white/80 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} noValidate className="flex flex-col flex-1 min-h-0">
              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={catForm.name}
                    onChange={(e) => handleCategoryNameInput(e.target.value)}
                    onBlur={() => {
                      if (catForm.name.trim()) {
                        setCatErrors((prev) => ({
                          ...prev,
                          name: validateCategoryName(catForm.name) || '',
                        }));
                      }
                    }}
                    placeholder="e.g., MERN Stack, WordPress, Web3"
                    className={`w-full px-3 py-2 rounded-xl border text-sm focus:outline-none ${catErrors.name
                        ? 'border-red-400 focus:border-red-500 bg-red-50/30'
                        : 'border-slate-300 focus:border-blue-500'
                      }`}
                  />
                  {catErrors.name ? (
                    <p className="mt-1 text-[11px] font-medium text-red-600">{catErrors.name}</p>
                  ) : (
                    <p className="mt-1 text-[11px] text-slate-500">
                      Letters &amp; numbers allowed with words (e.g., MERN Stack, Web3)
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={catForm.description}
                    onChange={(e) => {
                      setCatForm({ ...catForm, description: e.target.value });
                      setCatErrors((prev) => ({ ...prev, description: '' }));
                    }}
                    className={`w-full px-3 py-2 rounded-xl border text-sm focus:outline-none ${catErrors.description
                        ? 'border-red-400 focus:border-red-500 bg-red-50/30'
                        : 'border-slate-300 focus:border-blue-500'
                      }`}
                  />
                  {catErrors.description && (
                    <p className="mt-1 text-[11px] font-medium text-red-600">{catErrors.description}</p>
                  )}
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
              </div>

              <div className="shrink-0 px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCatModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {editingCat ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ADD / EDIT PROJECT MODAL ==================== */}
      {showProjectModal && (
        <RichTextProvider>
          <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-blue-100">
              {/* Fixed Sticky Header (Never clips at top) */}
              <div className="shrink-0 px-5 sm:px-6 py-4 border-b border-blue-100 bg-gradient-to-r from-[#EBF4FF] to-[#EEF0FF] flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {editingProject ? 'Edit Project' : 'Add New Project'}
                  </h2>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Select any word (or click a box) and use the toolbar below to style Font, Size, Color &amp; Bold.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-slate-600 cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Sticky Rich Text Formatting Toolbar inside Modal */}
              <RichTextToolbar
                compact
                className="rounded-none border-x-0 border-t-0 border-b border-blue-100 shrink-0 px-5 sm:px-6"
              />

              <form onSubmit={handleSaveProject} noValidate className="flex flex-col flex-1 min-h-0">
                {/* Independently Scrollable Form Body */}
                <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Project Name *
                      </label>
                      <RichTextField
                        value={projectForm.title}
                        onChange={(val) => {
                          setProjectForm({ ...projectForm, title: val });
                          const plain = stripRichText(val);
                          setProjectErrors((prev) => {
                            if (TITLE_INVALID_CHARS_REGEX.test(plain)) {
                              return { ...prev, title: validateProjectTitle(val, 'Project name', 120) || '' };
                            }
                            if (prev.title) {
                              return { ...prev, title: validateProjectTitle(val, 'Project name', 120) || '' };
                            }
                            return prev;
                          });
                        }}
                        onBlurField={() => {
                          if (stripRichText(projectForm.title)) {
                            setProjectErrors((prev) => ({
                              ...prev,
                              title: validateProjectTitle(projectForm.title, 'Project name', 120) || '',
                            }));
                          }
                        }}
                        label="Project Name"
                        placeholder="e.g., FinFlow SaaS, iphone-15 Store"
                        defaultBold
                        className={`text-sm py-2 ${projectErrors.title ? 'border-red-400' : ''}`}
                      />
                      {projectErrors.title ? (
                        <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.title}</p>
                      ) : (
                        <p className="mt-1 text-[11px] text-slate-500">
                          Letters &amp; numbers allowed with words (e.g., FinFlow SaaS, iphone-15)
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700">Category *</label>
                        <button
                          type="button"
                          onClick={() => {
                            setQuickCatOpen(!quickCatOpen);
                            setQuickCatError('');
                          }}
                          className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                        >
                          {quickCatOpen ? 'Cancel' : '+ Quick Add'}
                        </button>
                      </div>

                      {quickCatOpen ? (
                        <div>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={quickCatName}
                              onChange={(e) => handleQuickCatNameInput(e.target.value)}
                              onBlur={() => {
                                if (quickCatName.trim()) {
                                  setQuickCatError(validateCategoryName(quickCatName) || '');
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleQuickCreateCategory();
                                }
                              }}
                              placeholder="e.g., MERN Stack, Web3"
                              className={`flex-1 px-2.5 py-2 rounded-xl border text-sm focus:outline-none ${quickCatError ? 'border-red-400 bg-red-50/30' : 'border-blue-300'
                                }`}
                            />
                            <button
                              type="button"
                              onClick={handleQuickCreateCategory}
                              className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          </div>
                          {quickCatError && (
                            <p className="mt-1 text-[11px] font-medium text-red-600">{quickCatError}</p>
                          )}
                        </div>
                      ) : (
                        <div>
                          <select
                            required
                            value={projectForm.category}
                            onChange={(e) => {
                              setProjectForm({ ...projectForm, category: e.target.value });
                              setProjectErrors((prev) => ({ ...prev, category: '' }));
                            }}
                            className={`w-full px-3 py-2 rounded-xl border text-sm bg-white ${projectErrors.category ? 'border-red-400' : 'border-slate-300'
                              }`}
                          >
                            <option value="">Select category</option>
                            {categories.map((cat) => (
                              <option key={cat._id} value={cat._id}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                          {projectErrors.category && (
                            <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.category}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-700">
                        Highlight Badges / Tags (Press Enter or Add)
                      </label>
                      <span className="text-[11px] font-semibold text-blue-700">
                        {(Array.isArray(projectForm.highlights) ? projectForm.highlights : []).length} added
                      </span>
                    </div>
                    <RichTagListField
                      items={projectForm.highlights}
                      onChange={(items) => {
                        setProjectForm({ ...projectForm, highlights: items });
                        setProjectErrors((prev) => ({ ...prev, highlights: '' }));
                      }}
                      draft={highlightsDraft}
                      onDraftChange={(val) => {
                        setHighlightsDraft(val);
                        setProjectErrors((prev) => ({ ...prev, highlights: '' }));
                      }}
                      validateItem={(item) => validateTagItem(item, 'Highlight badge', { requireWord: true })}
                      label="Highlight Badges"
                      placeholder="e.g., Beauty & Cosmetics, Shark Tank India — press Enter or paste comma-separated list"
                    />
                    {projectErrors.highlights && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.highlights}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Challenge *
                      </label>
                      <RichTextField
                        value={projectForm.challenge}
                        onChange={(val) => {
                          setProjectForm({ ...projectForm, challenge: val });
                          setProjectErrors((prev) => ({ ...prev, challenge: '' }));
                        }}
                        label="Challenge"
                        placeholder="Client problem or business requirement..."
                        multiline
                        minHeightClass="min-h-[84px]"
                        className={`text-sm py-2 ${projectErrors.challenge ? 'border-red-400' : ''}`}
                      />
                      {projectErrors.challenge && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.challenge}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Solution
                      </label>
                      <RichTextField
                        value={projectForm.solution}
                        onChange={(val) => {
                          setProjectForm({ ...projectForm, solution: val });
                          setProjectErrors((prev) => ({ ...prev, solution: '' }));
                        }}
                        label="Solution"
                        placeholder="Architecture, key features & approach built..."
                        multiline
                        minHeightClass="min-h-[84px]"
                        className={`text-sm py-2 ${projectErrors.solution ? 'border-red-400' : ''}`}
                      />
                      {projectErrors.solution && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.solution}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Results / Key Outcomes
                    </label>
                    <RichBulletListField
                      items={projectForm.results}
                      onChange={(items) => {
                        setProjectForm({ ...projectForm, results: items });
                        setProjectErrors((prev) => ({ ...prev, results: '' }));
                      }}
                      labelPrefix="Result"
                      placeholder="Type outcome bullet and press Enter..."
                      addButtonLabel="Add Result Bullet"
                    />
                    {projectErrors.results && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.results}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Client Testimonial Quote (Optional 5★ highlight box)
                    </label>
                    <RichTextField
                      value={projectForm.clientQuote}
                      onChange={(val) => {
                        setProjectForm({ ...projectForm, clientQuote: val });
                        setProjectErrors((prev) => ({ ...prev, clientQuote: '' }));
                      }}
                      label="Client Quote"
                      placeholder="Optional short client feedback quote shown at bottom of case study..."
                      className={`text-sm py-2 ${projectErrors.clientQuote ? 'border-red-400' : ''}`}
                    />
                    {projectErrors.clientQuote && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.clientQuote}</p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-700">
                        Technologies Used (Press Enter or Add)
                      </label>
                      <span className="text-[11px] font-semibold text-blue-700">
                        {(Array.isArray(projectForm.techStack) ? projectForm.techStack : []).length} added
                      </span>
                    </div>
                    <RichTagListField
                      items={projectForm.techStack}
                      onChange={(items) => {
                        setProjectForm({ ...projectForm, techStack: items });
                        setProjectErrors((prev) => ({ ...prev, techStack: '' }));
                      }}
                      draft={techStackDraft}
                      onDraftChange={(val) => {
                        setTechStackDraft(val);
                        setProjectErrors((prev) => ({ ...prev, techStack: '' }));
                      }}
                      validateItem={(item) => validateTagItem(item, 'Tech stack', { requireWord: false, maxLen: 80 })}
                      label="Tech Stack"
                      placeholder="e.g., AWS (EC2, S3) — press Enter or paste comma-separated list"
                    />
                    {projectErrors.techStack && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.techStack}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        YouTube Demo Link
                      </label>
                      <input
                        type="url"
                        value={projectForm.youtubeLink}
                        onChange={(e) => {
                          setProjectForm({ ...projectForm, youtubeLink: e.target.value });
                          setProjectErrors((prev) => ({ ...prev, youtubeLink: '' }));
                        }}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className={`w-full px-3 py-2 rounded-xl border text-sm ${projectErrors.youtubeLink ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                          }`}
                      />
                      {projectErrors.youtubeLink && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.youtubeLink}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Live Link
                      </label>
                      <input
                        type="url"
                        value={projectForm.liveLink}
                        onChange={(e) => {
                          setProjectForm({ ...projectForm, liveLink: e.target.value });
                          setProjectErrors((prev) => ({ ...prev, liveLink: '' }));
                        }}
                        placeholder="https://your-live-project.com"
                        className={`w-full px-3 py-2 rounded-xl border text-sm ${projectErrors.liveLink ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                          }`}
                      />
                      {projectErrors.liveLink && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.liveLink}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        GitHub Link
                      </label>
                      <input
                        type="url"
                        value={projectForm.githubLink}
                        onChange={(e) => {
                          setProjectForm({ ...projectForm, githubLink: e.target.value });
                          setProjectErrors((prev) => ({ ...prev, githubLink: '' }));
                        }}
                        placeholder="https://github.com/username/repo"
                        className={`w-full px-3 py-2 rounded-xl border text-sm ${projectErrors.githubLink ? 'border-red-400 bg-red-50/30' : 'border-slate-300'
                          }`}
                      />
                      {projectErrors.githubLink && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.githubLink}</p>
                      )}
                    </div>
                  </div>

                  {/* Multiple Images Upload */}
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
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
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
                            className="relative group rounded-lg overflow-hidden border border-blue-200 h-16 bg-slate-100"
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

                    <label
                      className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed text-xs font-semibold cursor-pointer ${projectErrors.images
                          ? 'border-red-400 bg-red-50/40 text-red-700'
                          : 'border-blue-200 bg-[#F7FAFF] hover:bg-blue-50 text-blue-700'
                        }`}
                    >
                      <Upload className={`w-4 h-4 ${projectErrors.images ? 'text-red-500' : 'text-blue-600'}`} />
                      <span>Choose One or Multiple Screenshots</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleMultipleImageSelect}
                        className="hidden"
                      />
                    </label>
                    {projectErrors.images && (
                      <p className="mt-1 text-[11px] font-medium text-red-600">{projectErrors.images}</p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <label className="inline-flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={projectForm.isFeatured}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, isFeatured: e.target.checked })
                        }
                        className="w-4 h-4 mt-0.5 rounded text-blue-600"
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

                </div>

                {/* Sticky Footer Actions */}
                <div className="shrink-0 px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowProjectModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer shadow-xs"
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
        </RichTextProvider>
      )}
    </div>
  );
}
