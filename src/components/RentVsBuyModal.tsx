import React, { useState } from 'react';
import { X, Calculator, DollarSign, TrendingUp, Home, Key, ShieldCheck, ArrowRight, RefreshCw, Info } from 'lucide-react';
import { RentVsBuyParams, RentVsBuyResult } from '../types';
import { DEFAULT_RENT_VS_BUY_PARAMS, calculateRentVsBuy } from '../utils/financialCalculations';

interface RentVsBuyModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrice?: number;
  initialRent?: number;
}

export const RentVsBuyModal: React.FC<RentVsBuyModalProps> = ({
  isOpen,
  onClose,
  initialPrice,
  initialRent,
}) => {
  if (!isOpen) return null;

  const [params, setParams] = useState<RentVsBuyParams>({
    ...DEFAULT_RENT_VS_BUY_PARAMS,
    purchasePrice: initialPrice || DEFAULT_RENT_VS_BUY_PARAMS.purchasePrice,
    monthlyRent: initialRent || DEFAULT_RENT_VS_BUY_PARAMS.monthlyRent,
  });

  const result: RentVsBuyResult = calculateRentVsBuy(params);

  const handleReset = () => {
    setParams(DEFAULT_RENT_VS_BUY_PARAMS);
  };

  return (
    <div id="rent-vs-buy-modal" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">Singapore Rent vs Buy Decision Model</h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-blue-500/30 text-blue-200 border border-blue-400/30">
                  MAS / SORA Framework
                </span>
              </div>
              <p className="text-xs text-slate-400">Evaluate net wealth trajectory, monthly cash flows, and breakeven horizons</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="px-2.5 py-1 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
              title="Reset to default assumptions"
            >
              <RefreshCw className="w-3 h-3" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm">
          
          {/* Top Summary Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200">
              <span className="text-xs font-semibold text-blue-700 block mb-1 flex items-center gap-1">
                <Home className="w-3.5 h-3.5" />
                Monthly Ownership Outlay
              </span>
              <div className="text-2xl font-extrabold text-[#0F172A] font-mono">
                ${result.totalMonthlyOwnershipCost.toLocaleString()}
                <span className="text-xs font-normal text-slate-500">/mo</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Mortgage: ${result.monthlyMortgagePayment.toLocaleString()} + Maint: ${params.monthlyMaintenance} + Tax: ${Math.round(params.annualPropertyTax/12)}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-semibold text-slate-600 block mb-1 flex items-center gap-1">
                <Key className="w-3.5 h-3.5" />
                Monthly Rental Cost
              </span>
              <div className="text-2xl font-extrabold text-[#0F172A] font-mono">
                ${result.totalMonthlyRentalCost.toLocaleString()}
                <span className="text-xs font-normal text-slate-500">/mo</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Assuming 2% p.a. standard Singapore rent inflation
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200">
              <span className="text-xs font-semibold text-emerald-800 block mb-1 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                Est. Breakeven Horizon
              </span>
              <div className="text-2xl font-extrabold text-emerald-700 font-mono">
                ~{result.breakevenYears} Years
              </div>
              <div className="text-[11px] text-emerald-800/80 mt-1">
                Net ownership benefit at Yr {params.holdingPeriodYears}: <strong className="font-mono text-emerald-900">${result.netOwnershipBenefit.toLocaleString()}</strong>
              </div>
            </div>
          </div>

          {/* Interactive Parameters Input Grid */}
          <div className="bg-[#F8FAFC] p-5 rounded-2xl border border-slate-200 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Financial Assumptions & Levers
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Purchase Price (SGD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-slate-400">$</span>
                  <input
                    type="number"
                    step="50000"
                    value={params.purchasePrice}
                    onChange={(e) => setParams({ ...params, purchasePrice: Number(e.target.value) || 0 })}
                    className="w-full pl-6 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-[#0F172A] focus:outline-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Monthly Rent (SGD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-slate-400">$</span>
                  <input
                    type="number"
                    step="100"
                    value={params.monthlyRent}
                    onChange={(e) => setParams({ ...params, monthlyRent: Number(e.target.value) || 0 })}
                    className="w-full pl-6 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-[#0F172A] focus:outline-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mortgage Rate (% p.a.)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.05"
                    value={params.mortgageRatePercent}
                    onChange={(e) => setParams({ ...params, mortgageRatePercent: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-[#0F172A] focus:outline-blue-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Holding Period (Years)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={params.holdingPeriodYears}
                  onChange={(e) => setParams({ ...params, holdingPeriodYears: Number(e.target.value) || 1 })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-[#0F172A] focus:outline-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Down Payment (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="5"
                    value={params.downPaymentPercent}
                    onChange={(e) => setParams({ ...params, downPaymentPercent: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-[#0F172A] focus:outline-blue-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Property Appreciation (%/yr)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    value={params.expectedAnnualAppreciation}
                    onChange={(e) => setParams({ ...params, expectedAnnualAppreciation: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-[#0F172A] focus:outline-blue-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Alt. Invest Return (%/yr)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    value={params.alternateInvestmentReturn}
                    onChange={(e) => setParams({ ...params, alternateInvestmentReturn: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-[#0F172A] focus:outline-blue-500"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-400">%</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Monthly Maint. (SGD)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-slate-400">$</span>
                  <input
                    type="number"
                    step="50"
                    value={params.monthlyMaintenance}
                    onChange={(e) => setParams({ ...params, monthlyMaintenance: Number(e.target.value) || 0 })}
                    className="w-full pl-6 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold text-[#0F172A] focus:outline-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Cumulative Trajectory Table */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              Multi-Year Wealth & Cumulative Cash Flow Projections
            </h3>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100/90 text-slate-700 font-semibold border-b border-slate-200">
                    <th className="py-2.5 px-3.5">Timeline</th>
                    <th className="py-2.5 px-3.5 font-mono">Cumul. Buy Cost</th>
                    <th className="py-2.5 px-3.5 font-mono">Cumul. Rent Cost</th>
                    <th className="py-2.5 px-3.5 font-mono">Home Equity (Asset)</th>
                    <th className="py-2.5 px-3.5 font-mono">Net Wealth (Buy)</th>
                    <th className="py-2.5 px-3.5 font-mono">Net Wealth (Rent)</th>
                    <th className="py-2.5 px-3.5 text-right">Advantage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {result.yearlyCashFlow.slice(0, 10).map((row) => {
                    const buyWins = row.netWealthBuy >= row.netWealthRent;
                    const diff = Math.abs(row.netWealthBuy - row.netWealthRent);
                    return (
                      <tr
                        key={row.year}
                        className={row.year === params.holdingPeriodYears ? 'bg-blue-50/60 font-bold' : 'hover:bg-slate-50'}
                      >
                        <td className="py-2.5 px-3.5 font-sans font-medium text-slate-800">
                          Year {row.year} {row.year === params.holdingPeriodYears && '⭐ (Target)'}
                        </td>
                        <td className="py-2.5 px-3.5 text-slate-600">${row.ownershipCumulativeCost.toLocaleString()}</td>
                        <td className="py-2.5 px-3.5 text-slate-600">${row.rentalCumulativeCost.toLocaleString()}</td>
                        <td className="py-2.5 px-3.5 text-blue-700">${row.homeEquity.toLocaleString()}</td>
                        <td className="py-2.5 px-3.5 font-bold text-[#0F172A]">${row.netWealthBuy.toLocaleString()}</td>
                        <td className="py-2.5 px-3.5 text-slate-600">${row.netWealthRent.toLocaleString()}</td>
                        <td className="py-2.5 px-3.5 text-right font-sans">
                          <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                            buyWins ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {buyWins ? `+Buy $${(diff/1000).toFixed(0)}k` : `+Rent $${(diff/1000).toFixed(0)}k`}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Regulatory & Advisory Disclaimer */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-slate-700">
              <ShieldCheck className="w-4 h-4 text-slate-600" />
              <span>Singapore Financial Model & Disclaimer</span>
            </div>
            <p className="leading-relaxed">
              Calculations incorporate indicative Buyer Stamp Duty (BSD), estimated SORA mortgage amortization, and owner-occupier property tax schedules. This tool is provided solely for decision support and does not constitute formal financial advice.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-[#F8FAFC] flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Based on <strong className="text-slate-700">SORA 3.15%</strong> base interest rate benchmark.
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
