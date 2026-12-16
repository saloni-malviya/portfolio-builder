import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Printer, FileDown } from 'lucide-react';
import { portfolioApi } from '../api/services';
import PortfolioTemplate from '../components/PortfolioTemplate';

export default function PrintPortfolioPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const isPdfRender = searchParams.get('pdf') === 'true';

  const [portfolio, setPortfolio] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await portfolioApi.getById(id);
        setPortfolio(res.data);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-red-600 font-semibold">
        {error}
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-slate-500">
        Loading portfolio print view...
      </div>
    );
  }

  return (
    <div className={isPdfRender ? 'bg-white' : 'bg-slate-200 min-h-screen py-8'}>
      {!isPdfRender && (
        <div className="no-print max-w-[210mm] mx-auto mb-4 flex items-center justify-between bg-white px-4 py-3 rounded-xl shadow-xs">
          <div className="text-sm font-bold text-slate-800">{portfolio.portfolioTitle}</div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <a
              href={portfolioApi.getPdfUrl(portfolio._id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              <FileDown className="w-4 h-4" />
              Download PDF
            </a>
          </div>
        </div>
      )}

      <PortfolioTemplate
        portfolioTitle={portfolio.portfolioTitle}
        clientName={portfolio.clientName}
        categoryName={portfolio.categoryNameSnapshot}
        totalProjectsInCategory={portfolio.totalProjectsInCategory}
        displayCountText={portfolio.displayCountText}
        selectedProjects={portfolio.selectedProjects}
        templateData={portfolio.templateData}
        editMode={false}
      />
    </div>
  );
}
