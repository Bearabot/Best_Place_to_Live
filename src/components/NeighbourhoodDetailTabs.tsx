import React, { useState } from 'react';
import {
  Sparkles,
  Train,
  School,
  Utensils,
  ShoppingBag,
  Trees,
  HeartPulse,
  TrendingUp,
  Building,
  CheckCircle2,
  DollarSign,
  Download,
  Share2,
  Bookmark,
  GitCompare,
  ExternalLink,
  MessageSquare,
  Video,
  Clock,
  Navigation,
  ThumbsUp,
  MapPin,
  FileSpreadsheet,
} from 'lucide-react';
import { Neighbourhood, NeighbourhoodScore, SearchQuery, CommuteDetail } from '../types';

interface NeighbourhoodDetailTabsProps {
  scoreItem: NeighbourhoodScore;
  query: SearchQuery;
  isSaved: boolean;
  isCompared: boolean;
  onToggleSave: () => void;
  onToggleCompare: () => void;
  onOpenProperties: () => void;
  onOpenExportReport: () => void;
}

export const NeighbourhoodDetailTabs: React.FC<NeighbourhoodDetailTabsProps> = ({
  scoreItem,
  query,
  isSaved,
  isCompared,
  onToggleSave,
  onToggleCompare,
  onOpenProperties,
  onOpenExportReport,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'transport' | 'schools' | 'amenities' | 'lifestyle' | 'market' | 'insights'>('overview');

  const { neighbourhood: n, breakdown, keyHighlights, aiReasoning, overallScore, matchGrade } = scoreItem;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'transport', label: 'Transport' },
    { id: 'schools', label: 'Schools' },
    { id: 'amenities', label: 'Amenities' },
    { id: 'lifestyle', label: 'Lifestyle' },
    { id: 'market', label: 'Market' },
    { id: 'insights', label: 'Insights & Sentiment' },
  ] as const;

  return (
    <div id="neighbourhood-detail-card" className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mt-6">
      {/* Header Bar: Area Name, Score Pill, Actions */}
      <div className="px-6 py-5 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">{n.name}</h2>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center px-3 py-1 rounded-xl text-sm font-mono font-bold bg-blue-600 text-white shadow-2xs">
              {overallScore}/100
            </span>
            <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-xl border border-blue-100">
              {matchGrade}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id={`save-area-${n.id}-btn`}
            onClick={onToggleSave}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
              isSaved
                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            id={`compare-area-${n.id}-btn`}
            onClick={onToggleCompare}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
              isCompared
                ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-2xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>{isCompared ? 'In Compare' : 'Compare'}</span>
          </button>

          <button
            id="export-report-btn-top"
            onClick={onOpenExportReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl bg-slate-100 text-[#0F172A] hover:bg-slate-200 transition-colors cursor-pointer border border-slate-200"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-200 bg-[#F8FAFC] overflow-x-auto px-4 scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`detail-tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-xs sm:text-sm font-semibold transition-all border-b-2 whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600 bg-white font-bold'
                : 'border-transparent text-slate-400 hover:text-[#0F172A] hover:bg-slate-100/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Panels Content */}
      <div className="p-6">
        {/* 1. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Score Breakdown (Col 1) */}
              <div className="md:col-span-4 space-y-3">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Metrics Decomposition</div>
                <h3 className="text-sm font-bold text-[#0F172A]">Score Breakdown</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Affordability', score: breakdown.affordability },
                    { label: 'Transport', score: breakdown.transport },
                    { label: 'Your commute', score: breakdown.commute },
                    { label: 'Schools', score: breakdown.schools },
                    { label: 'Family amenities', score: breakdown.familyAmenities },
                    { label: 'Lifestyle', score: breakdown.lifestyle },
                    { label: 'Healthcare', score: breakdown.healthcare },
                    { label: 'Area fundamentals', score: breakdown.areaFundamentals },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs font-medium text-slate-700 mb-1">
                        <span>{item.label}</span>
                        <span className="font-mono font-bold text-blue-600">{item.score}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700 bg-blue-600"
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Highlights (Col 2) */}
              <div className="md:col-span-4 space-y-3">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Strategic Advantages</div>
                <h3 className="text-sm font-bold text-[#0F172A]">Key Highlights</h3>
                <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                  {keyHighlights.map((hl, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-100">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Property Snapshot Card (Col 3) */}
              <div className="md:col-span-4">
                <div className="bg-[#F8FAFC] rounded-2xl p-5 border border-slate-200">
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Market Benchmark</div>
                  <h3 className="text-sm font-bold text-[#0F172A] mb-3">Property Snapshot</h3>
                  <div className="space-y-3 text-xs">
                    <div>
                      <span className="text-slate-400 block font-medium">Median Price (3BR+ Condo)</span>
                      <span className="text-xl font-extrabold text-[#0F172A] font-mono">
                        ${(n.medianCondoPrice3BR / 1000000).toFixed(2)}m
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200">
                      <div>
                        <span className="text-slate-400 block font-medium">Avg PSF (Condo)</span>
                        <span className="font-bold text-[#0F172A] font-mono">${n.avgCondoPSF.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Rental (3BR)</span>
                        <span className="font-bold text-[#0F172A] font-mono">${n.rentalCondo3BRMonthly.toLocaleString()}/mo</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
                      <span className="text-slate-500 font-medium">Supply Pipeline</span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
                        {n.supplyPipeline}
                      </span>
                    </div>

                    <button
                      id="view-properties-snapshot-btn"
                      onClick={onOpenProperties}
                      className="w-full mt-2 py-2.5 px-3 bg-white hover:bg-slate-50 text-[#0F172A] font-semibold text-xs rounded-xl border border-slate-200 transition-colors shadow-2xs cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Building className="w-3.5 h-3.5 text-blue-600" />
                      <span>View Properties ({n.properties.length})</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Why [Area] is a great match AI Reasoning Box */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h4 className="text-sm font-bold text-[#0F172A]">Why {n.name} matches your defined profile</h4>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {aiReasoning}
              </p>
            </div>

            {/* Bottom Actions and Disclaimer */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
              <p>Verified against official statutory board records: URA, LTA DataMall, and SingStat.</p>
              <button
                id="export-report-btn-bottom"
                onClick={onOpenExportReport}
                className="px-4 py-2.5 bg-[#0F172A] text-white hover:bg-slate-800 font-medium rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Detailed Report</span>
              </button>
            </div>
          </div>
        )}

        {/* 2. TRANSPORT TAB */}
        {activeTab === 'transport' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" /> Commute Times to Your Target Workplaces
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {(Object.entries(n.commuteTimes) as [string, CommuteDetail][]).map(([wpKey, detail]) => (
                  <div key={wpKey} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                        {wpKey === 'mbfc' ? 'MBFC / CBD' : wpKey === 'changi' ? 'Changi Biz Park' : wpKey === 'onenorth' ? 'One-North Tech' : wpKey === 'jurong' ? 'Jurong District' : wpKey === 'pdd' ? 'Punggol Digital' : wpKey.toUpperCase()}
                      </span>
                      <span className="text-sm font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {detail.minutes} min
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1">{detail.mode} &bull; {detail.transfers} transfer{detail.transfers === 1 ? '' : 's'}</p>
                    {detail.lineRoute && (
                      <p className="text-[10px] text-slate-500 mt-1 font-mono">{detail.lineRoute}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Train className="w-4 h-4 text-indigo-600" /> MRT Stations & Direct Transit Lines
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {n.mrtStations.map((mrt) => (
                  <div key={mrt.name} className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{mrt.name}</h4>
                      <p className="text-[11px] text-slate-500">~{mrt.distanceWalkMin || 5} min walking distance</p>
                    </div>
                    <div className="flex gap-1">
                      {mrt.lines.map((l) => (
                        <span key={l} className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. SCHOOLS TAB */}
        {activeTab === 'schools' && (
          <div className="space-y-6">
            <div className="bg-purple-50/60 p-4 rounded-xl border border-purple-200/80">
              <h3 className="text-xs font-bold text-purple-950 uppercase tracking-wide mb-1">
                MOE Primary School Catchment Analysis
              </h3>
              <p className="text-xs text-purple-900 leading-relaxed">
                Under Singapore MOE balloting rules, residing within 1km grants top priority in Phase 2C and alumni phases.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {n.primarySchools.map((sch) => (
                <div key={sch.name} className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="text-xs font-bold text-slate-900">{sch.name}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 text-purple-800">
                        {sch.distanceKm} km
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-600">{sch.ballotingCategory}</span>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 flex justify-between text-[10px] text-slate-500">
                    <span>Within 1km Priority: {sch.distanceKm <= 1.0 ? 'Yes (Phase 2C)' : 'Within 2km'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. AMENITIES TAB */}
        {activeTab === 'amenities' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Utensils className="w-4 h-4 text-amber-600" /> Hawker Centres & Signature Food Stalls
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {n.hawkerCentres.map((hwk) => (
                  <div key={hwk.name} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-900 mb-1.5">{hwk.name}</h4>
                    <div className="text-[11px] text-slate-600">
                      <span className="font-semibold text-slate-700 block mb-1">Famous Stalls:</span>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {hwk.famousStalls.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-blue-600" /> Shopping Malls & Supermarkets
              </h3>
              <div className="flex flex-wrap gap-2">
                {n.shoppingMalls.map((mall) => (
                  <span key={mall} className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800 shadow-2xs">
                    {mall}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. LIFESTYLE TAB */}
        {activeTab === 'lifestyle' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Trees className="w-4 h-4 text-emerald-600" /> Parks, Greenery & Park Connector Network (PCN)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {n.parksAndGreenery.map((pk) => (
                  <div key={pk} className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200/70 text-xs text-slate-800 font-medium">
                    {pk}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-600" /> URA Master Plan Transformations
              </h3>
              <ul className="space-y-2 text-xs text-slate-700">
                {n.uraMasterPlanHighlights.map((plan, i) => (
                  <li key={i} className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs flex items-start gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-800 font-bold flex items-center justify-center shrink-0 text-[10px]">
                      {i + 1}
                    </span>
                    <span>{plan}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* 6. MARKET TAB */}
        {activeTab === 'market' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-slate-700" /> Verified URA & HDB Recent Caveats
              </h3>
              <span className="text-[11px] text-slate-500">Official SG Real Estate Caveats</span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2.5 font-bold">Date</th>
                    <th className="px-3 py-2.5 font-bold">Project / Flat</th>
                    <th className="px-3 py-2.5 font-bold">Unit Type</th>
                    <th className="px-3 py-2.5 font-bold">Price</th>
                    <th className="px-3 py-2.5 font-bold">PSF</th>
                    <th className="px-3 py-2.5 font-bold">Floor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {n.recentTransactions.map((tx, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2.5 text-slate-500">{tx.date}</td>
                      <td className="px-3 py-2.5 font-bold text-slate-900">{tx.propertyName}</td>
                      <td className="px-3 py-2.5 text-slate-600">{tx.unitType}</td>
                      <td className="px-3 py-2.5 font-extrabold text-emerald-800">${tx.price.toLocaleString()}</td>
                      <td className="px-3 py-2.5 font-mono text-slate-700">${tx.psf} psf</td>
                      <td className="px-3 py-2.5 text-slate-500">{tx.floorLevel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 7. INSIGHTS & SENTIMENT TAB */}
        {activeTab === 'insights' && (
          <div className="space-y-6">
            {/* Forum Sentiment Summary */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-emerald-600" /> Singapore Forum Sentiment Analysis
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {n.forumSentiment.sentiment} ({n.forumSentiment.score}/100)
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed mb-3">
                {n.forumSentiment.summary}
              </p>

              <div className="space-y-2 pt-2 border-t border-slate-200">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Verified Resident Quotes:</span>
                {n.forumSentiment.quotes.map((q, idx) => (
                  <blockquote key={idx} className="text-xs italic text-slate-600 pl-3 border-l-2 border-slate-300">
                    {q}
                  </blockquote>
                ))}
              </div>
            </div>

            {/* Video Walkthroughs */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Video className="w-4 h-4 text-red-600" /> Real Estate Video Tours & Walkthroughs
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {n.videoReviews.map((vid) => (
                  <a
                    key={vid.id}
                    href={vid.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-2xs transition-all flex items-center gap-3 group"
                  >
                    <div className="w-20 h-14 bg-slate-100 rounded-lg overflow-hidden relative shrink-0">
                      <img src={vid.thumbnail} alt={vid.title} className="w-full h-full object-cover" />
                      <span className="absolute bottom-1 right-1 px-1 rounded bg-black/80 text-[9px] font-mono text-white">
                        {vid.duration}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 line-clamp-2 transition-colors">
                        {vid.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{vid.channel}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
