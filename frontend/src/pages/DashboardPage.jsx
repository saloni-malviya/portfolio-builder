import { useEffect, useState } from 'react';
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
} from 'lucide-react';
import toast from 'react-hot-toast';
import { categoryApi, portfolioApi, projectApi } from '../api/services';
import { formatDate } from '../utils/url';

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

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="h-44 rounded-3xl bg-slate-200 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="h-28 rounded-2xl bg-slate-200 animate-pulse" />
          <div className="h-28 rounded-2xl bg-slate-200 animate-pulse" />
          <div className="h-28 rounded-2xl bg-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Cohesive Brand Website Hero Section */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-600 text-white p-7 sm:p-9 shadow-lg shadow-indigo-500/15 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-7 items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-indigo-50 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Company Portfolio Studio
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
            Generate Client-Ready Portfolios in One Click
          </h1>
          <p className="text-indigo-100 text-sm mt-3 leading-relaxed max-w-xl">
            Manage all projects by technology domain, select a client category (such as MERN Stack or
            WordPress), automatically load live counts (<strong className="text-white">15+</strong>) &amp;
            Top 5 projects, customize template pages live, and download a crisp multi-page PDF.
          </p>

          <div className="flex flex-wrap gap-3 mt-6">
            <Link
              to="/generator"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-sm font-bold shadow-sm transition-colors"
            >
              <Wand2 className="w-4 h-4" />
              Generate Portfolio
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-sm font-semibold transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
              Manage Categories & Projects
            </Link>
          </div>
        </div>

        {/* Clean 3-Step Workflow Card inside Hero */}
        <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 p-5 space-y-3.5">
          <div className="text-xs font-bold uppercase tracking-wider text-indigo-100">
            Quick 3-Step Workflow
          </div>
          {[
            { step: '01', title: 'Add Categories & Projects', desc: 'Save screenshots, descriptions & YouTube demos' },
            { step: '02', title: 'Select Category & Edit Live', desc: 'Auto-loads live count + Top 5 featured builds' },
            { step: '03', title: 'Save & Export A4 PDF', desc: 'Download client-ready multi-page deck instantly' },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-3">
              <span className="w-7 h-7 rounded-lg bg-white text-indigo-700 font-extrabold text-xs flex items-center justify-center shrink-0">
                {item.step}
              </span>
              <div>
                <div className="text-sm font-bold text-white leading-tight">{item.title}</div>
                <div className="text-xs text-indigo-100/85 mt-0.5">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3 Balanced KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex items-start justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Categories</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1.5">{categories.length}</div>
            <div className="text-xs text-indigo-600 font-medium mt-1">Active service domains</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex items-start justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Projects</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1.5">{projects.length}</div>
            <div className="text-xs text-blue-600 font-medium mt-1">Ready for client decks</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <FolderKanban className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex items-start justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Saved Portfolios</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1.5">{portfolios.length}</div>
            <div className="text-xs text-emerald-600 font-medium mt-1">Generated client PDFs</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <FileCheck2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Quick Generate by Category */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Quick Generate by Category</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Choose any domain to auto-load its live count and Top 5 featured case studies into the template.
            </p>
          </div>
          <Link
            to="/projects"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            Manage All Categories <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {categories.slice(0, 6).map((cat) => (
            <div
              key={cat._id}
              className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between"
            >
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: cat.accentColor || '#4F46E5' }}
              />
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.accentColor || '#4F46E5' }}
                      />
                      <h3 className="text-base font-bold text-slate-900 truncate">{cat.name}</h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-bold shrink-0">
                      {cat.projectCount > 0 ? `${cat.projectCount}+` : '0'} Projects
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-3 leading-relaxed line-clamp-2">
                    {cat.description || 'Generate a tailored client portfolio from saved projects in this category.'}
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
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

      {/* Recent Portfolios */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recently Generated Portfolios</h2>
            <p className="text-xs text-slate-500">Open, edit details, or download client PDFs anytime.</p>
          </div>
          <Link to="/portfolios" className="text-xs font-semibold text-indigo-600 hover:underline">
            View All ({portfolios.length})
          </Link>
        </div>

        {portfolios.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 bg-slate-50/70 border border-dashed border-slate-200 rounded-xl">
            No saved client portfolios yet. Choose any category above to create your first portfolio.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {portfolios.slice(0, 5).map((item) => (
              <div
                key={item._id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">{item.portfolioTitle}</div>
                    <div className="text-xs text-slate-500">
                      <span className="text-indigo-600 font-semibold">{item.categoryNameSnapshot}</span> · Count:{' '}
                      <strong>{item.displayCountText}</strong> · {item.selectedProjects?.length || 0} Featured ·{' '}
                      {formatDate(item.createdAt)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/generator/${item._id}`}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors"
                  >
                    Edit
                  </Link>
                  <a
                    href={portfolioApi.getPdfUrl(item._id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    Download PDF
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
