import { RentVsBuyParams, RentVsBuyResult } from '../types';

export const DEFAULT_RENT_VS_BUY_PARAMS: RentVsBuyParams = {
  purchasePrice: 1850000,
  monthlyRent: 4200,
  downPaymentPercent: 25,
  loanTenureYears: 25,
  mortgageRatePercent: 3.15, // MAS/SORA benchmark estimate
  holdingPeriodYears: 7,
  monthlyMaintenance: 350,
  annualPropertyTax: 1600,
  buyerStampDutyPercent: 4.2, // Indicative BSD tier for ~$1.85m in Singapore
  expectedAnnualAppreciation: 3.0,
  alternateInvestmentReturn: 4.5, // Return if down payment + savings invested elsewhere
};

/**
 * Calculates detailed Rent vs Buy comparison for Singapore property.
 */
export function calculateRentVsBuy(params: RentVsBuyParams): RentVsBuyResult {
  const {
    purchasePrice,
    monthlyRent,
    downPaymentPercent,
    loanTenureYears,
    mortgageRatePercent,
    holdingPeriodYears,
    monthlyMaintenance,
    annualPropertyTax,
    buyerStampDutyPercent,
    expectedAnnualAppreciation,
    alternateInvestmentReturn,
  } = params;

  const loanAmount = purchasePrice * (1 - downPaymentPercent / 100);
  const monthlyRate = mortgageRatePercent / 100 / 12;
  const totalMonths = loanTenureYears * 12;

  // Monthly mortgage calculation: M = P [ i(1 + i)^n ] / [ (1 + i)^n – 1]
  const monthlyMortgage = monthlyRate > 0
    ? (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalMonths))) / (Math.pow(1 + monthlyRate, totalMonths) - 1)
    : loanAmount / totalMonths;

  const monthlyPropertyTax = annualPropertyTax / 12;
  const totalMonthlyOwnership = monthlyMortgage + monthlyMaintenance + monthlyPropertyTax;
  const totalMonthlyRental = monthlyRent;

  const initialUpfrontBuy = purchasePrice * (downPaymentPercent / 100) + purchasePrice * (buyerStampDutyPercent / 100);

  const yearlyCashFlow: RentVsBuyResult['yearlyCashFlow'] = [];

  let cumulativeOwnershipCost = initialUpfrontBuy;
  let cumulativeRentalCost = 0;
  let remainingLoan = loanAmount;
  let alternateInvestmentBalance = initialUpfrontBuy; // If renting, initial downpayment is invested

  for (let year = 1; year <= Math.max(holdingPeriodYears, 10); year++) {
    // 12 months in this year
    let interestPaidThisYear = 0;
    let principalPaidThisYear = 0;

    for (let m = 0; m < 12; m++) {
      const monthlyInterest = remainingLoan * monthlyRate;
      const monthlyPrincipal = monthlyMortgage - monthlyInterest;
      interestPaidThisYear += monthlyInterest;
      principalPaidThisYear += monthlyPrincipal;
      remainingLoan = Math.max(0, remainingLoan - monthlyPrincipal);
    }

    const yearlyOwnershipExpenses = (monthlyMaintenance + monthlyPropertyTax) * 12 + monthlyMortgage * 12;
    cumulativeOwnershipCost += yearlyOwnershipExpenses;

    const yearlyRentalCost = monthlyRent * 12 * Math.pow(1.02, year - 1); // 2% inflation in rent
    cumulativeRentalCost += yearlyRentalCost;

    // Home equity value
    const propertyCurrentValue = purchasePrice * Math.pow(1 + expectedAnnualAppreciation / 100, year);
    const homeEquity = Math.max(0, propertyCurrentValue - remainingLoan);

    // Alternate investment if renting (grows by alternateInvestmentReturn, plus difference in monthly savings if rent < ownership)
    const monthlyDifference = totalMonthlyOwnership - (monthlyRent * Math.pow(1.02, year - 1));
    alternateInvestmentBalance = alternateInvestmentBalance * (1 + alternateInvestmentReturn / 100) + (monthlyDifference * 12);

    const netWealthBuy = homeEquity;
    const netWealthRent = Math.max(0, alternateInvestmentBalance);

    yearlyCashFlow.push({
      year,
      ownershipCumulativeCost: Math.round(cumulativeOwnershipCost),
      rentalCumulativeCost: Math.round(cumulativeRentalCost),
      homeEquity: Math.round(homeEquity),
      netWealthBuy: Math.round(netWealthBuy),
      netWealthRent: Math.round(netWealthRent),
    });
  }

  // Evaluate at target holding period
  const targetYearData = yearlyCashFlow[holdingPeriodYears - 1] || yearlyCashFlow[yearlyCashFlow.length - 1];
  const finalEquity = targetYearData.homeEquity;
  const netOwnershipBenefit = targetYearData.netWealthBuy - targetYearData.netWealthRent;

  // Find breakeven year where buying net wealth exceeds renting net wealth
  let breakevenYears = 0;
  for (const cf of yearlyCashFlow) {
    if (cf.netWealthBuy >= cf.netWealthRent) {
      breakevenYears = cf.year;
      break;
    }
  }

  return {
    monthlyMortgagePayment: Math.round(monthlyMortgage),
    totalMonthlyOwnershipCost: Math.round(totalMonthlyOwnership),
    totalMonthlyRentalCost: Math.round(totalMonthlyRental),
    cumulativeOwnershipCost: Math.round(targetYearData.ownershipCumulativeCost),
    cumulativeRentalCost: Math.round(targetYearData.rentalCumulativeCost),
    projectedEquityValue: Math.round(finalEquity),
    netOwnershipBenefit: Math.round(netOwnershipBenefit),
    breakevenYears: breakevenYears || holdingPeriodYears + 2,
    yearlyCashFlow,
  };
}
