import React from 'react';
import { Edit3, DollarSign, Bed, Clock, Train, School, Trees, Users, ArrowRight } from 'lucide-react';
import { SearchQuery } from '../types';

interface SearchPreferencesBarProps {
  query: SearchQuery;
  onEditSearch: () => void;
  resultCount: number;
}

export const SearchPreferencesBar: React.FC<SearchPreferencesBarProps> = ({
  query,
  onEditSearch,
  resultCount,
}) => {
  const budgetStr = query.intent === 'buy'
    ? `≤ $${(query.budgetMax / 1000000).toFixed(1)}m`
    : `≤ $${query.budgetMax.toLocaleString()}/mo`;

  const workplacesStr = query.workplaces && query.workplaces.length > 0
    ? query.workplaces.map((w) => w.label).join(', ')
    : 'CBD';

  return (
    <div id="search-preferences-bar" className="bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Your Search Summary */}
          <div className="flex-1 max-w-xl">
            <div className="flex items-center gap-2.5 mb-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Perspective & Profile</span>
              <button
                id="edit-search-preferences-btn"
                onClick={onEditSearch}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-slate-600 hover:text-[#0F172A] bg-slate-100 hover:bg-slate-200/80 rounded-md transition-colors cursor-pointer"
              >
                <Edit3 className="w-3 h-3 text-slate-500" />
                <span>Adjust</span>
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#0F172A] line-clamp-2 leading-relaxed font-medium">
              {query.rawPrompt || `${query.familyProfile.adults} adults, ${query.familyProfile.children} kids looking for ${query.bedrooms}-bedroom ${query.propertyType} (${query.intent}) near ${workplacesStr}.`}
            </p>
          </div>

          {/* Key Preferences Chips */}
          <div className="flex-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
              Priority Constraints ({resultCount} Matches)
            </span>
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
                <Clock className="w-3 h-3 text-blue-600" />
                <span>Transit: <strong className="font-mono">≤45m</strong></span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F8FAFC] border border-slate-200 text-[#0F172A] rounded-xl text-xs font-medium">
                <Train className="w-3 h-3 text-blue-600" />
                <span>MRT: {query.priorities.mrt === 'high' ? 'High Weight' : 'Standard'}</span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F8FAFC] border border-slate-200 text-[#0F172A] rounded-xl text-xs font-medium">
                <School className="w-3 h-3 text-blue-600" />
                <span>School: <strong className="font-mono">≤{query.priorities.schoolMaxDistKm}km</strong></span>
              </div>

              {query.priorities.quietness === 'high' && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F8FAFC] border border-slate-200 text-[#0F172A] rounded-xl text-xs font-medium">
                  <Trees className="w-3 h-3 text-emerald-600" />
                  <span>Quiet Zone</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
