import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Wand2,
  FileArchive,
  Sparkles,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Categories & Projects', icon: FolderKanban },
  { to: '/generator', label: 'Generate Portfolio', icon: Wand2 },
  { to: '/portfolios', label: 'Saved Portfolios', icon: FileArchive },
];

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#F4F8FF] flex flex-col">
      <header className="no-print sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-blue-100 shadow-2xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <NavLink to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#60A5FA] via-[#3B82F6] to-[#6366F1] text-white flex items-center justify-center shadow-sm shadow-blue-400/25 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-slate-900 leading-tight text-sm sm:text-base tracking-tight">
                Portfolio<span className="text-blue-600">Forge</span>
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                Dynamic Portfolio Studio
              </div>
            </div>
          </NavLink>

          <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto py-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#DCEBFF] to-[#E6E9FF] text-blue-800 border border-blue-200/80 shadow-2xs'
                        : 'text-slate-600 hover:bg-blue-50/70 hover:text-blue-700 border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
