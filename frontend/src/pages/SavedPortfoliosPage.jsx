import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileDown, Pencil, Printer, Trash2, Plus, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { portfolioApi } from '../api/services';
import { formatDate } from '../utils/url';

export default function SavedPortfoliosPage() {
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPortfolios = async () => {
    try {
      const res = await portfolioApi.getAll();
      setPortfolios(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolios();
  }, []);

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete saved portfolio "${item.portfolioTitle}"?`)) return;
    try {
      await portfolioApi.remove(item._id);
      toast.success('Portfolio deleted');
      loadPortfolios();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Saved Portfolios</h1>
        </div>
        <Link
          to="/generator"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-500/20"
        >
          <Plus className="w-4 h-4" />
          New Portfolio
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : portfolios.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <div className="text-slate-700 font-semibold">No portfolios generated yet</div>
          <p className="text-xs text-slate-500 mt-1">
            Go to 'Generate Portfolio', select a category, and create your first PDF.
          </p>
          <Link
            to="/generator"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
          >
            Go to Generator
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Portfolio Title</th>
                  <th className="px-5 py-3.5 font-semibold">Client</th>
                  <th className="px-5 py-3.5 font-semibold">Category</th>
                  <th className="px-5 py-3.5 font-semibold">Count / Shown</th>
                  <th className="px-5 py-3.5 font-semibold">Created</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {portfolios.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-bold text-slate-900">
                      {item.portfolioTitle}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {item.clientName || '—'}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            backgroundColor:
                              item.templateData?.accentColor ||
                              item.category?.accentColor ||
                              '#4F46E5',
                          }}
                        />
                        {item.categoryNameSnapshot}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-700">
                      <strong>{item.displayCountText}</strong> shown ·{' '}
                      {item.selectedProjects?.length || 0} featured
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/generator/${item._id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </Link>
                        <Link
                          to={`/portfolios/${item._id}/print`}
                          target="_blank"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          View
                        </Link>
                        <a
                          href={portfolioApi.getPdfUrl(item._id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          PDF
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
