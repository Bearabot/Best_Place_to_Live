import React from 'react';
import { X, Download, Printer, CheckCircle2, ShieldCheck, MapPin } from 'lucide-react';
import { NeighbourhoodScore, SearchQuery } from '../types';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  scoreItem: NeighbourhoodScore;
  query: SearchQuery;
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  isOpen,
  onClose,
  scoreItem,
  query,
}) => {
  if (!isOpen) return null;

  const { neighbourhood: n, breakdown, keyHighlights, aiReasoning, overallScore, matchGrade } = scoreItem;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="export-report-modal" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/40 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-xl border border-slate-200 overflow-hidden my-auto print:shadow-none print:border-none print:max-h-none">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-white print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Official Recommendation Report</h2>
              <p className="text-xs text-slate-400">Synthesized metrics and estate breakdown</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 bg-[#0F172A] hover:bg-slate-800 text-white font-medium text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Report Document Body */}
        <div className="p-8 overflow-y-auto space-y-6 text-slate-800 font-sans" id="printable-report-body">
          {/* Document Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xs">W</div>
                <h1 className="text-2xl font-black tracking-tight text-[#0F172A]">WhereSG AI Property Intelligence</h1>
              </div>
              <p className="text-xs text-slate-500">Government Open Data Synthesis &bull; Singapore Urban Recommendation</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono text-slate-500">Date: {new Date().toLocaleDateString('en-SG')}</span>
              <div className="mt-1">
                <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
                  VERIFIED ADVISORY
                </span>
              </div>
            </div>
          </div>

          {/* Target Profile Summary */}
          <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200 text-xs space-y-1">
            <h3 className="font-semibold text-slate-400 uppercase tracking-wider text-[11px] mb-2">Search Criteria</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div><span className="text-slate-400">Intent:</span> <strong className="capitalize text-[#0F172A] ml-1">{query.intent} ({query.propertyType})</strong></div>
              <div><span className="text-slate-400">Max Budget:</span> <strong className="text-[#0F172A] font-mono ml-1">${(query.budgetMax / (query.intent === 'buy' ? 1000000 : 1000)).toFixed(1)}{query.intent === 'buy' ? 'M' : 'k'}</strong></div>
              <div><span className="text-slate-400">Bedrooms:</span> <strong className="text-[#0F172A] ml-1">{query.bedrooms}+ BR</strong></div>
              <div><span className="text-slate-400">Household:</span> <strong className="text-[#0F172A] ml-1">{query.familyProfile.adults}A, {query.familyProfile.children}C</strong></div>
            </div>
          </div>

          {/* Top Recommendation Overview */}
          <div className="flex items-center justify-between p-5 bg-[#F8FAFC] border border-blue-100 rounded-2xl shadow-2xs">
            <div>
              <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider">Top Match Recommendation</span>
              <h2 className="text-2xl font-extrabold text-[#0F172A] mt-0.5">{n.name}</h2>
              <p className="text-xs text-slate-500">{n.tag}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-black text-blue-600 font-mono">{overallScore}<span className="text-sm font-normal text-slate-400">/100</span></div>
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">{matchGrade}</span>
            </div>
          </div>

          {/* Score Matrix & Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <h4 className="font-semibold text-slate-400 uppercase tracking-wider mb-2">Score Breakdown</h4>
              <div className="space-y-1.5">
                {[
                  { label: 'Affordability', score: breakdown.affordability },
                  { label: 'Transport & MRT', score: breakdown.transport },
                  { label: 'Commute Efficiency', score: breakdown.commute },
                  { label: 'Primary Schools Catchment', score: breakdown.schools },
                  { label: 'Family Amenities & Hawkers', score: breakdown.familyAmenities },
                  { label: 'Lifestyle & Parks', score: breakdown.lifestyle },
                  { label: 'Healthcare Accessibility', score: breakdown.healthcare },
                  { label: 'URA Master Plan Fundamentals', score: breakdown.areaFundamentals },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-600">{item.label}</span>
                    <strong className="text-[#0F172A] font-mono">{item.score} / 100</strong>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-400 uppercase tracking-wider mb-2">Key Highlights</h4>
              <ul className="space-y-2">
                {keyHighlights.map((hl, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-slate-700 p-2 rounded-xl bg-[#F8FAFC] border border-slate-100">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* AI Executive Summary */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 text-xs shadow-2xs">
            <h4 className="font-bold text-[#0F172A] mb-1">Executive Advisory Summary</h4>
            <p className="text-slate-600 leading-relaxed font-normal">{aiReasoning}</p>
          </div>

          {/* Official Disclaimer */}
          <div className="pt-4 border-t border-slate-200 text-[10px] text-slate-400 leading-relaxed">
            <p>
              Data aggregated from data.gov.sg, Urban Redevelopment Authority (URA), Housing & Development Board (HDB), Land Transport Authority (LTA DataMall), SingStat, and OneMap. Real estate transactions and school balloting statistics are subject to official government updates.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
