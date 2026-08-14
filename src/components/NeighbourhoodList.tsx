import React, { useState } from 'react';
import { Star, ChevronRight, Bookmark, GitCompare, GraduationCap, ShieldCheck } from 'lucide-react';
import { NeighbourhoodScore } from '../types';

interface NeighbourhoodListProps {
  scoreItems: NeighbourhoodScore[];
  activeId: string;
  onSelect: (id: string) => void;
  savedIds: string[];
  compareIds: string[];
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
}

export const NeighbourhoodList: React.FC<NeighbourhoodListProps> = ({
  scoreItems,
  activeId,
  onSelect,
  savedIds,
  compareIds,
  onToggleSave,
  onToggleCompare,
}) => {
  const [showAll, setShowAll] = useState(false);

  const displayedItems = showAll ? scoreItems : scoreItems.slice(0, 6);

  return (
    <div id="top-neighbourhoods-list" className="space-y-3">
      <div className="flex items-end justify-between mb-1">
        <div>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ranked Recommendations</div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">Top Matches</h2>
        </div>
        <div className="flex gap-2 text-xs font-medium">
          <span className="text-blue-600 border-b-2 border-blue-600 pb-0.5 px-1 font-semibold">Match Score</span>
        </div>
      </div>

      <div className="space-y-2.5">
        {displayedItems.map((item, index) => {
          const isActive = item.neighbourhoodId === activeId;
          const isTopPick = index === 0;
          const isSaved = savedIds.includes(item.neighbourhoodId);
          const isCompared = compareIds.includes(item.neighbourhoodId);
          const p1 = item.p1Analysis;

          return (
            <div
              key={item.neighbourhoodId}
              id={`neighbourhood-card-${item.neighbourhoodId}`}
              onClick={() => onSelect(item.neighbourhoodId)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                isActive
                  ? 'bg-white border-blue-600 ring-4 ring-blue-500/10 shadow-md'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-xs'
                        : isTopPick
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isTopPick ? <Star className="w-3.5 h-3.5 fill-current" /> : index + 1}
                  </div>

                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-blue-600 uppercase tracking-wider mb-0.5">
                      {item.neighbourhood.region}
                    </div>
                    <h3 className={`text-sm font-bold tracking-tight truncate ${isActive ? 'text-blue-600' : 'text-[#0F172A]'}`}>
                      {item.neighbourhood.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 truncate">{item.neighbourhood.tag}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="flex items-center gap-1 justify-end">
                    <span className="font-mono text-base font-bold text-blue-600">
                      {item.overallScore}
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold font-mono">/100</span>
                  </div>
                  <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100 mt-0.5">
                    {item.matchGrade}
                  </span>
                </div>
              </div>

              {/* Progress bar line */}
              <div className="mt-2.5 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${isActive ? 'bg-blue-600' : 'bg-blue-500'}`}
                  style={{ width: `${item.overallScore}%` }}
                />
              </div>

              {/* Sub-scores mini pills */}
              <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-[10px]">
                <div className="bg-[#F8FAFC] p-1.5 rounded-lg border border-slate-100 text-center">
                  <span className="text-slate-400 block font-medium">Value</span>
                  <strong className="font-mono text-slate-800 font-bold">{item.valueScore || 80}</strong>
                </div>
                <div className="bg-[#F8FAFC] p-1.5 rounded-lg border border-slate-100 text-center">
                  <span className="text-slate-400 block font-medium">Access</span>
                  <strong className="font-mono text-slate-800 font-bold">{item.accessibilityScore || 85}</strong>
                </div>
                <div className="bg-[#F8FAFC] p-1.5 rounded-lg border border-slate-100 text-center">
                  <span className="text-slate-400 block font-medium">Lifestyle</span>
                  <strong className="font-mono text-slate-800 font-bold">{item.lifestyleScore || 82}</strong>
                </div>
              </div>

              {/* P1 Badge Indicator if P1 objective is active */}
              {p1 && (
                <div className="mt-2 flex items-center justify-between gap-1 text-[11px] bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200/80">
                  <span className="inline-flex items-center gap-1 font-semibold text-blue-700">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>{p1.schoolsWithin1KmCount} Primary {p1.schoolsWithin1KmCount === 1 ? 'School' : 'Schools'} ≤ 1km</span>
                  </span>
                  <span className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    p1.ballotingRiskLevel === 'Low Risk'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : p1.ballotingRiskLevel === 'High Competition'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-blue-50 text-blue-700 border border-blue-200'
                  }`}>
                    {p1.ballotingRiskLevel}
                  </span>
                </div>
              )}

              {/* Quick Card Action Badges */}
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                <span>{item.neighbourhood.mrtStations.length} MRT &bull; ~{item.nearestMrtWalkMin || 6}m walk</span>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onToggleSave(item.neighbourhoodId)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isSaved ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                    }`}
                    title={isSaved ? 'Remove from Saved' : 'Save'}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    onClick={() => onToggleCompare(item.neighbourhoodId)}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                      isCompared ? 'text-blue-600 bg-blue-50' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                    }`}
                    title={isCompared ? 'In Compare' : 'Add to Compare'}
                  >
                    <GitCompare className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {scoreItems.length > 6 && (
        <button
          id="toggle-view-all-neighbourhoods-btn"
          onClick={() => setShowAll(!showAll)}
          className="w-full py-2.5 px-3 text-xs font-semibold text-slate-600 hover:text-[#0F172A] bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl transition-all shadow-xs cursor-pointer text-center"
        >
          {showAll ? 'Show top recommendations' : `View all ${scoreItems.length} neighbourhoods`}
        </button>
      )}
    </div>
  );
};
