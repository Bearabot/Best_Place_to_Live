import React, { useState } from 'react';
import { X, Search, Sparkles, Sliders, DollarSign, Bed, Users, MapPin, Check, GraduationCap, Compass } from 'lucide-react';
import { SearchQuery, WorkplaceTarget, UserObjective } from '../types';
import { SINGAPORE_WORKPLACES } from '../data/singaporeData';

interface SearchFiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery: SearchQuery;
  onApplyFilters: (updatedQuery: SearchQuery) => void;
}

export const SearchFiltersModal: React.FC<SearchFiltersModalProps> = ({
  isOpen,
  onClose,
  initialQuery,
  onApplyFilters,
}) => {
  const [formData, setFormData] = useState<SearchQuery>(initialQuery);

  if (!isOpen) return null;

  const handleWorkplaceToggle = (wp: WorkplaceTarget) => {
    const exists = formData.workplaces.some((w) => w.id === wp.id);
    if (exists) {
      setFormData({
        ...formData,
        workplaces: formData.workplaces.filter((w) => w.id !== wp.id),
      });
    } else {
      setFormData({
        ...formData,
        workplaces: [...formData.workplaces, { ...wp, targetMinutes: 45 }],
      });
    }
  };

  const handlePriorityChange = (key: keyof SearchQuery['priorities'], val: any) => {
    setFormData({
      ...formData,
      priorities: {
        ...formData.priorities,
        [key]: val,
      },
    });
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyFilters(formData);
    onClose();
  };

  return (
    <div id="search-filters-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Search Preferences & Metrics</h2>
              <p className="text-xs text-slate-400">Calibrate recommendation algorithm weights</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleApply} className="p-6 overflow-y-auto space-y-6 text-sm">
          {/* User Objective Switch */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Primary Objective
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, objective: 'p1_application', priorities: { ...formData.priorities, primarySchool: 'high', schoolMaxDistKm: 1 } })}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  formData.objective === 'p1_application'
                    ? 'bg-blue-50/70 border-blue-600 ring-2 ring-blue-500/20 text-[#0F172A]'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className={`p-2 rounded-xl shrink-0 ${formData.objective === 'p1_application' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-xs text-[#0F172A] mb-0.5">1) Acing P1 Application</div>
                  <div className="text-[11px] text-slate-500 leading-tight">Priority on 1km home-school MOE Phase 2C priority & safe balloting.</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, objective: 'general' })}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  formData.objective === 'general'
                    ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-slate-800/20'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className={`p-2 rounded-xl shrink-0 ${formData.objective === 'general' ? 'bg-white text-slate-900' : 'bg-slate-100 text-slate-600'}`}>
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <div className={`font-bold text-xs mb-0.5 ${formData.objective === 'general' ? 'text-white' : 'text-[#0F172A]'}`}>2) General Buyer / Renter</div>
                  <div className={`text-[11px] leading-tight ${formData.objective === 'general' ? 'text-slate-300' : 'text-slate-500'}`}>Balanced commute, budget affordability, transit and amenities.</div>
                </div>
              </button>
            </div>
          </div>

          {/* Intent & Property Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Intent</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, intent: 'buy', budgetMax: 1800000 })}
                  className={`py-2 px-3 rounded-xl font-semibold text-xs border transition-all cursor-pointer ${
                    formData.intent === 'buy'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Buy Property
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, intent: 'rent', budgetMax: 4500 })}
                  className={`py-2 px-3 rounded-xl font-semibold text-xs border transition-all cursor-pointer ${
                    formData.intent === 'rent'
                      ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Rent Property
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Property Type</label>
              <div className="grid grid-cols-3 gap-2">
                {['condo', 'hdb', 'landed'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setFormData({ ...formData, propertyType: t as any })}
                    className={`py-2 px-2 rounded-xl font-semibold text-xs uppercase border transition-all cursor-pointer ${
                      formData.propertyType === t
                        ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Budget & Bedrooms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Max Budget ({formData.intent === 'buy' ? 'SGD Purchase' : 'SGD / Month'})
                </label>
                <span className="text-xs font-mono font-bold text-blue-600">
                  {formData.intent === 'buy'
                    ? `$${(formData.budgetMax / 1000000).toFixed(2)}M`
                    : `$${formData.budgetMax.toLocaleString()}/mo`}
                </span>
              </div>
              <input
                type="range"
                min={formData.intent === 'buy' ? 400000 : 1500}
                max={formData.intent === 'buy' ? 4000000 : 12000}
                step={formData.intent === 'buy' ? 50000 : 250}
                value={formData.budgetMax}
                onChange={(e) => setFormData({ ...formData, budgetMax: Number(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Minimum Bedrooms
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((bed) => (
                  <button
                    key={bed}
                    type="button"
                    onClick={() => setFormData({ ...formData, bedrooms: bed })}
                    className={`flex-1 py-2 rounded-xl font-semibold text-xs border transition-all cursor-pointer ${
                      formData.bedrooms === bed
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {bed}{bed === 5 ? '+' : ''}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Family Composition */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Household Composition
            </label>
            <div className="grid grid-cols-2 gap-4 p-4 bg-[#F8FAFC] rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-700 font-medium">Adults</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({
                      ...formData,
                      familyProfile: { ...formData.familyProfile, adults: Math.max(1, formData.familyProfile.adults - 1) },
                    })}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-[#0F172A] font-bold flex items-center justify-center cursor-pointer hover:bg-slate-50"
                  >
                    -
                  </button>
                  <span className="w-5 text-center font-mono font-bold text-[#0F172A]">{formData.familyProfile.adults}</span>
                  <button
                    type="button"
                    onClick={() => setFormData({
                      ...formData,
                      familyProfile: { ...formData.familyProfile, adults: formData.familyProfile.adults + 1 },
                    })}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-[#0F172A] font-bold flex items-center justify-center cursor-pointer hover:bg-slate-50"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-700 font-medium">Schooling Children</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({
                      ...formData,
                      familyProfile: { ...formData.familyProfile, children: Math.max(0, formData.familyProfile.children - 1) },
                    })}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-[#0F172A] font-bold flex items-center justify-center cursor-pointer hover:bg-slate-50"
                  >
                    -
                  </button>
                  <span className="w-5 text-center font-mono font-bold text-[#0F172A]">{formData.familyProfile.children}</span>
                  <button
                    type="button"
                    onClick={() => setFormData({
                      ...formData,
                      familyProfile: { ...formData.familyProfile, children: formData.familyProfile.children + 1 },
                    })}
                    className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-[#0F172A] font-bold flex items-center justify-center cursor-pointer hover:bg-slate-50"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Workplaces / Commute Targets */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Target Workplaces (Daily Commute)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SINGAPORE_WORKPLACES.map((wp) => {
                const isSelected = formData.workplaces.some((w) => w.id === wp.id);
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => handleWorkplaceToggle(wp)}
                    className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/70 border-blue-600 text-[#0F172A] shadow-2xs font-semibold'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <MapPin className={`w-3.5 h-3.5 ${isSelected ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="text-xs">{wp.name}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-blue-600" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priorities & Weights */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Priority Weights
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { id: 'mrt', label: 'MRT Proximity' },
                { id: 'primarySchool', label: 'Primary Schools' },
                { id: 'hawkerFood', label: 'Hawker Food' },
                { id: 'shoppingMall', label: 'Shopping Malls' },
                { id: 'parksGreenery', label: 'Parks & Greenery' },
                { id: 'quietness', label: 'Quiet Environment' },
              ].map((p) => {
                const curVal = (formData.priorities as any)[p.id] || 'medium';
                return (
                  <div key={p.id} className="p-3 bg-[#F8FAFC] rounded-2xl border border-slate-200">
                    <span className="text-xs font-semibold text-[#0F172A] block mb-2">{p.label}</span>
                    <div className="flex gap-1">
                      {['low', 'medium', 'high'].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => handlePriorityChange(p.id as any, lvl)}
                          className={`flex-1 py-1 rounded-lg text-[10px] font-semibold capitalize transition-all cursor-pointer ${
                            curVal === lvl
                              ? 'bg-blue-600 text-white shadow-2xs'
                              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-medium rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Apply & Re-Score</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
