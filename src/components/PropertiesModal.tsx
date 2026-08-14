import React, { useState } from 'react';
import { X, Building, Train, School, DollarSign, Bed, Calendar, Shield, ExternalLink, Video } from 'lucide-react';
import { Neighbourhood, Property } from '../types';

interface PropertiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  neighbourhood: Neighbourhood;
}

export const PropertiesModal: React.FC<PropertiesModalProps> = ({
  isOpen,
  onClose,
  neighbourhood,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'condo' | 'hdb'>('all');

  if (!isOpen) return null;

  const properties = neighbourhood.properties || [];
  const filtered = filterType === 'all' ? properties : properties.filter((p) => p.type === filterType);

  return (
    <div id="properties-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                Residential Developments in {neighbourhood.name}
              </h2>
              <p className="text-xs text-slate-400">
                Curated condo & HDB projects matching official URA/HDB records
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Toggle */}
        <div className="px-6 py-3.5 border-b border-slate-100 flex items-center gap-2 bg-[#F8FAFC]">
          <span className="text-xs font-semibold text-slate-400">Filter by:</span>
          {(['all', 'condo', 'hdb'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                filterType === t
                  ? 'bg-[#0F172A] text-white shadow-2xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {t === 'all' ? 'All Types' : t.toUpperCase()}
            </button>
          ))}
          <span className="text-xs text-slate-400 ml-auto font-mono">{filtered.length} developments</span>
        </div>

        {/* Properties Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((prop) => {
            const price = prop.price || prop.medianPrice || 1500000;
            const bedrooms = prop.bedrooms || 3;
            const walkMin = prop.distanceToMrtWalkMin || Math.max(3, Math.round(prop.distanceToMrtMeters / 80));
            const schoolDist = prop.distanceToSchoolKm || 0.7;
            const sqft = prop.sqft || (bedrooms === 3 ? 1050 : 850);
            const address = prop.address || `${prop.name}, ${neighbourhood.name}, Singapore`;

            return (
              <div
                key={prop.id}
                className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-2xs hover:border-slate-300 hover:shadow-xs transition-all flex flex-col justify-between"
              >
                <div className="relative h-44 bg-slate-100 overflow-hidden">
                  <img
                    src={prop.imageUrl}
                    alt={prop.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase bg-slate-900/80 backdrop-blur-xs text-white">
                      {prop.type}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-semibold bg-white/90 backdrop-blur-xs text-slate-800">
                      TOP {prop.topYear}
                    </span>
                  </div>

                  <div className="absolute bottom-3 right-3 px-3 py-1 rounded-xl text-xs font-mono font-bold bg-blue-600 text-white shadow-2xs">
                    ${(price / 1000000).toFixed(2)}M &bull; ${prop.psf} psf
                  </div>
                </div>

                <div className="p-4 space-y-2.5">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F172A]">{prop.name}</h3>
                    <p className="text-xs text-slate-400">{address}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                    <div className="flex items-center gap-1.5">
                      <Train className="w-3.5 h-3.5 text-blue-600" />
                      <span>{walkMin} min walk to MRT</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <School className="w-3.5 h-3.5 text-blue-600" />
                      <span>{prop.nearestPrimarySchool || `${schoolDist} km to School`}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Bed className="w-3.5 h-3.5 text-blue-600" />
                      <span>{bedrooms} Beds ({sqft} sqft)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-slate-400" />
                      <span>{prop.tenure}</span>
                    </div>
                  </div>

                  {/* P1 Admission Catchment Badge */}
                  <div className="p-2.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1.5 text-blue-900 font-medium">
                      <School className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>
                        {prop.nearestPrimarySchoolMOEDistanceCategory === 'within_1km'
                          ? '✓ MOE <1km Priority Catchment'
                          : '1km – 2km Secondary Priority'}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-blue-700 bg-white px-2 py-0.5 rounded-md border border-blue-200">
                      P1 Score: {prop.primarySchoolOpportunityScore || 85}/100
                    </span>
                  </div>

                  {prop.p1BoundaryRisk && prop.p1BoundaryRisk !== 'None' && (
                    <div className="text-[10px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                      ⚠️ {prop.p1BoundaryRisk} — check OneMap SchoolQuery
                    </div>
                  )}

                  {prop.description && (
                    <p className="text-xs text-slate-500 leading-relaxed pt-1 line-clamp-2">
                      {prop.description}
                    </p>
                  )}

                  {(prop.videoWalkthroughUrl || prop.walkthroughVideoUrl) && (
                    <div className="pt-2 border-t border-slate-100">
                      <a
                        href={prop.videoWalkthroughUrl || prop.walkthroughVideoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Watch Video Tour</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
