import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Wand2,
  FileArchive,
  Sparkles,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Categories & Projects', icon: FolderKanban },
  { to: '/generator', label: 'Generate Portfolio', icon: Wand2 },
  { to: '/portfolios', label: 'Saved Portfolios', icon: FileArchive },
];

export default function Layout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F4F8FF] flex flex-col">
      <header className="no-print sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-blue-100 shadow-2xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#60A5FA] via-[#3B82F6] to-[#6366F1] text-white flex items-center justify-center shadow-sm shadow-blue-400/25 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-slate-900 leading-tight text-sm sm:text-base tracking-tight">
                Portfolio<span className="text-blue-600">Forge</span>
              </div>
              <div className="text-[11px] text-slate-500 font-medium hidden xs:block sm:block">
                Dynamic Portfolio Studio
              </div>
            </div>
          </NavLink>

          {/* Tablet / Laptop / Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 lg:gap-2 px-2.5 lg:px-3.5 py-2 rounded-xl text-xs lg:text-sm font-semibold whitespace-nowrap transition-all ${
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

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 rounded-xl border border-blue-100 bg-[#F7FAFF] text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-blue-100 bg-white px-4 py-3 space-y-1 shadow-sm">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#DCEBFF] to-[#E6E9FF] text-blue-800 border border-blue-200/80'
                        : 'text-slate-700 hover:bg-blue-50/70 hover:text-blue-700'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
