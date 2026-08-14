import React from 'react';
import { Edit3, DollarSign, Bed, Clock, Train, School, Trees, Users, ArrowRight, GraduationCap, Compass, Sparkles } from 'lucide-react';
import { SearchQuery, UserObjective } from '../types';

interface SearchPreferencesBarProps {
  query: SearchQuery;
  onEditSearch: () => void;
  onObjectiveChange: (objective: UserObjective) => void;
  resultCount: number;
}

export const SearchPreferencesBar: React.FC<SearchPreferencesBarProps> = ({
  query,
  onEditSearch,
  onObjectiveChange,
  resultCount,
}) => {
  const isP1 = query.objective === 'p1_application';

  const budgetStr = query.intent === 'buy'
    ? `≤ $${(query.budgetMax / 1000000).toFixed(1)}m`
    : `≤ $${query.budgetMax.toLocaleString()}/mo`;

  const workplacesStr = query.workplaces && query.workplaces.length > 0
    ? query.workplaces.map((w) => w.label).join(', ')
    : 'CBD';

  return (
    <div id="search-preferences-bar" className="bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-16 z-30 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          {/* Objective Switcher Pill */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80 shrink-0">
              <button
                id="bar-objective-switch-p1"
                type="button"
                onClick={() => onObjectiveChange('p1_application')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isP1
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-white/60'
                }`}
                title="Optimize for MOE Primary 1 registration (1km rule, Phase 2C safety & school density)"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>1) Acing P1 System</span>
              </button>

              <button
                id="bar-objective-switch-general"
                type="button"
                onClick={() => onObjectiveChange('general')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  !isP1
                    ? 'bg-[#0F172A] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-white/60'
                }`}
                title="Balanced scoring for commute, budget, amenities, MRT and lifestyle"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>2) General Buyer / Renter</span>
              </button>
            </div>

            {isP1 && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                <Sparkles className="w-3 h-3" />
                <span>1km MOE Priority Active (x3 Weight)</span>
              </span>
            )}
          </div>

          {/* Key Preferences Chips & Adjust Button */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F8FAFC] border border-slate-200 text-[#0F172A] rounded-xl text-xs font-medium">
              <DollarSign className="w-3 h-3 text-blue-600" />
              <span>Budget: <strong className="font-mono text-blue-600 font-bold">{budgetStr}</strong></span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F8FAFC] border border-slate-200 text-[#0F172A] rounded-xl text-xs font-medium">
              <Bed className="w-3 h-3 text-blue-600" />
              <span>Bedrooms: <strong className="font-mono">{query.bedrooms}+</strong></span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F8FAFC] border border-slate-200 text-[#0F172A] rounded-xl text-xs font-medium">
              <School className="w-3 h-3 text-blue-600" />
              <span>School: <strong className="font-mono">≤{query.priorities.schoolMaxDistKm}km</strong></span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F8FAFC] border border-slate-200 text-[#0F172A] rounded-xl text-xs font-medium">
              <Train className="w-3 h-3 text-blue-600" />
              <span>MRT: {query.priorities.mrt === 'high' ? 'High' : 'Standard'}</span>
            </div>

            <button
              id="edit-search-preferences-btn"
              onClick={onEditSearch}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/70 border border-blue-100 rounded-xl transition-colors cursor-pointer ml-auto"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Adjust Filters</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
