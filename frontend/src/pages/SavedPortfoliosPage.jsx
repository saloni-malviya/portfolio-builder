import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileDown,
  Pencil,
  Trash2,
  Plus,
  FileText,
  Link2,
  ExternalLink,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { portfolioApi } from '../api/services';
import { formatDate, getPublicShareUrl } from '../utils/url';
import { showDeleteConfirmToast } from '../utils/confirmToast';
import Pagination, { usePagination } from '../components/Pagination';

function CategoryBadge({ item }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-100 text-blue-700 text-xs font-semibold shrink-0">
      <span
        className="w-2 h-2 rounded-full"
        style={{
          backgroundColor:
            item.templateData?.accentColor ||
            item.category?.accentColor ||
            '#2563EB',
        }}
      />
      {item.categoryNameSnapshot}
    </span>
  );
}

function PortfolioActions({ item, isCopied, onCopyLink, onDelete, pushDeleteRight = false }) {
  const shareKey = item.shareId || item._id;
  return (
    <>
      <button
        type="button"
        onClick={() => onCopyLink(item)}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-sky-50/70 hover:bg-sky-100 text-blue-700 text-xs font-semibold cursor-pointer"
      >
        {isCopied ? (
          <>
            <Check className="w-3.5 h-3.5" />
            Copied
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5" />
            Copy Link
          </>
        )}
      </button>
      <Link
        to={`/share/${shareKey}`}
        target="_blank"
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <ExternalLink className="w-3.5 h-3.5" />
        Public View
      </Link>
      <Link
        to={`/generator/${item._id}`}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
      >
        <Pencil className="w-3.5 h-3.5" />
        Edit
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
        onClick={() => onDelete(item)}
        className={`${pushDeleteRight ? 'ml-auto ' : ''}p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer`}
        title="Delete"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </>
  );
}

export default function SavedPortfoliosPage() {
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  const {
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    paginatedItems: paginatedPortfolios,
    setPage,
    setPageSize,
  } = usePagination(portfolios, { defaultPageSize: 10 });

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

  const handleCopyLink = async (item) => {
    const url = getPublicShareUrl(item.shareId || item._id);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item._id);
      toast.success('Public link copied to clipboard!');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Unable to copy link');
    }
  };

  const handleDelete = (item) => {
    showDeleteConfirmToast(`Delete saved portfolio "${item.portfolioTitle}"?`, async () => {
      try {
        await portfolioApi.remove(item._id);
        toast.success('Portfolio deleted');
        loadPortfolios();
      } catch (err) {
        toast.error(err.message);
      }
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">Saved Portfolios</h1>
        </div>
        <Link
          to="/generator"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-500/20 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          New Portfolio
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 rounded-2xl bg-blue-100/60 animate-pulse" />
          ))}
        </div>
      ) : portfolios.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-blue-200 p-12 text-center">
          <FileText className="w-10 h-10 text-blue-400 mx-auto mb-3" />
          <div className="text-slate-700 font-semibold">No portfolios generated yet</div>
          <p className="text-xs text-slate-500 mt-1">
            Go to &apos;Generate Portfolio&apos;, select a category, and create your first deck.
          </p>
          <Link
            to="/generator"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            Go to Generator
          </Link>
        </div>
      ) : (
        <>
          {/* Mobile Cards View (< 768px) */}
          <div className="md:hidden space-y-3">
            {paginatedPortfolios.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-blue-100 p-4 shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 text-sm truncate">
                      {item.portfolioTitle}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Created {formatDate(item.createdAt)}
                    </div>
                  </div>
                  <CategoryBadge item={item} />
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <PortfolioActions
                    item={item}
                    isCopied={copiedId === item._id}
                    onCopyLink={handleCopyLink}
                    onDelete={handleDelete}
                    pushDeleteRight
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Tablet / Laptop / Desktop Table View (>= 768px) */}
          <div className="hidden md:block bg-white rounded-2xl border border-blue-100 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#EEF5FF] border-b border-blue-100 text-xs uppercase text-slate-600 tracking-wide">
                  <tr>
                    <th className="px-6 py-3.5 font-semibold">Portfolio Title</th>
                    <th className="px-6 py-3.5 font-semibold">Category</th>
                    <th className="px-6 py-3.5 font-semibold">Created</th>
                    <th className="px-6 py-3.5 font-semibold text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedPortfolios.map((item) => (
                    <tr key={item._id} className="hover:bg-[#F7FAFF] transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-900 min-w-[200px]">
                        {item.portfolioTitle}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <CategoryBadge item={item} />
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center justify-center gap-2">
                          <PortfolioActions
                            item={item}
                            isCopied={copiedId === item._id}
                            onCopyLink={handleCopyLink}
                            onDelete={handleDelete}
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
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[5, 10, 20, 50]}
            itemLabel="portfolios"
          />
        </>
      )}
    </div>
  );
}
