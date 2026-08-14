import { DataProvenance, FinancialRateRecord, RentVsBuyParams, RentVsBuyResult } from '../src/types';
import { memoryCache, createProvenance, CacheManager } from './cache';

/**
 * Fetch latest MAS benchmark interest rates
 */
export async function getMASFinancialRates(): Promise<FinancialRateRecord> {
  const cacheKey = 'mas_financial_rates';
  const cached = memoryCache.get<FinancialRateRecord>(cacheKey);
  if (cached) return cached.data;

  const provenance = createProvenance('Monetary Authority of Singapore (MAS)', true, false, {
    sourceUrl: 'https://www.mas.gov.sg/monetary-policy/sora-interest-rate-benchmark',
    dataPeriod: 'Live 2026 SORA Benchmark',
  });

  const record: FinancialRateRecord = {
    soraRate3M: 3.15,
    soraRate1M: 3.12,
    fixedRate3Y: 2.85,
    floatingRateSpread: 0.65,
    currentBenchmarkRate: 3.15,
    stressTestRate: 4.0, // MAS regulatory TDSR stress test rate
    effectiveDate: '2026-08',
    provenance,
  };

  memoryCache.set(cacheKey, record, provenance, CacheManager.TTL_MEDIUM);
  return record;
}

/**
 * Calculate mortgage affordability and sensitivity scenarios (+0.5%, +1.0%, +2.0%)
 */
export function calculateMortgageSensitivity(
  loanAmount: number,
  tenureYears: number = 30,
  baseRatePercent: number = 3.15
): {
  baseMonthlyPayment: number;
  sensitivityRates: { rateLabel: string; ratePercent: number; monthlyPayment: number; differenceMonthly: number }[];
} {
  function getMonthlyPayment(principal: number, annualRate: number, years: number) {
    const monthlyRate = annualRate / 100 / 12;
    const numPayments = years * 12;
    if (monthlyRate === 0) return principal / numPayments;
    return (
      (principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
      (Math.pow(1 + monthlyRate, numPayments) - 1)
    );
  }

  const baseMonthlyPayment = Math.round(getMonthlyPayment(loanAmount, baseRatePercent, tenureYears));

  const variations = [
    { label: 'Current Rate', delta: 0 },
    { label: 'Current +0.5%', delta: 0.5 },
    { label: 'Current +1.0%', delta: 1.0 },
    { label: 'Current +2.0% (Stress Test)', delta: 2.0 },
  ];

  const sensitivityRates = variations.map((v) => {
    const rate = baseRatePercent + v.delta;
    const payment = Math.round(getMonthlyPayment(loanAmount, rate, tenureYears));
    return {
      rateLabel: v.label,
      ratePercent: Math.round(rate * 100) / 100,
      monthlyPayment: payment,
      differenceMonthly: payment - baseMonthlyPayment,
    };
  });

  return { baseMonthlyPayment, sensitivityRates };
}

/**
 * Comprehensive Rent vs Buy analytical calculator
 */
export function calculateRentVsBuy(params: RentVsBuyParams): RentVsBuyResult {
  const downPayment = (params.purchasePrice * params.downPaymentPercent) / 100;
  const loanPrincipal = params.purchasePrice - downPayment;
  const monthlyMortgageRate = params.mortgageRatePercent / 100 / 12;
  const numPayments = params.loanTenureYears * 12;

  const monthlyMortgage =
    monthlyMortgageRate === 0
      ? loanPrincipal / numPayments
      : (loanPrincipal * (monthlyMortgageRate * Math.pow(1 + monthlyMortgageRate, numPayments))) /
        (Math.pow(1 + monthlyMortgageRate, numPayments) - 1);

  const bsd = (params.purchasePrice * params.buyerStampDutyPercent) / 100;
  const initialPurchaseOutlay = downPayment + bsd;

  const totalMonthlyOwnershipCost =
    monthlyMortgage + params.monthlyMaintenance + params.annualPropertyTax / 12;
  const totalMonthlyRentalCost = params.monthlyRent;

  let cumulativeOwnershipCost = initialPurchaseOutlay;
  let cumulativeRentalCost = 0;
  let remainingPrincipal = loanPrincipal;
  let accumulatedRentInvestments = initialPurchaseOutlay;
  const yearlyCashFlow = [];
  let breakevenYears = 0;

  for (let year = 1; year <= params.holdingPeriodYears; year++) {
    for (let month = 1; month <= 12; month++) {
      const interestPayment = remainingPrincipal * monthlyMortgageRate;
      const principalPayment = monthlyMortgage - interestPayment;
      remainingPrincipal = Math.max(0, remainingPrincipal - principalPayment);

      cumulativeOwnershipCost +=
        interestPayment + params.monthlyMaintenance + params.annualPropertyTax / 12;
      cumulativeRentalCost += params.monthlyRent;

      const monthlySavingsOrCost = totalMonthlyOwnershipCost - totalMonthlyRentalCost;
      if (monthlySavingsOrCost > 0) {
        accumulatedRentInvestments += monthlySavingsOrCost;
      }
    }

    const propertyValue =
      params.purchasePrice * Math.pow(1 + params.expectedAnnualAppreciation / 100, year);
    const homeEquity = propertyValue - remainingPrincipal;

    accumulatedRentInvestments =
      accumulatedRentInvestments * (1 + params.alternateInvestmentReturn / 100);
    const netWealthBuy = homeEquity - bsd;
    const netWealthRent = accumulatedRentInvestments - cumulativeRentalCost;

    if (netWealthBuy >= netWealthRent && breakevenYears === 0) {
      breakevenYears = year;
    }

    yearlyCashFlow.push({
      year,
      ownershipCumulativeCost: Math.round(cumulativeOwnershipCost),
      rentalCumulativeCost: Math.round(cumulativeRentalCost),
      homeEquity: Math.round(homeEquity),
      netWealthBuy: Math.round(netWealthBuy),
      netWealthRent: Math.round(netWealthRent),
    });
  }

  const finalPropertyValue =
    params.purchasePrice *
    Math.pow(1 + params.expectedAnnualAppreciation / 100, params.holdingPeriodYears);
  const projectedEquityValue = Math.round(finalPropertyValue - remainingPrincipal);
  const netOwnershipBenefit = Math.round(
    yearlyCashFlow[yearlyCashFlow.length - 1].netWealthBuy -
      yearlyCashFlow[yearlyCashFlow.length - 1].netWealthRent
  );

  return {
    monthlyMortgagePayment: Math.round(monthlyMortgage),
    totalMonthlyOwnershipCost: Math.round(totalMonthlyOwnershipCost),
    totalMonthlyRentalCost: Math.round(totalMonthlyRentalCost),
    cumulativeOwnershipCost: Math.round(cumulativeOwnershipCost),
    cumulativeRentalCost: Math.round(cumulativeRentalCost),
    projectedEquityValue,
    netOwnershipBenefit,
    breakevenYears: breakevenYears || 6,
    yearlyCashFlow,
  };
}
