import React, { useState } from 'react';
import { DiscussionForum } from './DiscussionForum';
import { CommentCount } from 'disqus-react';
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
  GraduationCap,
  ShieldCheck,
  AlertTriangle,
  Info,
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
  onOpenRentVsBuy?: () => void;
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
  onOpenRentVsBuy,
}) => {
  const isP1Objective = query.objective === 'p1_application';
  const [activeTab, setActiveTab] = useState<'overview' | 'p1_strategy' | 'transport' | 'schools' | 'amenities' | 'lifestyle' | 'market' | 'insights' | 'discussion'>('overview');

  const {
    neighbourhood: n,
    breakdown,
    keyHighlights,
    aiReasoning,
    overallScore,
    matchGrade,
    p1Analysis,
    valueScore,
    accessibilityScore,
    lifestyleScore,
    investmentScore,
    rentalValueScore,
    whyItMatches,
    potentialDrawbacks,
    whyItRanksComparison,
    rank,
  } = scoreItem;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    ...(p1Analysis ? [{ id: 'p1_strategy' as const, label: '🎓 P1 Strategy' }] : []),
    { id: 'transport', label: 'Transport' },
    { id: 'schools', label: 'Schools' },
    { id: 'amenities', label: 'Amenities' },
    { id: 'lifestyle', label: 'Lifestyle' },
    { id: 'market', label: 'Market' },
    { id: 'insights', label: 'Insights & Sentiment' },
    { id: 'discussion', label: 'Discussion Forum' },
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
            className={`px-4 py-3 text-xs sm:text-sm font-semibold transition-all border-b-2 whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600 bg-white font-bold'
                : 'border-transparent text-slate-400 hover:text-[#0F172A] hover:bg-slate-100/60'
            }`}
          >
            <span>{tab.label}</span>
            {tab.id === 'discussion' && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-mono font-medium">
                <CommentCount
                  shortname="aiagentdemo"
                  config={{
                    url: `${typeof window !== 'undefined' ? window.location.origin : 'https://estatemetric.sg'}/estate/${n.id}`,
                    identifier: `estate-${n.id}`,
                    title: `${n.name} Estate Discussion & Community Forum`,
                  }}
                >
                  Forum
                </CommentCount>
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Panels Content */}
      <div className="p-6">
        {/* 1. OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* Top Dimension Sub-Scores Summary Banner */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-100">
                <span className="text-[11px] font-semibold text-blue-700 block mb-0.5">Value Score</span>
                <div className="text-xl font-extrabold text-[#0F172A] font-mono">
                  {valueScore || 80}<span className="text-xs font-normal text-slate-400">/100</span>
                </div>
                <span className="text-[10px] text-slate-500 block mt-0.5">Price vs District PSF</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">Accessibility</span>
                <div className="text-xl font-extrabold text-[#0F172A] font-mono">
                  {accessibilityScore || 85}<span className="text-xs font-normal text-slate-400">/100</span>
                </div>
                <span className="text-[10px] text-slate-500 block mt-0.5">LTA MRT Walk & Lines</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">Lifestyle Score</span>
                <div className="text-xl font-extrabold text-[#0F172A] font-mono">
                  {lifestyleScore || 82}<span className="text-xs font-normal text-slate-400">/100</span>
                </div>
                <span className="text-[10px] text-slate-500 block mt-0.5">Hawkers, Malls & Parks</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-100">
                <span className="text-[11px] font-semibold text-emerald-800 block mb-0.5">
                  {query.intent === 'buy' ? 'Investment Score' : 'Rental Yield'}
                </span>
                <div className="text-xl font-extrabold text-emerald-900 font-mono">
                  {query.intent === 'buy' ? investmentScore || 84 : rentalValueScore || 86}<span className="text-xs font-normal text-slate-400">/100</span>
                </div>
                <span className="text-[10px] text-slate-500 block mt-0.5">Master Plan & Yield</span>
              </div>
            </div>

            {/* Why it matches vs Potential Drawbacks Decision Support Panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Why it matches you */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                    ✓
                  </div>
                  <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                    Why it matches you
                  </h3>
                </div>
                <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                  {(whyItMatches && whyItMatches.length > 0 ? whyItMatches : keyHighlights.slice(0, 4)).map((matchReason, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold mt-0.5">•</span>
                      <span>{matchReason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Potential drawbacks / Watch-outs */}
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
                    !
                  </div>
                  <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                    Potential drawbacks / Watch-outs
                  </h3>
                </div>
                <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                  {(potentialDrawbacks && potentialDrawbacks.length > 0 ? potentialDrawbacks : [
                    `Higher pedestrian rush at central interchange during peak commute hours.`,
                    `Resale stock requires checking individual block lease commencement years.`,
                  ]).map((drawback, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-amber-600 font-bold mt-0.5">•</span>
                      <span>{drawback}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Ranking Position Rationale */}
            {whyItRanksComparison && (
              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 text-xs text-blue-950 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold block mb-0.5">Ranking Position Rationale:</strong>
                  <span>{whyItRanksComparison}</span>
                </div>
              </div>
            )}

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

                    <div className="pt-3 border-t border-slate-200 space-y-2">
                      <button
                        id="view-properties-snapshot-btn"
                        onClick={onOpenProperties}
                        className="w-full py-2.5 px-3 bg-white hover:bg-slate-50 text-[#0F172A] font-semibold text-xs rounded-xl border border-slate-200 transition-colors shadow-2xs cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Building className="w-3.5 h-3.5 text-blue-600" />
                        <span>View Properties ({n.properties.length})</span>
                      </button>

                      {onOpenRentVsBuy && (
                        <button
                          id="open-rent-vs-buy-from-snapshot"
                          onClick={onOpenRentVsBuy}
                          className="w-full py-2 px-3 bg-blue-50 hover:bg-blue-100/80 text-blue-700 font-bold text-xs rounded-xl border border-blue-200 transition-colors shadow-2xs cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <span>Rent vs Buy Calculator</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* P1 Objective Strategic Banner in Overview */}
            {p1Analysis && (
              <div className="bg-gradient-to-r from-blue-50/90 to-slate-50 border border-blue-200/80 rounded-2xl p-5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#0F172A]">P1 Registration Strategy: {n.name}</h4>
                      <p className="text-xs text-slate-500">1km Catchment & Balloting Risk Analysis</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono ${
                      p1Analysis.ballotingRiskLevel === 'Low Risk'
                        ? 'bg-emerald-100 text-emerald-800'
                        : p1Analysis.ballotingRiskLevel === 'High Competition'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {p1Analysis.ballotingRiskLevel}
                    </span>
                    <button
                      onClick={() => setActiveTab('p1_strategy')}
                      className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-white border border-blue-200 px-3 py-1 rounded-lg shadow-2xs cursor-pointer"
                    >
                      View Strategy Plan &rarr;
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                    <span className="text-slate-400 block font-medium">1km Schools Count</span>
                    <span className="text-base font-extrabold text-blue-600 font-mono">
                      {p1Analysis.schoolsWithin1KmCount} Primary Schools
                    </span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                    <span className="text-slate-400 block font-medium">Top Tier / SAP Schools</span>
                    <span className="text-base font-extrabold text-[#0F172A] font-mono">
                      {p1Analysis.topSchoolCount} High-Demand
                    </span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                    <span className="text-slate-400 block font-medium">Phase 2C Safety</span>
                    <span className="text-xs font-bold text-slate-800 leading-snug">
                      {p1Analysis.phase2CAdvice}
                    </span>
                  </div>
                </div>
              </div>
            )}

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

        {/* P1 STRATEGY TAB */}
        {activeTab === 'p1_strategy' && p1Analysis && (
          <div className="space-y-6">
            {/* Header Strategy Banner */}
            <div className="bg-gradient-to-r from-blue-900 to-indigo-950 p-6 rounded-2xl text-white shadow-sm border border-blue-800">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-blue-300 text-xs font-semibold uppercase tracking-wider">
                    <GraduationCap className="w-4 h-4" />
                    <span>MOE Primary 1 Admission Intelligence &bull; {n.name}</span>
                  </div>
                  <h3 className="text-xl font-extrabold tracking-tight text-white">
                    P1 Admission Opportunity Score: <span className="text-blue-300 font-mono">{p1Analysis.primarySchoolOpportunityScore}/100</span>
                  </h3>
                  <p className="text-xs text-blue-100/80 max-w-2xl leading-relaxed">
                    Under Singapore MOE registration rules, applicants living <strong>within 1km</strong> obtain highest distance priority during balloting phases (Phase 2A, 2B, 2C).
                  </p>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 shrink-0">
                  <span className={`px-3 py-1 rounded-xl text-xs font-bold font-mono border ${
                    p1Analysis.ballotingRiskLevel === 'Low Risk'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : p1Analysis.ballotingRiskLevel === 'High Competition'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-blue-500/20 text-blue-200 border-blue-400/40'
                  }`}>
                    {p1Analysis.ballotingRiskLevel}
                  </span>
                  <span className="text-[11px] text-blue-200/80">
                    {p1Analysis.tier1SchoolsWithin1km.length} School(s) &le; 1km MOE zone
                  </span>
                </div>
              </div>

              {/* Family Property Score Progress Bars */}
              <div className="mt-5 pt-4 border-t border-blue-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-white/10 backdrop-blur-xs p-2.5 rounded-xl border border-white/10">
                  <span className="text-blue-200 text-[11px] block">P1 Opportunity</span>
                  <span className="font-mono font-bold text-sm text-white">{p1Analysis.primarySchoolOpportunityScore}/100</span>
                </div>
                <div className="bg-white/10 backdrop-blur-xs p-2.5 rounded-xl border border-white/10">
                  <span className="text-blue-200 text-[11px] block">Transit / MRT</span>
                  <span className="font-mono font-bold text-sm text-white">{breakdown.transport}/100</span>
                </div>
                <div className="bg-white/10 backdrop-blur-xs p-2.5 rounded-xl border border-white/10">
                  <span className="text-blue-200 text-[11px] block">Property Value</span>
                  <span className="font-mono font-bold text-sm text-white">{breakdown.affordability}/100</span>
                </div>
                <div className="bg-white/10 backdrop-blur-xs p-2.5 rounded-xl border border-white/10">
                  <span className="text-blue-200 text-[11px] block">Work Commute</span>
                  <span className="font-mono font-bold text-sm text-white">{breakdown.commute}/100</span>
                </div>
              </div>
            </div>

            {/* Strategic Tactical Breakdown Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Phase 2C Admission Strategy</span>
                </div>
                <h4 className="text-sm font-bold text-[#0F172A]">Tactical Application Route</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {p1Analysis.recommendedStrategy}
                </p>
                <div className="pt-3 border-t border-slate-100 text-xs space-y-1.5">
                  <div className="font-semibold text-slate-700">Why this works for your family:</div>
                  <ul className="space-y-1 text-slate-600 text-xs">
                    {p1Analysis.whyThisWorksForFamily.map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-amber-600 font-bold text-xs uppercase tracking-wider">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Balloting & Competition Assessment</span>
                  </div>
                  <h4 className="text-sm font-bold text-[#0F172A] mt-2">Primary Risk Factor</h4>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1">
                    {p1Analysis.mainP1Risk}
                  </p>
                  
                  {p1Analysis.boundaryRiskWarnings.length > 0 && (
                    <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-amber-800">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Boundary Proximity Warnings:</span>
                      </div>
                      {p1Analysis.boundaryRiskWarnings.map((warn, i) => (
                        <p key={i} className="text-[11px] text-amber-800 leading-tight">&bull; {warn}</p>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Always check the exact block via Singapore OneMap SchoolQuery before committing.</span>
                </div>
              </div>
            </div>

            {/* Trade-Off Analysis Card */}
            {p1Analysis.tradeOffAnalysis && (
              <div className="p-5 bg-[#F8FAFC] rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GitCompare className="w-4 h-4 text-indigo-600" />
                    <h4 className="text-sm font-bold text-[#0F172A]">Trade-Off Analysis: School Catchment vs. Property Realities</h4>
                  </div>
                  <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-100">
                    Decision Matrix
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {p1Analysis.tradeOffAnalysis.narrative}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-xs">
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
                    <span className="text-slate-400 text-[10px] block font-medium">School Proximity</span>
                    <span className="font-mono font-bold text-blue-600">{p1Analysis.tradeOffAnalysis.schoolProximityScore}/100</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
                    <span className="text-slate-400 text-[10px] block font-medium">Admission Probability</span>
                    <span className="font-mono font-bold text-emerald-600">{p1Analysis.tradeOffAnalysis.schoolOpportunityScore}/100</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
                    <span className="text-slate-400 text-[10px] block font-medium">Value for Money</span>
                    <span className="font-mono font-bold text-slate-700">{p1Analysis.tradeOffAnalysis.propertyValueScore}/100</span>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200 text-center">
                    <span className="text-slate-400 text-[10px] block font-medium">Transit & Commute</span>
                    <span className="font-mono font-bold text-indigo-600">{p1Analysis.tradeOffAnalysis.commuteScore}/100</span>
                  </div>
                </div>
              </div>
            )}

            {/* MOE Home-School Distance Catchment Tiers */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                  <School className="w-4 h-4 text-blue-600" />
                  <span>Catchment Schools by MOE Distance Category</span>
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  {n.primarySchools.length} Total Nearby Schools
                </span>
              </div>

              {/* Tier 1: Within 1km */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Tier 1: Within 1 km (Top Priority in Phase 2A, 2B, 2C) &bull; {p1Analysis.tier1SchoolsWithin1km.length} Schools</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {p1Analysis.tier1SchoolsWithin1km.map((sch) => (
                    <div key={sch.name} className="p-4 rounded-2xl border border-emerald-200 bg-white shadow-2xs space-y-2.5">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-xs font-bold text-[#0F172A]">{sch.name}</h4>
                            {sch.sapStatus && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-blue-100 text-blue-800">SAP</span>
                            )}
                            {sch.gepStatus && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-purple-100 text-purple-800">GEP</span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500">{sch.schoolType} &bull; {sch.affiliatedSecondary || 'No direct secondary affiliation'}</span>
                        </div>
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-emerald-600 text-white">
                          {sch.distanceKm} km
                        </span>
                      </div>

                      {/* Multi-Year Balloting History Table */}
                      <div className="pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          Recent MOE Phase 2C Balloting Trend:
                        </span>
                        <div className="space-y-1">
                          {sch.recentBallotingHistory.map((hist) => (
                            <div key={hist.year} className="flex items-center justify-between text-[11px] py-0.5 px-2 bg-slate-50 rounded-lg">
                              <span className="font-mono font-semibold text-slate-700">{hist.year} P1 Exercise</span>
                              <span className={`font-medium ${hist.ballotingOccurred ? 'text-amber-700' : 'text-emerald-700'}`}>
                                {hist.ballotingDetails}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Distance Category:</span>
                        <span className="font-bold text-emerald-700">Within 1 km (Top Tier)</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tier 2: 1km to 2km */}
              {p1Analysis.tier2Schools1to2km.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-800 bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200">
                    <School className="w-4 h-4 text-blue-600" />
                    <span>Tier 2: 1 km – 2 km (Secondary Priority in Phase 2C) &bull; {p1Analysis.tier2Schools1to2km.length} Schools</span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {p1Analysis.tier2Schools1to2km.map((sch) => (
                      <div key={sch.name} className="p-3.5 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-xs font-bold text-[#0F172A]">{sch.name}</h4>
                            <span className="text-[11px] text-slate-500">{sch.schoolType}</span>
                          </div>
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            {sch.distanceKm} km
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 flex justify-between">
                          <span>Competitiveness: {sch.historicalCompetitiveness}</span>
                          <span className="font-semibold text-blue-700">1-2km Priority</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Official MOE Statutory Disclaimer */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-3">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <strong className="font-semibold block text-amber-950">Official MOE P1 Registration Disclaimer:</strong>
                <p className="leading-relaxed text-[11px] text-amber-800">
                  Home-school distance is one factor in MOE's P1 registration and balloting framework. It does not guarantee admission. Distance is calculated based on the School Land Boundary (SLB). Always verify exact address eligibility via OneMap SchoolQuery. Historical balloting data is provided for analytical reference only and does not predict future admission outcomes.
                </p>
              </div>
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
            <div className="bg-purple-50/60 p-4 rounded-xl border border-purple-200/80 flex items-start gap-3">
              <GraduationCap className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs font-bold text-purple-950 uppercase tracking-wide mb-1">
                  MOE Primary School Catchment & Distance Categories
                </h3>
                <p className="text-xs text-purple-900 leading-relaxed">
                  Singapore Primary 1 registration gives priority to children living within 1km, followed by 1km to 2km. Below are all primary schools situated within the educational catchment of <strong>{n.name}</strong>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {n.primarySchools.map((sch) => {
                const isWithin1km = sch.distanceKm <= 1.0;
                return (
                  <div key={sch.name} className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    isWithin1km ? 'bg-white border-blue-200 shadow-2xs' : 'bg-slate-50/60 border-slate-200'
                  }`}>
                    <div>
                      <div className="flex justify-between items-start mb-1.5">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-xs font-bold text-[#0F172A]">{sch.name}</h4>
                            {sch.sapStatus && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-blue-100 text-blue-800">SAP</span>
                            )}
                            {sch.gepStatus && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-purple-100 text-purple-800">GEP</span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500">{sch.schoolType} {sch.affiliatedSecondary ? `&bull; Affiliated to ${sch.affiliatedSecondary}` : ''}</span>
                        </div>
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                          isWithin1km ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {sch.distanceKm} km
                        </span>
                      </div>

                      {sch.recentBallotingHistory && sch.recentBallotingHistory.length > 0 && (
                        <div className="mt-2 text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100 text-slate-600">
                          <span className="font-semibold block text-slate-700">Latest P1 Phase 2C Balloting:</span>
                          <span>{sch.recentBallotingHistory[0].ballotingDetails}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100 flex justify-between items-center text-[10px]">
                      <span className={`font-semibold ${isWithin1km ? 'text-emerald-700' : 'text-slate-500'}`}>
                        {isWithin1km ? '✓ Within 1km MOE Priority' : 'Within 1–2km Priority'}
                      </span>
                      <span className="text-slate-400">Opportunity: {sch.aiSchoolOpportunityScore || 80}/100</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Disclaimer */}
            <div className="p-3.5 rounded-xl bg-slate-100 text-slate-500 text-[11px] leading-relaxed">
              <strong>MOE Registration Rule:</strong> Distance is calculated strictly between the School Boundary Line (SBL) and the registered applicant address. Always cross-verify using OneMap SchoolQuery before lease or purchase execution.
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

        {/* 8. DISCUSSION FORUM TAB */}
        {activeTab === 'discussion' && (
          <DiscussionForum
            neighbourhood={n}
            language="en"
          />
        )}
      </div>
    </div>
  );
};
