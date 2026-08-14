import React from 'react';
import { X, Bookmark, Trash2, ArrowRight, GitCompare, Building } from 'lucide-react';
import { Neighbourhood, NeighbourhoodScore } from '../types';

interface SavedModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedNeighbourhoods: Neighbourhood[];
  allScores: NeighbourhoodScore[];
  onSelectNeighbourhood: (id: string) => void;
  onRemoveFromSaved: (id: string) => void;
  onAddToCompare: (id: string) => void;
}

export const SavedModal: React.FC<SavedModalProps> = ({
  isOpen,
  onClose,
  savedNeighbourhoods,
  allScores,
  onSelectNeighbourhood,
  onRemoveFromSaved,
  onAddToCompare,
}) => {
  if (!isOpen) return null;

  const scoreMap = new Map<string, NeighbourhoodScore>(
    allScores.map((s) => [s.neighbourhoodId, s] as [string, NeighbourhoodScore])
  );

  return (
    <div id="saved-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Bookmark className="w-4 h-4 fill-current" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Saved Shortlist ({savedNeighbourhoods.length})</h2>
              <p className="text-xs text-slate-400">Bookmarked target locations</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* List */}
        <div className="p-6 overflow-y-auto space-y-3">
          {savedNeighbourhoods.length === 0 ? (
            <div className="text-center py-10">
              <Bookmark className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#0F172A]">No saved neighbourhoods yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Save estates as you browse to keep track of your top candidates.
              </p>
            </div>
          ) : (
            savedNeighbourhoods.map((n) => {
              const score = scoreMap.get(n.id);
              return (
                <div
                  key={n.id}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-[#F8FAFC] transition-all flex items-center justify-between gap-3 shadow-2xs"
                >
                  <div
                    className="flex-1 cursor-pointer"
                    onClick={() => {
                      onSelectNeighbourhood(n.id);
                      onClose();
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[#0F172A]">{n.name}</h3>
                      {score && (
                        <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 text-[10px] font-mono font-bold border border-blue-100">
                          {score.overallScore}/100
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{n.tag}</p>
                    <div className="text-xs text-slate-600 mt-2 flex gap-3 font-mono">
                      <span>Median: ${(n.medianCondoPrice3BR / 1000000).toFixed(2)}M</span>
                      <span className="text-slate-300">&bull;</span>
                      <span>Rent: ${n.rentalCondo3BRMonthly.toLocaleString()}/mo</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onAddToCompare(n.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                      title="Add to Compare"
                    >
                      <GitCompare className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onRemoveFromSaved(n.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
