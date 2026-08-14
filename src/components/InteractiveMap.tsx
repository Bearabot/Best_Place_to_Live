import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Train, School, Utensils, ShoppingBag, Trees, HeartPulse, Building, Eye, Layers } from 'lucide-react';
import { Neighbourhood, POI } from '../types';

interface InteractiveMapProps {
  activeNeighbourhood: Neighbourhood;
  allNeighbourhoods: Neighbourhood[];
  onSelectNeighbourhood: (id: string) => void;
  onSelectProperty?: (propertyId: string) => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  activeNeighbourhood,
  allNeighbourhoods,
  onSelectNeighbourhood,
  onSelectProperty,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [selectedPoi, setSelectedPoi] = useState<POI | null>(null);
  const [activeLayers, setActiveLayers] = useState<{
    mrt: boolean;
    school: boolean;
    hawker: boolean;
    mall: boolean;
    park: boolean;
    hospital: boolean;
    property: boolean;
  }>({
    mrt: true,
    school: true,
    hawker: true,
    mall: true,
    park: true,
    hospital: true,
    property: true,
  });

  const toggleLayer = (layer: keyof typeof activeLayers) => {
    setActiveLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  // SVG viewBox dynamics based on active neighbourhood
  const isZoomed = zoomLevel > 1;
  const center = activeNeighbourhood.centerSvg || { x: 500, y: 350 };
  
  // When zoomed in, focus on the active area (bounding box roughly 400x280)
  const viewBox = isZoomed
    ? `${Math.max(0, center.x - 180)} ${Math.max(0, center.y - 130)} 360 260`
    : '0 0 1000 650';

  const poiList = activeNeighbourhood.poiList || [];

  return (
    <div id="interactive-map-container" className="bg-white rounded-3xl overflow-hidden border border-slate-200 relative shadow-sm">
      {/* Map Header & Layer Toggles */}
      <div className="bg-white px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 z-10 relative">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-600" />
            <span>Map Layers</span>
          </span>
          <span className="text-xs font-bold text-[#0F172A] hidden sm:inline">&bull; {activeNeighbourhood.name} Area</span>
        </div>

        {/* POI Layer Toggle Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            id="toggle-layer-mrt"
            onClick={() => toggleLayer('mrt')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer ${
              activeLayers.mrt ? 'bg-blue-600 text-white shadow-2xs font-semibold' : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Train className="w-3 h-3" />
            <span>MRT</span>
          </button>

          <button
            id="toggle-layer-school"
            onClick={() => toggleLayer('school')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer ${
              activeLayers.school ? 'bg-indigo-600 text-white shadow-2xs font-semibold' : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <School className="w-3 h-3" />
            <span>Schools &le;1km</span>
          </button>

          <button
            id="toggle-layer-hawker"
            onClick={() => toggleLayer('hawker')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer ${
              activeLayers.hawker ? 'bg-amber-600 text-white shadow-2xs font-semibold' : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Utensils className="w-3 h-3" />
            <span>Hawkers</span>
          </button>

          <button
            id="toggle-layer-mall"
            onClick={() => toggleLayer('mall')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer ${
              activeLayers.mall ? 'bg-sky-600 text-white shadow-2xs font-semibold' : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <ShoppingBag className="w-3 h-3" />
            <span>Malls</span>
          </button>

          <button
            id="toggle-layer-park"
            onClick={() => toggleLayer('park')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer ${
              activeLayers.park ? 'bg-emerald-600 text-white shadow-2xs font-semibold' : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Trees className="w-3 h-3" />
            <span>Parks</span>
          </button>

          <button
            id="toggle-layer-hospital"
            onClick={() => toggleLayer('hospital')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 transition-all cursor-pointer ${
              activeLayers.hospital ? 'bg-rose-600 text-white shadow-2xs font-semibold' : 'bg-[#F8FAFC] text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <HeartPulse className="w-3 h-3" />
            <span>Clinics</span>
          </button>
        </div>
      </div>

      {/* SVG Interactive Canvas */}
      <div className="relative w-full h-[340px] sm:h-[400px] bg-[#edf2f7] overflow-hidden select-none">
        <svg
          viewBox={viewBox}
          className="w-full h-full transition-all duration-500 ease-out"
          style={{ cursor: 'grab' }}
        >
          <defs>
            {/* Water and Land Gradients */}
            <linearGradient id="singaporeLand" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#f1f5f9" />
            </linearGradient>

            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" strokeWidth="0.5" />
            </pattern>

            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#2563eb" floodOpacity="0.35" />
            </filter>
          </defs>

          {/* Water Background */}
          <rect width="1000" height="650" fill="#e2e8f0" />
          <rect width="1000" height="650" fill="url(#grid)" opacity="0.6" />

          {/* Singapore Main Island Outline */}
          <path
            d="M 120 320 
               Q 180 200 350 160 
               Q 520 130 680 140 
               Q 860 160 930 250 
               Q 960 310 910 380 
               Q 840 450 750 490 
               Q 620 520 480 530 
               Q 350 540 220 480 
               Q 90 440 120 320 Z"
            fill="url(#singaporeLand)"
            stroke="#cbd5e1"
            strokeWidth="2.5"
          />

          {/* Sentosa Island */}
          <path
            d="M 440 545 Q 490 540 520 560 Q 480 580 430 565 Z"
            fill="#f1f5f9"
            stroke="#cbd5e1"
            strokeWidth="1.5"
          />
          <text x="475" y="560" fontSize="9" fill="#64748b" textAnchor="middle" fontWeight="600">Sentosa</text>

          {/* Pulau Ubin */}
          <path
            d="M 820 140 Q 890 120 920 150 Q 870 175 800 160 Z"
            fill="#f1f5f9"
            stroke="#cbd5e1"
            strokeWidth="1.5"
          />
          <text x="860" y="150" fontSize="9" fill="#64748b" textAnchor="middle" fontWeight="600">Pulau Ubin</text>

          {/* Major Expressways & Connectors (PIE, TPE, ECP, CTE, AYE, KPE) */}
          <path d="M 160 410 Q 450 380 870 340" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="6 3" />
          <path d="M 640 170 Q 750 240 890 320" fill="none" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M 520 170 Q 510 360 490 510" fill="none" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M 480 500 Q 700 480 860 420" fill="none" stroke="#cbd5e1" strokeWidth="2" />

          {/* MRT Network Lines across SG */}
          {/* East-West Line (Green) */}
          <path d="M 180 440 L 310 420 L 440 460 L 500 490 L 620 450 L 790 360 L 820 260" fill="none" stroke="#10b981" strokeWidth="2.5" strokeOpacity="0.85" />
          
          {/* Downtown Line (Blue) */}
          <path d="M 410 370 L 480 420 L 510 480 L 600 430 L 790 365" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeOpacity="0.85" />
          
          {/* North-South Line (Red) */}
          <path d="M 310 420 L 380 260 L 460 210 L 530 380 L 505 485" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeOpacity="0.85" />
          
          {/* Thomson-East Coast Line (Brown) */}
          <path d="M 460 200 L 500 370 L 500 480 L 670 470" fill="none" stroke="#854d0e" strokeWidth="2" strokeOpacity="0.85" />
          
          {/* North-East Line (Purple) */}
          <path d="M 480 500 L 540 430 L 630 270 L 700 200" fill="none" stroke="#a855f7" strokeWidth="2" strokeOpacity="0.85" />

          {/* Other Singapore Planning Areas (Clickable polygons) */}
          {allNeighbourhoods.map((n) => {
            const isActive = n.id === activeNeighbourhood.id;
            return (
              <g key={n.id} onClick={() => onSelectNeighbourhood(n.id)} className="cursor-pointer">
                <path
                  d={n.boundsSvg}
                  fill={isActive ? '#2563eb' : '#ffffff'}
                  fillOpacity={isActive ? 0.22 : 0.6}
                  stroke={isActive ? '#2563eb' : '#94a3b8'}
                  strokeWidth={isActive ? 2.5 : 1}
                  filter={isActive ? 'url(#glow)' : undefined}
                  className="transition-all hover:fill-blue-100 hover:fill-opacity-50"
                />
                <text
                  x={n.centerSvg.x}
                  y={n.centerSvg.y}
                  textAnchor="middle"
                  fontSize={isActive ? '13' : '11'}
                  fontWeight={isActive ? '800' : '600'}
                  fill={isActive ? '#1e3a8a' : '#475569'}
                  className="pointer-events-none drop-shadow-xs"
                >
                  {n.name.toUpperCase()}
                </text>
              </g>
            );
          })}

          {/* 1KM Primary School Catchment Buffer */}
          {activeLayers.school && (
            <circle
              cx={center.x}
              cy={center.y}
              r={isZoomed ? 85 : 55}
              fill="#2563eb"
              fillOpacity="0.08"
              stroke="#2563eb"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          )}

          {/* Render POIs */}
          {poiList.map((poi) => {
            if (!activeLayers[poi.type as keyof typeof activeLayers]) return null;

            let bgColor = '#0F172A';
            let iconLetter = '•';

            if (poi.type === 'mrt') {
              bgColor = '#2563eb';
              iconLetter = 'M';
            } else if (poi.type === 'school') {
              bgColor = '#6366f1';
              iconLetter = 'S';
            } else if (poi.type === 'hawker') {
              bgColor = '#d97706';
              iconLetter = 'H';
            } else if (poi.type === 'mall') {
              bgColor = '#0284c7';
              iconLetter = 'R';
            } else if (poi.type === 'park') {
              bgColor = '#059669';
              iconLetter = 'P';
            } else if (poi.type === 'hospital') {
              bgColor = '#e11d48';
              iconLetter = '+';
            } else if (poi.type === 'property') {
              bgColor = '#0F172A';
              iconLetter = '$';
            }

            return (
              <g
                key={poi.id}
                onClick={() => {
                  setSelectedPoi(poi);
                  if (poi.type === 'property' && onSelectProperty) {
                    onSelectProperty(poi.id);
                  }
                }}
                className="cursor-pointer group"
              >
                {/* Pin Circle */}
                <circle
                  cx={poi.x}
                  cy={poi.y}
                  r={isZoomed ? 9 : 7}
                  fill={bgColor}
                  stroke="#ffffff"
                  strokeWidth={2}
                  className="transition-transform group-hover:scale-125 origin-center drop-shadow-sm"
                />
                <text
                  x={poi.x}
                  y={poi.y + (isZoomed ? 3.5 : 3)}
                  fontSize={isZoomed ? '9' : '7.5'}
                  fontWeight="bold"
                  fill="#ffffff"
                  textAnchor="middle"
                  className="pointer-events-none"
                >
                  {iconLetter}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Selected POI Tooltip Overlay */}
        {selectedPoi && (
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs bg-[#0F172A] text-white p-3.5 rounded-2xl border border-slate-700 shadow-xl z-20 text-xs">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-bold text-blue-400 text-sm">{selectedPoi.name}</span>
              <button
                onClick={() => setSelectedPoi(null)}
                className="text-slate-400 hover:text-white cursor-pointer px-1"
              >
                ✕
              </button>
            </div>
            {selectedPoi.details && <p className="text-slate-300 leading-snug">{selectedPoi.details}</p>}
            {selectedPoi.ranking && (
              <span className="inline-block mt-1.5 px-2 py-0.5 rounded-full bg-blue-900/60 text-blue-200 text-[10px] font-semibold border border-blue-700">
                {selectedPoi.ranking}
              </span>
            )}
            {selectedPoi.lines && (
              <div className="flex items-center gap-1 mt-1.5">
                {selectedPoi.lines.map((l) => (
                  <span key={l} className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-blue-300 border border-slate-700">
                    {l}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Zoom & View Controls Overlay */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-20">
          <button
            id="map-zoom-in-btn"
            onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.5))}
            className="w-8 h-8 rounded-xl bg-white text-[#0F172A] shadow-sm flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer border border-slate-200"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            id="map-zoom-out-btn"
            onClick={() => setZoomLevel((z) => Math.max(1, z - 0.5))}
            className="w-8 h-8 rounded-xl bg-white text-[#0F172A] shadow-sm flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer border border-slate-200"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            id="map-reset-view-btn"
            onClick={() => setZoomLevel(1)}
            className="w-8 h-8 rounded-xl bg-white text-[#0F172A] shadow-sm flex items-center justify-center hover:bg-slate-50 transition-colors cursor-pointer border border-slate-200"
            title="Reset to Singapore Overview"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Map Legend Footer */}
        <div className="absolute bottom-2 right-3 hidden md:flex items-center gap-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] text-slate-500 border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" /> MRT
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-indigo-600 inline-block" /> School
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-600 inline-block" /> Hawker
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" /> Park
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-500/30 border border-blue-600 inline-block" /> Selected
          </div>
        </div>
      </div>
    </div>
  );
};
