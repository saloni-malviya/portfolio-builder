import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderPlus,
  Layers,
  Wand2,
  FileDown,
  ArrowRight,
  FileText,
  FolderKanban,
  FileCheck2,
  Sparkles,
  CheckCircle2,
  Link2,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi, portfolioApi, projectApi } from '../api/services';
import { formatDate, getPublicShareUrl } from '../utils/url';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [portfolios, setPortfolios] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, projRes, portRes] = await Promise.all([
          categoryApi.getAll(),
          projectApi.getAll(),
          portfolioApi.getAll(),
        ]);
        setCategories(catRes.data || []);
        setProjects(projRes.data || []);
        setPortfolios(portRes.data || []);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // Show top 6 categories sorted by project count so dashboard stays clean even with 50+ categories
  const topCategories = useMemo(() => {
    return [...categories]
      .sort((a, b) => (b.projectCount || 0) - (a.projectCount || 0))
      .slice(0, 6);
  }, [categories]);

  const recentPortfolios = useMemo(() => portfolios.slice(0, 5), [portfolios]);

  const handleCopyShareLink = async (item) => {
    const url = getPublicShareUrl(item.shareId || item._id);
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Public share link copied!');
    } catch {
      toast.error('Unable to copy link');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="h-44 rounded-3xl bg-blue-100/70 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          <div className="h-28 rounded-2xl bg-blue-100/60 animate-pulse" />
          <div className="h-28 rounded-2xl bg-blue-100/60 animate-pulse" />
          <div className="h-28 rounded-2xl bg-blue-100/60 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
      {/* Light Sky-Blue to Soft Lavender Hero Banner (matching reference palette) */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#B8D7FF] via-[#CEE2FF] to-[#E2E4FF] border border-blue-200/70 p-5 sm:p-7 lg:p-9 shadow-sm shadow-blue-900/5 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6 lg:gap-7 items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/75 border border-white text-blue-700 text-xs font-bold mb-4 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5" />
            Portfolio Builder Studio
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight text-slate-900">
            Generate Shareable Portfolios in One Click
          </h1>
          <p className="text-slate-700 text-sm mt-3 leading-relaxed max-w-xl">
            Organize projects by category, pick any domain (such as MERN Stack or WordPress),
            automatically pull live project counts (<strong className="text-blue-800">15+</strong>) &amp;
            Top 5 featured builds, preview your deck, and export a PDF or public link.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-5 sm:mt-6">
            <Link
              to="/generator"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm shadow-blue-600/20 transition-colors"
            >
              <Wand2 className="w-4 h-4" />
              Generate Portfolio
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/85 hover:bg-white text-blue-700 border border-blue-200 text-sm font-semibold transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
              Categories &amp; Projects
            </Link>
          </div>
        </div>

        {/* Light Frosted Glass Workflow Card */}
        <div className="rounded-2xl bg-white/75 backdrop-blur-md border border-white/90 p-5 space-y-3.5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Quick 3-Step Workflow
          </div>
          {[
            { step: '01', title: 'Add Categories & Projects', desc: 'Store multi-images, tech stack, Live, GitHub & YouTube links' },
            { step: '02', title: 'Customize Live Template', desc: 'Auto-loads live count + Top 5 projects with side editing' },
            { step: '03', title: 'Preview, Save & Share', desc: 'Download A4 PDF or copy a public shareable portfolio link' },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                {item.step}
              </span>
              <div>
                <div className="text-sm font-bold text-slate-900 leading-tight">{item.title}</div>
                <div className="text-xs text-slate-600 mt-0.5">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3 Clean Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-2xs flex items-start justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Categories</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1.5">{categories.length}</div>
            <div className="text-xs text-blue-600 font-semibold mt-1">Active service domains</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-sky-50 text-blue-600 border border-sky-100 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-2xs flex items-start justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Projects</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1.5">{projects.length}</div>
            <div className="text-xs text-indigo-600 font-semibold mt-1">Ready for portfolios</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
            <FolderKanban className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-blue-100 p-5 shadow-2xs flex items-start justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Saved Portfolios</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1.5">{portfolios.length}</div>
            <div className="text-xs text-emerald-600 font-semibold mt-1">PDFs &amp; shared links</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
            <FileCheck2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Quick Generate by Category (Capped at Top 6 to stay clean) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Quick Generate by Category</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing top {topCategories.length} of {categories.length} categories — select one to load its live count and Top 5 projects.
            </p>
          </div>
          <Link
            to="/projects?view=categories"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            View All {categories.length} Categories <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {topCategories.map((cat) => (
            <div
              key={cat._id}
              className="bg-white rounded-2xl border border-blue-100 overflow-hidden shadow-2xs hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between"
            >
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: cat.accentColor || '#3B82F6' }}
              />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.accentColor || '#3B82F6' }}
                      />
                      <h3 className="text-base font-bold text-slate-900 truncate">{cat.name}</h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-sky-50 text-blue-700 border border-sky-100 text-xs font-bold shrink-0">
                      {cat.projectCount > 0 ? `${cat.projectCount}+` : '0'} Projects
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-3 leading-relaxed line-clamp-2">
                    {cat.description || 'Generate a tailored portfolio from saved projects in this category.'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Top {Math.min(cat.projectCount || 0, 5)} auto-pick
                  </span>
                  <button
                    type="button"
                    disabled={cat.projectCount === 0}
                    onClick={() => navigate(`/generator?categoryId=${cat._id}`)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Generate</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recently Generated Portfolios (Capped at Latest 5) */}
      <div className="bg-white rounded-2xl border border-blue-100 p-4 sm:p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recently Generated Portfolios</h2>
            <p className="text-xs text-slate-500">
              Showing latest {recentPortfolios.length} of {portfolios.length} saved portfolios.
            </p>
          </div>
          <Link to="/portfolios" className="text-xs font-bold text-blue-600 hover:underline">
            View All ({portfolios.length})
          </Link>
        </div>

        {recentPortfolios.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 bg-[#F7FAFF] border border-dashed border-blue-200 rounded-xl">
            No saved portfolios yet. Choose any category above to create your first portfolio.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentPortfolios.map((item) => (
              <div
                key={item._id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-blue-600 border border-sky-100 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{item.portfolioTitle}</div>
                    <div className="text-xs text-slate-500">
                      <span className="text-blue-600 font-semibold">{item.categoryNameSnapshot}</span> · Count:{' '}
                      <strong>{item.displayCountText}</strong> · {item.selectedProjects?.length || 0} Featured ·{' '}
                      {formatDate(item.createdAt)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyShareLink(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-blue-200 bg-sky-50/70 hover:bg-sky-100 text-blue-700 text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    Copy Link
                  </button>
                  <Link
                    to={`/share/${item.shareId || item._id}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    View
                  </Link>
                  <Link
                    to={`/generator/${item._id}`}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                  >
                    Edit
                  </Link>
                  <a
                    href={portfolioApi.getPdfUrl(item._id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    PDF
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
