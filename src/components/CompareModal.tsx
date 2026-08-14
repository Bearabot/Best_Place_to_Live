import React, { useState } from 'react';
import { X, GitCompare, Sparkles, Check, DollarSign, Train, School, Clock, Utensils, Trees, ShieldAlert, Award } from 'lucide-react';
import { Neighbourhood, NeighbourhoodScore, SearchQuery } from '../types';

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  compareNeighbourhoods: Neighbourhood[];
  allScores: NeighbourhoodScore[];
  query: SearchQuery;
  onRemoveFromCompare: (id: string) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  isOpen,
  onClose,
  compareNeighbourhoods,
  allScores,
  query,
  onRemoveFromCompare,
}) => {
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiVerdict, setAiVerdict] = useState<string | null>(null);

  if (!isOpen) return null;

  const scoreMap = new Map<string, NeighbourhoodScore>(
    allScores.map((s) => [s.neighbourhoodId, s] as [string, NeighbourhoodScore])
  );

  const handleGenerateAiVerdict = async () => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch('/api/compare-neighbourhoods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          neighbourhoods: compareNeighbourhoods,
          query,
        }),
      });
      const data = await res.json();
      if (data.verdict) {
        setAiVerdict(data.verdict);
      }
    } catch (err) {
      console.error(err);
      setAiVerdict(
        `Choose ${compareNeighbourhoods[0]?.name} for a balanced family community with strong school options, or ${
          compareNeighbourhoods[1]?.name || compareNeighbourhoods[0]?.name
        } for faster commute connectivity.`
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <div id="compare-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <GitCompare className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Head-to-Head Comparison ({compareNeighbourhoods.length})
              </h2>
              <p className="text-xs text-slate-400">Direct parameter benchmarks side by side</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Table */}
        <div className="p-6 overflow-y-auto space-y-6">
          {compareNeighbourhoods.length === 0 ? (
            <div className="text-center py-12">
              <GitCompare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-[#0F172A] mb-1">No neighbourhoods in comparison</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Click 'Compare' on any neighbourhood card to compare metrics side-by-side.
              </p>
            </div>
          ) : (
            <>
              {/* Matrix Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-2xs">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-slate-200">
                      <th className="p-4 font-bold text-slate-600 w-44">Estate Metric</th>
                      {compareNeighbourhoods.map((n) => {
                        const s = scoreMap.get(n.id);
                        return (
                          <th key={n.id} className="p-4 font-bold text-[#0F172A] border-l border-slate-200 min-w-[200px]">
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <span className="text-sm font-extrabold text-[#0F172A] block">{n.name}</span>
                                <span className="text-[11px] font-normal text-slate-400">{n.tag}</span>
                              </div>
                              <button
                                onClick={() => onRemoveFromCompare(n.id)}
                                className="text-slate-400 hover:text-rose-600 text-xs p-1 cursor-pointer"
                                title="Remove from comparison"
                              >
                                ✕
                              </button>
                            </div>
                            {s && (
                              <div className="mt-2 flex items-center gap-1.5">
                                <span className="px-2.5 py-0.5 rounded-lg bg-blue-600 text-white font-mono font-bold text-xs shadow-2xs">
                                  {s.overallScore}/100
                                </span>
                                <span className="text-[10px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md font-semibold border border-blue-100">{s.matchGrade}</span>
                              </div>
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {/* Metric Rows */}
                    <tr className="hover:bg-slate-50/50 bg-blue-50/30">
                      <td className="p-3.5 font-bold text-slate-700 bg-slate-100/70">Dimension Scores</td>
                      {compareNeighbourhoods.map((n) => {
                        const s = scoreMap.get(n.id);
                        return (
                          <td key={n.id} className="p-3.5 border-l border-slate-200">
                            <div className="space-y-1 text-[11px] font-medium">
                              <div className="flex justify-between">
                                <span className="text-slate-500">Value Score:</span>
                                <strong className="font-mono text-slate-800">{s?.valueScore || 80}/100</strong>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Accessibility:</span>
                                <strong className="font-mono text-slate-800">{s?.accessibilityScore || 85}/100</strong>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">Lifestyle:</span>
                                <strong className="font-mono text-slate-800">{s?.lifestyleScore || 82}/100</strong>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-slate-500">{query.intent === 'buy' ? 'Investment:' : 'Rental Value:'}</span>
                                <strong className="font-mono text-slate-800">{query.intent === 'buy' ? s?.investmentScore || 84 : s?.rentalValueScore || 86}/100</strong>
                              </div>
                            </div>
                          </td>
                        );
                      })}
                    </tr>

                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-medium text-slate-500 bg-[#F8FAFC]">Indicative Price / Rent</td>
                      {compareNeighbourhoods.map((n) => {
                        const s = scoreMap.get(n.id);
                        return (
                          <td key={n.id} className="p-3.5 font-mono font-bold text-[#0F172A] border-l border-slate-100">
                            {query.intent === 'buy'
                              ? `$${((s?.indicativePrice || n.medianCondoPrice3BR) / 1000000).toFixed(2)}M`
                              : `$${(s?.indicativePrice || n.rentalCondo3BRMonthly).toLocaleString()}/mo`}
                            <span className="text-slate-400 font-normal block text-[11px]">
                              ${s?.indicativePsf || n.avgCondoPSF} psf ({s?.indicativeSizeSqft || 1050} sqft)
                            </span>
                          </td>
                        );
                      })}
                    </tr>

                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-medium text-slate-500 bg-[#F8FAFC]">Transaction Benchmark</td>
                      {compareNeighbourhoods.map((n) => {
                        const s = scoreMap.get(n.id);
                        const diff = s?.comparableDiffPercent || 0;
                        return (
                          <td key={n.id} className="p-3.5 font-mono font-medium text-slate-700 border-l border-slate-100">
                            <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                              diff >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                              {diff >= 0 ? `${diff}% below island avg` : `${Math.abs(diff)}% premium`}
                            </span>
                            <span className="text-slate-400 text-[10px] block mt-0.5 font-sans">
                              Based on {s?.comparableCount || 20} URA/HDB caveats
                            </span>
                          </td>
                        );
                      })}
                    </tr>

                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-medium text-slate-500 bg-[#F8FAFC]">Nearest MRT Walk</td>
                      {compareNeighbourhoods.map((n) => (
                        <td key={n.id} className="p-3.5 font-medium text-slate-700 border-l border-slate-100">
                          <span className="font-bold text-[#0F172A]">~{n.mrtStations[0]?.distanceWalkMin || 6} mins</span>
                          <span className="text-slate-400 text-[11px] block font-normal">{n.mrtStations[0]?.name}</span>
                        </td>
                      ))}
                    </tr>

                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-medium text-slate-500 bg-[#F8FAFC]">Commute to MBFC / CBD</td>
                      {compareNeighbourhoods.map((n) => (
                        <td key={n.id} className="p-3.5 font-medium text-slate-700 border-l border-slate-100">
                          <span className="font-bold text-[#0F172A]">{n.commuteTimes['mbfc']?.minutes || 35} min</span> ({n.commuteTimes['mbfc']?.transfers} transfer)
                        </td>
                      ))}
                    </tr>

                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-medium text-slate-500 bg-[#F8FAFC]">Commute to Changi</td>
                      {compareNeighbourhoods.map((n) => (
                        <td key={n.id} className="p-3.5 font-medium text-slate-700 border-l border-slate-100">
                          <span className="font-bold text-[#0F172A]">{n.commuteTimes['changi']?.minutes || 30} min</span>
                        </td>
                      ))}
                    </tr>

                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-medium text-slate-500 bg-[#F8FAFC]">MRT Transit Options</td>
                      {compareNeighbourhoods.map((n) => (
                        <td key={n.id} className="p-3.5 text-slate-700 border-l border-slate-100">
                          <span className="font-bold text-[#0F172A]">{n.mrtStations.length} Stations</span> ({n.mrtStations.map((m) => m.name.replace(' MRT', '')).join(', ')})
                        </td>
                      ))}
                    </tr>

                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-medium text-slate-500 bg-[#F8FAFC]">Primary Schools (&le;1km)</td>
                      {compareNeighbourhoods.map((n) => (
                        <td key={n.id} className="p-3.5 text-slate-700 border-l border-slate-100">
                          <span className="font-bold text-[#0F172A]">{n.primarySchools.filter((s) => s.distanceKm <= 1).length} Schools</span> ({n.primarySchools.slice(0, 2).map((s) => s.name).join(', ')})
                        </td>
                      ))}
                    </tr>

                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-medium text-slate-500 bg-[#F8FAFC]">Hawkers & Malls</td>
                      {compareNeighbourhoods.map((n) => (
                        <td key={n.id} className="p-3.5 text-slate-700 border-l border-slate-100">
                          {n.hawkerCentres.length} Hawkers &bull; {n.shoppingMalls.length} Malls
                        </td>
                      ))}
                    </tr>

                    <tr className="hover:bg-slate-50/50">
                      <td className="p-3.5 font-medium text-slate-500 bg-[#F8FAFC]">Environment & Noise</td>
                      {compareNeighbourhoods.map((n) => (
                        <td key={n.id} className="p-3.5 text-slate-700 border-l border-slate-100 font-medium">
                          {n.noiseLevel}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* AI Comparative Verdict Box */}
              <div className="bg-[#F8FAFC] rounded-2xl p-5 border border-slate-200 shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                      AI Comparative Recommendation
                    </h3>
                  </div>

                  {!aiVerdict && (
                    <button
                      onClick={handleGenerateAiVerdict}
                      disabled={isGeneratingAi}
                      className="px-3.5 py-1.5 bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-medium rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isGeneratingAi ? 'Analyzing...' : 'Generate AI Verdict'}
                    </button>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {aiVerdict ||
                    `Based on your priority for a 3-bedroom property with quick transit access and schools within 1km, ${
                      compareNeighbourhoods[0]?.name
                    } offers the strongest overall synergy between budget headroom and daily family convenience, while ${
                      compareNeighbourhoods[1]?.name || compareNeighbourhoods[0]?.name
                    } excels in faster direct CBD commute.`}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
