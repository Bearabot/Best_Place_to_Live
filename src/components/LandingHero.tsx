import React, { useState } from 'react';
import { Search, Sparkles, ShieldCheck, Brain, UserCheck, BookmarkCheck, Building2, School, Train, DollarSign, Trees, HeartPulse, GraduationCap, Compass } from 'lucide-react';
import { UserObjective } from '../types';

interface LandingHeroProps {
  onSearch: (prompt: string, objective?: UserObjective) => void;
  isLoading: boolean;
  onOpenAdvancedFilter: () => void;
}

const P1_EXAMPLE_PROMPTS = [
  {
    id: 'p1-top-clusters',
    icon: GraduationCap,
    title: 'Top Primary Clusters (Bukit Timah / Bishan / Marine Parade)',
    prompt: 'Family targeting 1km to top SAP/GEP Primary Schools (e.g. Nanyang, Catholic High, Tao Nan), 3-bedroom condo under $2M with good MRT access.',
  },
  {
    id: 'p1-phase2c-safe',
    icon: School,
    title: 'Phase 2C Safe Balloting: 3+ Schools within 1km',
    prompt: 'Young parents looking for resale HDB or condo under $1.4M in an estate with 3+ primary schools within 1km to avoid balloting risk.',
  },
  {
    id: 'p1-east-corridor',
    icon: Building2,
    title: 'East Coast School Corridor & CBD Commute',
    prompt: 'Looking for 3-bedroom home near Tao Nan / CHIJ Katong within 1km, budget $2.2M, with commute to MBFC / CBD under 30 minutes.',
  },
  {
    id: 'p1-heartland-value',
    icon: DollarSign,
    title: 'Heartland Value: Tampines / Pasir Ris Schools',
    prompt: 'Executive condo or 4-Room HDB under $1M within 1km of St. Hilda\'s or Gongshang Primary with walking distance to MRT.',
  },
];

const GENERAL_EXAMPLE_PROMPTS = [
  {
    id: 'young-couple',
    icon: Building2,
    title: 'Young couple, close to CBD, condo under $1.5m',
    prompt: 'Young couple looking for a 2-bedroom condo under $1.5m, close to CBD and Raffles Place, near cafes, MRT and gym.',
  },
  {
    id: 'family-kids',
    icon: School,
    title: 'Family with kids, near parks & MRT',
    prompt: 'We are a family of four looking for a 3-bedroom condo under $1.8m. I work at MBFC and my wife works at Changi. We want to be near MRT, within 1km of a primary school and near parks.',
  },
  {
    id: 'budget-rental',
    icon: DollarSign,
    title: 'Budget rental under $3k, near business parks',
    prompt: 'Looking for a rental under $3k/month near Changi Business Park or One-North, accessible by direct bus or MRT, with nearby hawker food.',
  },
  {
    id: 'retiree',
    icon: Trees,
    title: 'Retiree, quiet area, near parks and healthcare',
    prompt: 'Retiree couple looking for a quiet, peaceful HDB or condo near nature parks, polyclinics, hospitals, and wet markets.',
  },
];

export const LandingHero: React.FC<LandingHeroProps> = ({
  onSearch,
  isLoading,
  onOpenAdvancedFilter,
}) => {
  const [objective, setObjective] = useState<UserObjective>('general');
  const [promptText, setPromptText] = useState(
    'We are a family of four looking for a 3-bedroom condo under $1.8m. I work at MBFC and my wife works at Changi. We want to be near MRT, within 1km of a primary school and near parks.'
  );

  const handleObjectiveSelect = (newObjective: UserObjective) => {
    setObjective(newObjective);
    if (newObjective === 'p1_application') {
      setPromptText('Family targeting 1km to top SAP/GEP Primary Schools (e.g. Nanyang, Catholic High, Tao Nan, St. Hilda\'s), 3-bedroom condo under $2M with good MRT access.');
    } else {
      setPromptText('We are a family of four looking for a 3-bedroom condo under $1.8m. I work at MBFC and my wife works at Changi. We want to be near MRT, within 1km of a primary school and near parks.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (promptText.trim()) {
      onSearch(promptText.trim(), objective);
    }
  };

  const currentPrompts = objective === 'p1_application' ? P1_EXAMPLE_PROMPTS : GENERAL_EXAMPLE_PROMPTS;

  return (
    <div id="landing-hero-container" className="min-h-[calc(100vh-4rem)] flex flex-col justify-between">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full">
        {/* Hero Title & Vector Skyline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-8">
          <div className="lg:col-span-7">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Singapore Real Estate Intelligence</div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-[1.15] mb-4">
              Where should <br className="hidden sm:inline" />
              you live in Singapore?
            </h1>
            <p className="text-base sm:text-lg text-slate-500 leading-relaxed max-w-xl">
              AI-powered insights from official government data to help you discover the perfect neighbourhood that fits your budget, family commute, and lifestyle.
            </p>
          </div>

          {/* Singapore Skyline Vector Illustration */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-xs relative bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">
              <svg viewBox="0 0 400 240" className="w-full h-auto text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.5">
                {/* Singapore Flyer */}
                <circle cx="90" cy="140" r="45" stroke="#94a3b8" strokeDasharray="3 3" />
                <circle cx="90" cy="140" r="10" fill="#cbd5e1" />
                <line x1="90" y1="140" x2="60" y2="190" stroke="#94a3b8" />
                <line x1="90" y1="140" x2="120" y2="190" stroke="#94a3b8" />
                <line x1="90" y1="95" x2="90" y2="185" stroke="#94a3b8" strokeWidth="0.8" />
                <line x1="45" y1="140" x2="135" y2="140" stroke="#94a3b8" strokeWidth="0.8" />

                {/* Marina Bay Sands Towers & SkyPark */}
                <path d="M 230 190 L 235 90 L 250 90 L 255 190 Z" fill="#f1f5f9" stroke="#64748b" />
                <path d="M 265 190 L 270 90 L 285 90 L 290 190 Z" fill="#f1f5f9" stroke="#64748b" />
                <path d="M 300 190 L 305 90 L 320 90 L 325 190 Z" fill="#f1f5f9" stroke="#64748b" />
                {/* SkyPark surfboard */}
                <path d="M 215 88 Q 280 75 350 85 Q 345 92 315 90 Q 255 90 220 92 Z" fill="#0f172a" stroke="#0f172a" />
                <circle cx="340" cy="80" r="3" fill="#2563eb" />

                {/* CBD Skyscrapers */}
                <rect x="140" y="70" width="25" height="120" fill="#f8fafc" stroke="#94a3b8" />
                <line x1="140" y1="100" x2="165" y2="100" stroke="#cbd5e1" />
                <line x1="140" y1="130" x2="165" y2="130" stroke="#cbd5e1" />
                <line x1="140" y1="160" x2="165" y2="160" stroke="#cbd5e1" />

                <rect x="175" y="100" width="30" height="90" fill="#ffffff" stroke="#94a3b8" />
                <polygon points="175,100 190,60 205,100" fill="#f1f5f9" stroke="#94a3b8" />

                <rect x="345" y="110" width="28" height="80" fill="#f8fafc" stroke="#94a3b8" />

                {/* Ground & Waterfront Waves */}
                <line x1="20" y1="190" x2="380" y2="190" stroke="#475569" strokeWidth="2" />
                <path d="M 20 205 Q 60 198 100 205 T 180 205 T 260 205 T 340 205 T 380 205" stroke="#2563eb" strokeWidth="1.5" />
                <path d="M 40 215 Q 80 210 120 215 T 200 215 T 280 215 T 360 215" stroke="#93c5fd" strokeWidth="1" strokeOpacity="0.7" />
              </svg>
              <div className="text-center mt-2 flex items-center justify-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">URA Master Plan Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* User Objective Switch */}
        <div id="user-objective-switch-container" className="mb-6">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Select Primary Objective</span>
            <span className="text-xs text-blue-600 font-medium">Customizes recommendation weights</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/80">
            {/* Option 1: Acing the P1 Application System */}
            <button
              id="objective-switch-p1"
              type="button"
              onClick={() => handleObjectiveSelect('p1_application')}
              className={`p-3.5 sm:p-4 rounded-xl text-left transition-all cursor-pointer flex items-start gap-3 border ${
                objective === 'p1_application'
                  ? 'bg-white text-[#0F172A] border-blue-600 shadow-md ring-2 ring-blue-500/20'
                  : 'bg-transparent text-slate-600 border-transparent hover:bg-white/60'
              }`}
            >
              <div className={`p-2.5 rounded-xl shrink-0 transition-colors ${
                objective === 'p1_application' ? 'bg-blue-600 text-white' : 'bg-slate-200/70 text-slate-600'
              }`}>
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs sm:text-sm font-bold text-[#0F172A]">1) Acing the P1 Application System</span>
                  {objective === 'p1_application' && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded">Active</span>
                  )}
                </div>
                <p className="text-xs text-slate-500 leading-snug">
                  Prioritize 1km home-school MOE Phase 2C priority, balloting safety buffers & school clusters.
                </p>
              </div>
            </button>

            {/* Option 2: General buyer / renter */}
            <button
              id="objective-switch-general"
              type="button"
              onClick={() => handleObjectiveSelect('general')}
              className={`p-3.5 sm:p-4 rounded-xl text-left transition-all cursor-pointer flex items-start gap-3 border ${
                objective === 'general'
                  ? 'bg-white text-[#0F172A] border-blue-600 shadow-md ring-2 ring-blue-500/20'
                  : 'bg-transparent text-slate-600 border-transparent hover:bg-white/60'
              }`}
            >
              <div className={`p-2.5 rounded-xl shrink-0 transition-colors ${
                objective === 'general' ? 'bg-[#0F172A] text-white' : 'bg-slate-200/70 text-slate-600'
              }`}>
                <Compass className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs sm:text-sm font-bold text-[#0F172A]">2) General buyer / renter</span>
                  {objective === 'general' && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-slate-100 text-slate-700 border border-slate-300 rounded">Active</span>
                  )}
                </div>
                <p className="text-xs text-slate-500 leading-snug">
                  Balanced commute times, budget affordability, MRT access, hawker amenities & lifestyle.
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Natural Language Prompt Search Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-8">
          <form onSubmit={handleSubmit}>
            <div className="flex items-center justify-between mb-3">
              <label htmlFor="search-prompt-input" className="block text-sm font-bold text-[#0F172A] tracking-tight">
                {objective === 'p1_application'
                  ? 'Describe your P1 school target, preferred budget & property type'
                  : 'Describe your lifestyle, family & preferences'}
              </label>
              <button
                type="button"
                onClick={onOpenAdvancedFilter}
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer flex items-center gap-1"
              >
                Structured Form Filters &rarr;
              </button>
            </div>

            <div className="relative mb-4">
              <textarea
                id="search-prompt-input"
                rows={3}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder={objective === 'p1_application'
                  ? 'Example: Family targeting 1km to top Primary Schools (e.g. Nanyang, Catholic High, Tao Nan), 3-bedroom condo under $2M with good MRT access.'
                  : 'Example: We are a family of four looking for a 3-bedroom condo under $1.8m. I work at MBFC and my wife works at Changi. We want to be near MRT, within 1km of a primary school and near parks.'}
                className="w-full px-4 py-3.5 text-sm sm:text-base text-[#0F172A] bg-[#F8FAFC] border border-slate-200 rounded-2xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600 focus:border-transparent resize-none leading-relaxed transition-all placeholder:text-slate-400 font-sans"
              />
              <div className="absolute bottom-3.5 right-3.5 text-slate-400">
                <Sparkles className="w-4 h-4 text-blue-600" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-blue-600" />
                <span>
                  {objective === 'p1_application'
                    ? 'P1 Mode: Weights 1km MOE catchment, SAP/GEP schools & balloting risk buffers'
                    : 'General Mode: Balanced multi-factor analysis across commute, price & amenities'}
                </span>
              </div>

              <button
                id="search-submit-btn"
                type="submit"
                disabled={isLoading || !promptText.trim()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0F172A] hover:bg-slate-800 text-white font-medium text-sm rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Analyzing official SG data...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Search Neighbourhoods</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Try Example Prompts */}
        <div className="mb-14">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {objective === 'p1_application' ? 'P1 Application Strategy Presets' : 'Example Criteria Presets'}
            </p>
            <div className="flex gap-2 text-xs font-medium">
              <span className="text-blue-600 border-b-2 border-blue-600 pb-0.5 px-1 font-semibold">
                {objective === 'p1_application' ? 'P1 Focused' : 'General Living'}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {currentPrompts.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  id={`example-prompt-${item.id}`}
                  onClick={() => {
                    setPromptText(item.prompt);
                    onSearch(item.prompt, objective);
                  }}
                  className="flex items-start gap-3.5 p-4 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 text-left transition-all hover:shadow-lg hover:border-slate-300 cursor-pointer group"
                >
                  <div className="p-2.5 rounded-xl bg-[#F8FAFC] text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors shrink-0 border border-slate-100">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-[#0F172A] group-hover:text-blue-600 transition-colors leading-snug">
                      {item.title}
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Why use WhereSG AI? 4 Value Props */}
        <div className="mb-14">
          <div className="text-left mb-8 max-w-md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Architecture & Data Logic</div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">Precision Real Estate Engine</h2>
            <p className="text-slate-500 text-sm mt-1">
              Engineered specifically for Singapore homebuyers, parents and tenants with zero hallucinations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 hover:shadow-xl transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 border border-blue-100">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1.5">Official Data Provenance</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Powered directly by gov.sg data: MOE SchoolFinder, URA caveat transactions, LTA DataMall, SingStat, and OneMap.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 hover:shadow-xl transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 border border-blue-100">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1.5">P1 Registration System</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Precise 1km distance priority scoring, Phase 2C risk assessments, and multi-school backup coverage.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 hover:shadow-xl transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 border border-blue-100">
                <Brain className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1.5">Metric Optimization</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Advanced multi-metric analysis matches your exact workplace commute, budget ceiling, and lifestyle.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 hover:shadow-xl transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 border border-blue-100">
                <BookmarkCheck className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1.5">Save & Compare Matrix</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Shortlist favourite estates, compare side-by-side metrics, and export comprehensive printable PDF reports.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Trusted Data From Agency Badges Footer Section */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Connected Data Streams
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 text-xs font-medium text-slate-600">
              <div className="flex items-center gap-1.5 text-slate-900 font-bold">
                <div className="w-2 h-2 rounded-full bg-blue-600" /> data.gov.sg
              </div>
              <div>MOE SchoolFinder</div>
              <div>SingStat</div>
              <div className="flex items-center gap-1">
                <Train className="w-3.5 h-3.5 text-blue-600" /> LTA DataMall
              </div>
              <div>OneMap SG</div>
              <div>URA Master Plan</div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 font-medium uppercase tracking-[0.2em] gap-3">
            <div>© 2026 ESTATE METRICS ENGINE (SG)</div>
            <div>STATUS: REAL-TIME API ACTIVE</div>
            <div className="flex gap-4 lowercase tracking-normal text-xs text-slate-500">
              <span className="cursor-pointer hover:text-slate-800">Terms</span>
              <span className="cursor-pointer hover:text-slate-800">Privacy</span>
              <span className="cursor-pointer hover:text-slate-800">Data Sources</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
