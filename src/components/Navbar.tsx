import React from 'react';
import { MapPin, Sparkles, Bookmark, GitCompare, HelpCircle, Database, Info, Search } from 'lucide-react';

interface NavbarProps {
  currentView: 'landing' | 'results';
  onNavigateHome: () => void;
  onOpenSearch: () => void;
  onOpenSaved: () => void;
  onOpenCompare: () => void;
  onOpenHowItWorks: () => void;
  onOpenDataSources: () => void;
  onOpenAbout: () => void;
  savedCount: number;
  compareCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigateHome,
  onOpenSearch,
  onOpenSaved,
  onOpenCompare,
  onOpenHowItWorks,
  onOpenDataSources,
  onOpenAbout,
  savedCount,
  compareCount,
}) => {
  return (
    <header id="main-header" className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          id="brand-logo-btn"
          onClick={onNavigateHome}
          className="flex items-center gap-3 group cursor-pointer text-left focus:outline-hidden"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-xs group-hover:bg-blue-700 transition-colors">
            <div className="w-4 h-4 border-2 border-white rounded-xs flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-white rounded-xs" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg sm:text-xl text-[#0F172A] tracking-tight">ESTATE.METRIC <span className="text-blue-600 font-normal text-sm">SG</span></span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                <Sparkles className="w-2.5 h-2.5 text-blue-600" /> Official Gov Data
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block font-medium">Singapore Property & Lifestyle Metrics Engine</p>
          </div>
        </button>

        {/* Navigation Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {currentView === 'results' && (
            <button
              id="nav-search-btn"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-[#0F172A] hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Search</span>
            </button>
          )}

          <button
            id="nav-saved-btn"
            onClick={onOpenSaved}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-[#0F172A] hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer relative"
          >
            <Bookmark className="w-3.5 h-3.5 text-slate-400" />
            <span>Saved</span>
            {savedCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-mono font-bold bg-blue-600 text-white rounded-full">
                {savedCount}
              </span>
            )}
          </button>

          <button
            id="nav-compare-btn"
            onClick={onOpenCompare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-600 hover:text-[#0F172A] hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors cursor-pointer relative"
          >
            <GitCompare className="w-3.5 h-3.5 text-slate-400" />
            <span>Compare</span>
            {compareCount > 0 && (
              <span className="px-1.5 py-0.2 text-[10px] font-mono font-bold bg-[#0F172A] text-white rounded-full">
                {compareCount}
              </span>
            )}
          </button>

          <div className="h-5 w-px bg-slate-200 hidden md:block" />

          <div className="hidden md:flex items-center gap-1">
            <button
              id="nav-how-it-works-btn"
              onClick={onOpenHowItWorks}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-[#0F172A] hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              How it works
            </button>
            <button
              id="nav-data-sources-btn"
              onClick={onOpenDataSources}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-[#0F172A] hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              Data sources
            </button>
            <button
              id="nav-about-btn"
              onClick={onOpenAbout}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-[#0F172A] hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              About
            </button>
          </div>

          {/* User badge */}
          <div className="flex items-center gap-2 pl-2">
            <div
              id="user-avatar-badge"
              className="w-8 h-8 rounded-lg bg-slate-100 text-[#0F172A] border border-slate-200 font-bold text-xs flex items-center justify-center shadow-2xs"
              title="Signed in as Julian W."
            >
              JW
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
