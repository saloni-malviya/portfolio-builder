import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FileDown, Sparkles } from 'lucide-react';
import { portfolioApi } from '../api/services';
import PortfolioTemplate from '../components/PortfolioTemplate';
import ResponsiveA4Preview from '../components/ResponsiveA4Preview';
import { stripRichText } from '../utils/richText';

export default function PublicPortfolioPage() {
  const { shareId } = useParams();
  const [portfolio, setPortfolio] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await portfolioApi.getPublic(shareId);
        setPortfolio(res.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [shareId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F8FF] flex items-center justify-center p-6">
        <div className="bg-white border border-blue-100 rounded-2xl px-6 py-4 text-sm font-semibold text-blue-700 shadow-xs">
          Loading shared portfolio...
        </div>
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="min-h-screen bg-[#F4F8FF] flex items-center justify-center p-6">
        <div className="bg-white border border-red-200 rounded-2xl p-8 text-center max-w-md shadow-sm">
          <div className="text-base font-bold text-slate-900">Portfolio Link Unavailable</div>
          <p className="text-xs text-slate-500 mt-1">
            {error || 'This portfolio link may have been removed or is invalid.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F8FF]">
      {/* Clean Distraction-Free Public Viewer Header */}
      <header className="no-print sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-blue-100 shadow-2xs">
        <div className="max-w-[210mm] mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#60A5FA] to-[#4F46E5] text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">
                {portfolio.portfolioTitle}
              </div>
              <div className="text-[11px] text-blue-700 font-medium truncate">
                {stripRichText(portfolio.templateData?.companyName)} · {portfolio.categoryNameSnapshot}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={portfolioApi.getPdfUrl(portfolio._id)}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>
      </header>

      <div className="py-5 sm:py-8 px-2 sm:px-4">
        <ResponsiveA4Preview>
          <PortfolioTemplate
            categoryName={portfolio.categoryNameSnapshot}
            totalProjectsInCategory={portfolio.totalProjectsInCategory}
            displayCountText={portfolio.displayCountText}
            selectedProjects={portfolio.selectedProjects}
            templateData={portfolio.templateData}
            editMode={false}
          />
        </ResponsiveA4Preview>
      </div>
    </div>
  );
}
