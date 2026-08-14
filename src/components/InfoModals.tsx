import React from 'react';
import { X, HelpCircle, Database, Info, ShieldCheck, Sparkles, Train, School, DollarSign, Building } from 'lucide-react';

interface InfoModalProps {
  type: 'howItWorks' | 'dataSources' | 'about' | null;
  onClose: () => void;
}

export const InfoModals: React.FC<InfoModalProps> = ({ type, onClose }) => {
  if (!type) return null;

  return (
    <div id="info-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              {type === 'howItWorks' && <HelpCircle className="w-4 h-4" />}
              {type === 'dataSources' && <Database className="w-4 h-4" />}
              {type === 'about' && <Info className="w-4 h-4" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                {type === 'howItWorks' && 'How WhereSG AI Works'}
                {type === 'dataSources' && 'Official Singapore Data Sources'}
                {type === 'about' && 'About WhereSG AI'}
              </h2>
              <p className="text-xs text-slate-400">Methodology and platform reference</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
          {type === 'howItWorks' && (
            <>
              <p>
                WhereSG AI bridges freeform human lifestyle desires with hard official data from Singapore statutory boards.
              </p>
              <div className="space-y-3 pt-2">
                <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-slate-200">
                  <h4 className="font-bold text-[#0F172A] mb-1">1. Natural Language Intent Parsing</h4>
                  <p className="text-xs text-slate-500">
                    We use Google Gemini AI to parse your budget, family size, workplace commute targets, and priority weights without forcing you through cumbersome forms.
                  </p>
                </div>

                <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-slate-200">
                  <h4 className="font-bold text-[#0F172A] mb-1">2. Multi-Metric Scoring Engine</h4>
                  <p className="text-xs text-slate-500">
                    Our scoring algorithm evaluates 8 distinct criteria: Affordability against current URA/HDB median prices, door-to-door transit minutes, MOE primary school priority (1km / 2km), hawkers, malls, green spaces, healthcare, and URA Master Plan growth upside.
                  </p>
                </div>

                <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-slate-200">
                  <h4 className="font-bold text-[#0F172A] mb-1">3. Transparent AI Synthesis & Map Exploration</h4>
                  <p className="text-xs text-slate-500">
                    Explore ranked estates on our interactive SVG map with verified POI markers and detailed breakdowns.
                  </p>
                </div>
              </div>
            </>
          )}

          {type === 'dataSources' && (
            <>
              <p>
                WhereSG AI relies strictly on authoritative open data published by Singapore government agencies:
              </p>
              <div className="grid grid-cols-1 gap-2.5 pt-2">
                {[
                  { name: 'data.gov.sg', role: 'National open data portal for demographic & public housing trends.' },
                  { name: 'URA (Urban Redevelopment Authority)', role: 'Master Plan zoning, private property caveats & rental contracts.' },
                  { name: 'HDB (Housing & Development Board)', role: 'Resale flat prices, BTO supply pipelines, and township amenities.' },
                  { name: 'LTA DataMall', role: 'Real-time MRT lines, bus stops, travel times, and rail extension milestones.' },
                  { name: 'OneMap Singapore', role: 'Geospatial coordinates, school catchment boundaries & planning area polygons.' },
                  { name: 'SingStat & MAS', role: 'Household income distributions and mortgage interest rate benchmarks.' },
                ].map((s) => (
                  <div key={s.name} className="p-3.5 bg-[#F8FAFC] rounded-2xl border border-slate-200">
                    <strong className="text-[#0F172A] block text-xs">{s.name}</strong>
                    <span className="text-xs text-slate-500">{s.role}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {type === 'about' && (
            <>
              <p>
                WhereSG AI was built to solve the frustration of finding the right home in Singapore. Rather than browsing raw property portals cluttered with duplicate listings, WhereSG AI helps you discover the best <em>neighbourhoods</em> tailored to your real life.
              </p>
              <p>
                Whether you are a young couple hunting for your first BTO/condo, a family seeking Phase 2C school priority within 1km, or expatriates finding the fastest commute to Marina Bay and Changi, WhereSG AI delivers clear, unbiased intelligence.
              </p>
              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-blue-900 text-xs">
                <strong>Version 2.4 (Singapore Edition)</strong> &bull; Updated with 2026 URA Master Plan & rail expansion schedules.
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
