import {
  Neighbourhood,
  NeighbourhoodScore,
  ScoreBreakdown,
  SearchQuery,
  PrimarySchoolDetail,
} from '../types';
import { SINGAPORE_NEIGHBOURHOODS } from '../data/singaporeData';
import {
  calculateSchoolOpportunityScore,
  enrichPropertyWithP1Details,
  calculateFamilyPropertyScore,
  generateTradeOffAnalysis,
  detectBoundaryRisk,
  getP1RegistrationTimingWarning,
  DEFAULT_OPPORTUNITY_WEIGHTS,
} from './p1AdmissionEngine';

const PRIORITY_WEIGHTS: Record<string, number> = {
  high: 1.5,
  medium: 1.0,
  low: 0.5,
};

export function calculateNeighbourhoodScores(
  arg1: SearchQuery | Neighbourhood[],
  arg2?: SearchQuery | Neighbourhood[]
): NeighbourhoodScore[] {
  let query: SearchQuery;
  let neighbourhoods: Neighbourhood[];

  if (Array.isArray(arg1)) {
    neighbourhoods = arg1;
    query = (arg2 as SearchQuery) || {
      objective: 'general',
      rawPrompt: '',
      intent: 'buy',
      propertyType: 'condo',
      propertySubtype: 'resale',
      budgetMax: 2000000,
      bedrooms: 3,
      familyProfile: { adults: 2, children: 1 },
      workplaces: [{ id: 'mbfc', name: 'Marina Bay', label: 'MBFC', targetMinutes: 40 }],
      priorities: { mrt: 'high', primarySchool: 'high', schoolMaxDistKm: 1, hawkerFood: 'medium', shoppingMall: 'medium', parksGreenery: 'medium', quietness: 'medium', healthcare: 'low' },
    };
  } else {
    query = arg1;
    neighbourhoods = (arg2 as Neighbourhood[]) || SINGAPORE_NEIGHBOURHOODS;
  }

  const isP1Objective = query.objective === 'p1_application';
  const familyP1 = query.familyP1Profile;

  return neighbourhoods.map((n) => {
    // 1. Affordability Score (0 - 100)
    let targetPrice = query.intent === 'buy'
      ? (query.propertyType === 'hdb' ? n.medianHDB4RoomPrice : n.medianCondoPrice3BR)
      : (query.propertyType === 'hdb' ? n.rentalHDB4RoomMonthly : n.rentalCondo3BRMonthly);

    // Adjust for bedrooms
    if (query.bedrooms >= 4) targetPrice *= 1.25;
    else if (query.bedrooms <= 2) targetPrice *= 0.78;

    let affordability = 75;
    if (query.budgetMax > 0) {
      const budgetDiff = query.budgetMax - targetPrice;
      if (budgetDiff >= 0) {
        // Comfortably under budget
        const margin = budgetDiff / query.budgetMax;
        affordability = Math.min(100, Math.round(85 + margin * 20));
      } else {
        // Over budget
        const overPercent = Math.abs(budgetDiff) / query.budgetMax;
        affordability = Math.max(30, Math.round(80 - overPercent * 100));
      }
    }

    // 2. Transport Score (0 - 100)
    const mrtCount = n.mrtStations.length;
    const linesSet = new Set<string>();
    n.mrtStations.forEach((s) => s.lines.forEach((l) => linesSet.add(l)));
    let transport = Math.min(100, 70 + mrtCount * 6 + linesSet.size * 5);
    if (query.priorities.mrt === 'high') {
      transport = Math.min(100, Math.round(transport * 1.05));
    }

    // 3. Commute Score (0 - 100)
    let totalCommuteScore = 80;
    if (query.workplaces && query.workplaces.length > 0) {
      const commuteScores = query.workplaces.map((wp) => {
        const detail = n.commuteTimes[wp.id] || { minutes: 40, transfers: 1, mode: 'MRT direct' };
        const target = wp.targetMinutes || 45;
        if (detail.minutes <= target) {
          const savings = target - detail.minutes;
          return Math.min(100, 85 + Math.round(savings * 0.8));
        } else {
          const excess = detail.minutes - target;
          return Math.max(35, 80 - Math.round(excess * 1.5));
        }
      });
      totalCommuteScore = Math.round(
        commuteScores.reduce((a, b) => a + b, 0) / commuteScores.length
      );
    }

    // 4. Schools Score (0 - 100) & P1 Proximity Analysis
    const allSchools: PrimarySchoolDetail[] = n.primarySchools || [];
    const tier1SchoolsWithin1km = allSchools.filter((s) => s.distanceKm <= 1.0);
    const tier2Schools1to2km = allSchools.filter((s) => s.distanceKm > 1.0 && s.distanceKm <= 2.0);
    const tier3SchoolsBeyond2km = allSchools.filter((s) => s.distanceKm > 2.0);

    const schoolsWithBalloting = allSchools.filter(
      (s) => s.distanceKm <= 2.0 && s.recentBallotingHistory.some((h) => h.ballotingOccurred)
    );
    const schoolsWithoutBalloting = allSchools.filter(
      (s) => s.distanceKm <= 2.0 && !s.recentBallotingHistory.some((h) => h.ballotingOccurred)
    );

    // Calculate AI School Opportunity Score
    let primarySchoolOpportunityScore = 75;
    if (tier1SchoolsWithin1km.length > 0) {
      const avgScore =
        tier1SchoolsWithin1km.reduce((acc, s) => acc + calculateSchoolOpportunityScore(s, familyP1, DEFAULT_OPPORTUNITY_WEIGHTS), 0) /
        tier1SchoolsWithin1km.length;
      const countBonus = Math.min(15, (tier1SchoolsWithin1km.length - 1) * 6);
      primarySchoolOpportunityScore = Math.min(99, Math.round(avgScore + countBonus));
    } else if (tier2Schools1to2km.length > 0) {
      const avgScore =
        tier2Schools1to2km.reduce((acc, s) => acc + calculateSchoolOpportunityScore(s, familyP1, DEFAULT_OPPORTUNITY_WEIGHTS), 0) /
        tier2Schools1to2km.length;
      primarySchoolOpportunityScore = Math.max(45, Math.round(avgScore * 0.85));
    }

    const maxDist = isP1Objective ? 1 : (query.priorities.schoolMaxDistKm || 1);
    const qualifyingSchools = allSchools.filter((s) => s.distanceKm <= maxDist);
    const eliteSchools = allSchools.filter((s) =>
      s.sapStatus ||
      s.gepStatus ||
      s.historicalCompetitiveness === 'Very high competition' ||
      s.historicalCompetitiveness === 'High competition'
    );

    let schools = 60;
    if (isP1Objective) {
      schools = primarySchoolOpportunityScore;
    } else {
      const hasElite = eliteSchools.length > 0;
      schools = Math.min(100, 60 + qualifyingSchools.length * 8 + (hasElite ? 15 : 0));
      if (query.priorities.primarySchool === 'high') {
        schools = Math.min(100, Math.round(schools * 1.08));
      }
    }

    // 5. Family Amenities (Hawkers, Malls, Supermarkets)
    const hawkerScore = Math.min(100, 60 + n.hawkerCentres.length * 12);
    const mallScore = Math.min(100, 60 + n.shoppingMalls.length * 9);
    const familyAmenities = Math.round((hawkerScore + mallScore) / 2);

    // 6. Lifestyle & Greenery
    let lifestyle = Math.min(100, 65 + n.parksAndGreenery.length * 8);
    if (n.noiseLevel === 'Quiet' && query.priorities.quietness === 'high') {
      lifestyle = Math.min(100, lifestyle + 10);
    }

    // 7. Healthcare
    const healthcare = Math.min(100, 65 + n.healthcareFacilities.length * 10);

    // 8. Area Fundamentals (Master Plan upside, Supply Pipeline)
    let areaFundamentals = 78;
    if (n.supplyPipeline === 'High') areaFundamentals += 6;
    if (n.uraMasterPlanHighlights.length >= 3) areaFundamentals += 8;

    const breakdown: ScoreBreakdown = {
      affordability,
      transport,
      commute: totalCommuteScore,
      schools,
      familyAmenities,
      lifestyle,
      healthcare,
      areaFundamentals,
    };

    // Calculate weighted overall score based on objective
    let wAffordability: number;
    let wCommute: number;
    let wTransport: number;
    let wSchools: number;
    let wAmenities: number;
    let wLifestyle: number;
    let wHealthcare: number;
    let wFundamentals: number;

    if (isP1Objective) {
      // P1 Registration Focus: Schools carry the dominant weight (45-50%)
      wSchools = 5.2;
      wAffordability = 2.0;
      wTransport = 1.6;
      wCommute = 1.4;
      wAmenities = 1.0;
      wLifestyle = 0.8;
      wHealthcare = 0.6;
      wFundamentals = 1.0;
    } else {
      // General Buyer / Renter Focus: Balanced holistic weights
      wAffordability = 2.2;
      wCommute = 2.0;
      wTransport = PRIORITY_WEIGHTS[query.priorities.mrt] * 1.5;
      wSchools = (query.familyProfile.children > 0 || query.priorities.primarySchool === 'high')
        ? PRIORITY_WEIGHTS[query.priorities.primarySchool] * 1.8
        : 0.8;
      wAmenities = (PRIORITY_WEIGHTS[query.priorities.hawkerFood] + PRIORITY_WEIGHTS[query.priorities.shoppingMall]) * 0.7;
      wLifestyle = PRIORITY_WEIGHTS[query.priorities.parksGreenery] * 0.9;
      wHealthcare = PRIORITY_WEIGHTS[query.priorities.healthcare] * 0.8;
      wFundamentals = 1.0;
    }

    const totalWeight =
      wAffordability +
      wCommute +
      wTransport +
      wSchools +
      wAmenities +
      wLifestyle +
      wHealthcare +
      wFundamentals;

    const weightedSum =
      breakdown.affordability * wAffordability +
      breakdown.commute * wCommute +
      breakdown.transport * wTransport +
      breakdown.schools * wSchools +
      breakdown.familyAmenities * wAmenities +
      breakdown.lifestyle * wLifestyle +
      breakdown.healthcare * wHealthcare +
      breakdown.areaFundamentals * wFundamentals;

    const overallScore = Math.min(99, Math.max(50, Math.round(weightedSum / totalWeight)));

    let matchGrade: NeighbourhoodScore['matchGrade'] = 'Fair match';
    if (overallScore >= 90) matchGrade = 'Excellent match';
    else if (overallScore >= 83) matchGrade = 'Very good match';
    else if (overallScore >= 75) matchGrade = 'Good match';

    // P1 Analysis Object Construction
    const count1Km = tier1SchoolsWithin1km.length;
    const topCount = eliteSchools.filter((s) => s.distanceKm <= 1.0).length;

    let ballotingRiskLevel: 'Low Risk' | 'Moderate' | 'High Competition' = 'Moderate';
    if (count1Km >= 3 && schoolsWithoutBalloting.length >= 1) {
      ballotingRiskLevel = 'Low Risk';
    } else if (topCount >= 2 && count1Km <= 2) {
      ballotingRiskLevel = 'High Competition';
    }

    // Boundary risk warnings
    const boundaryWarnings: string[] = [];
    allSchools.forEach((s) => {
      const risk = detectBoundaryRisk(s.distanceKm);
      if (risk.risk !== 'safe' && risk.warning) {
        boundaryWarnings.push(`${s.name}: ${risk.warning}`);
      }
    });

    const nearestSchool = allSchools[0] || {
      id: 'default-sch',
      name: 'Local Primary School',
      distanceKm: 0.8,
      moeDistanceCategory: 'within_1km',
      distanceType: 'Estimated Geospatial Distance',
      boundaryRisk: 'safe',
      schoolType: 'Government',
      location: 'Singapore',
      programmes: [],
      historicalCompetitiveness: 'Moderate competition',
      historicalTrend: 'Stable',
      recentBallotingHistory: [],
      aiSchoolOpportunityScore: 75,
      hasAffiliatedSecondary: false,
    };

    const familyOverallScore = calculateFamilyPropertyScore(primarySchoolOpportunityScore, breakdown, familyP1);
    const tradeOffs = generateTradeOffAnalysis(n, allSchools);

    const whyThisWorksForFamily: string[] = [
      `Home-School Priority: ${tier1SchoolsWithin1km.length} primary school${tier1SchoolsWithin1km.length !== 1 ? 's' : ''} located within the 1 km MOE Tier-1 zone.`,
      `Admission Opportunity: AI School Opportunity Score is ${primarySchoolOpportunityScore}/100 based on multi-year balloting safety and vacancy buffer.`,
      `Family-Transit Harmony: Short ~${n.mrtStations[0]?.distanceWalkMin || 5} min walk to ${n.mrtStations[0]?.name || 'MRT'} with extensive bus connector routes for school morning routines.`,
    ];

    let mainP1Risk = 'Moderate balloting probability in Phase 2C for high-demand schools; fallback within 1-2km required.';
    if (ballotingRiskLevel === 'High Competition') {
      mainP1Risk = 'Significant Phase 2C balloting competition (Singapore Citizen <1km tie-breaker triggered in recent years). Backup registration strategy is essential.';
    } else if (ballotingRiskLevel === 'Low Risk') {
      mainP1Risk = 'Low risk: Multi-school cluster provides reliable non-balloting seats in Phase 2C within immediate walking distance.';
    }

    const p1Analysis: NeighbourhoodScore['p1Analysis'] = {
      primarySchoolOpportunityScore,
      nearestPrimarySchool: nearestSchool,
      tier1SchoolsWithin1km,
      tier2Schools1to2km,
      tier3SchoolsBeyond2km,
      schoolsWithBalloting,
      schoolsWithoutBalloting,
      boundaryRiskWarnings: boundaryWarnings,
      ballotingRiskLevel,
      recommendedStrategy: count1Km >= 3
        ? `Target premier school in Phase 2C with multiple ≤1km backup options within ${n.name}.`
        : `Anchor address within 1km radius early to secure Phase 2C distance tie-breaker priority.`,
      phase2CAdvice: topCount > 0
        ? `High demand expected for ${eliteSchools[0]?.name}. Ensure fallback choices within 1-2km.`
        : `Strong local school capacity with minimal balloting friction in recent MOE registration exercises.`,
      familyPropertyScore: {
        overall: familyOverallScore,
        primarySchoolOpportunity: primarySchoolOpportunityScore,
        transport: breakdown.transport,
        value: breakdown.affordability,
        lifestyle: breakdown.familyAmenities,
        commute: breakdown.commute,
      },
      whyThisWorksForFamily,
      mainP1Risk,
      tradeOffAnalysis: {
        schoolProximityScore: count1Km >= 2 ? 95 : count1Km === 1 ? 80 : 50,
        schoolOpportunityScore: primarySchoolOpportunityScore,
        propertyValueScore: breakdown.affordability,
        commuteScore: breakdown.commute,
        narrative: tradeOffs.verdict,
      },
    };

    // Enrich neighbourhood properties with P1 data
    const enrichedProperties = (n.properties || []).map((prop) =>
      enrichPropertyWithP1Details(prop, n.id, familyP1)
    );

    // Key highlights generation
    const keyHighlights: string[] = [];
    if (isP1Objective) {
      keyHighlights.push(`🎓 ${count1Km} Primary School${count1Km !== 1 ? 's' : ''} within 1km MOE radius`);
      if (topCount > 0) {
        keyHighlights.push(`⭐ Top choices: ${eliteSchools.slice(0, 2).map((s) => s.name).join(', ')}`);
      }
      keyHighlights.push(`🛡️ Phase 2C Balloting Safety: ${ballotingRiskLevel} (${count1Km >= 3 ? 'Multi-school backup' : 'Targeted 1km priority'})`);
      keyHighlights.push(`🚇 ${n.mrtStations.length} MRT stations for easy child school commute`);
    } else {
      keyHighlights.push(`${n.mrtStations.length} MRT stations (${n.mrtStations.map((s) => s.name.replace(' MRT', '')).join(', ')})`);
      keyHighlights.push(`${allSchools.filter((s) => s.distanceKm <= maxDist).length} primary schools within ${maxDist}km`);
      keyHighlights.push(`${n.parksAndGreenery.length} parks & recreational green spaces`);
    }

    if (query.intent === 'buy') {
      const priceStr = query.propertyType === 'hdb'
        ? `$${(n.medianHDB4RoomPrice / 1000).toFixed(0)}k`
        : `$${(n.medianCondoPrice3BR / 1000000).toFixed(2)}m`;
      keyHighlights.push(`Median price (${query.propertyType === 'hdb' ? '4-Room HDB' : '3BR+ condo'}): ${priceStr}`);
    } else {
      const rentStr = query.propertyType === 'hdb'
        ? `$${n.rentalHDB4RoomMonthly.toLocaleString()}/mo`
        : `$${n.rentalCondo3BRMonthly.toLocaleString()}/mo`;
      keyHighlights.push(`Estimated rental: ${rentStr}`);
    }

    if (query.workplaces && query.workplaces.length > 0 && !isP1Objective) {
      const wpDetails = query.workplaces
        .map((wp) => `${n.commuteTimes[wp.id]?.minutes || 35} min to ${wp.label}`)
        .join(', ');
      keyHighlights.push(`Estimated commute: ${wpDetails}`);
    }

    const aiReasoning = isP1Objective
      ? `${n.name} is rated ${overallScore}/100 for P1 Application Strategy. It features ${count1Km} primary school${count1Km > 1 ? 's' : ''} strictly within 1km (${tier1SchoolsWithin1km.map((s) => s.name).join(', ')}), providing vital Phase 2C home-school distance priority and ${ballotingRiskLevel.toLowerCase()} balloting safety buffers.`
      : `${n.name} scores ${overallScore}/100 because it offers ${
          breakdown.transport >= 90 ? 'exceptional MRT connectivity' : 'good transit options'
        }, ${
          query.workplaces.length > 0 ? `a swift commute to ${query.workplaces.map((w) => w.label).join(' & ')}` : 'central accessibility'
        }, ${breakdown.schools >= 85 ? `top-tier schooling options within ${maxDist}km` : 'accessible education'}, and property price points aligning with your ${
          query.budgetMax ? `$${(query.budgetMax / (query.intent === 'buy' ? 1000000 : 1000)).toFixed(1)}${query.intent === 'buy' ? 'M' : 'k'}` : 'budget'
        }.`;

    // 1) Value Score
    const avgCondoPsfBenchmark = 1750;
    const districtPsf = n.avgCondoPSF || 1600;
    const psfDiff = ((avgCondoPsfBenchmark - districtPsf) / avgCondoPsfBenchmark) * 100;
    const comparableDiffPercent = Number(psfDiff.toFixed(1));
    const comparableCount = n.recentTransactions.length || 18;
    const valueScore = Math.min(98, Math.max(55, Math.round(affordability * 0.6 + (psfDiff > 0 ? 80 + psfDiff * 1.2 : 75 + psfDiff * 0.8) * 0.4)));

    // 2) Accessibility Score
    const nearestMrtWalkMin = n.mrtStations[0]?.distanceWalkMin || 6;
    const accessibilityScore = Math.min(99, Math.max(50, Math.round(
      (nearestMrtWalkMin <= 5 ? 95 : nearestMrtWalkMin <= 10 ? 88 : 75) * 0.6 +
      (linesSet.size >= 2 ? 95 : 82) * 0.4
    )));

    // 3) Lifestyle Score
    const lifestyleScore = Math.min(98, Math.max(50, Math.round(
      familyAmenities * 0.5 + lifestyle * 0.35 + healthcare * 0.15
    )));

    // 4) Investment Score
    const investmentScore = Math.min(96, Math.max(50, Math.round(
      areaFundamentals * 0.6 + (n.supplyPipeline === 'High' ? 88 : 82) * 0.4
    )));

    // 5) Rental Value Score
    const rentalYieldEst = ((n.rentalCondo3BRMonthly * 12) / n.medianCondoPrice3BR) * 100;
    const rentalValueScore = Math.min(97, Math.max(55, Math.round(
      affordability * 0.65 + (rentalYieldEst >= 3.2 ? 90 : 80) * 0.35
    )));

    // Indicative property specs
    const indicativePrice = query.intent === 'buy'
      ? (query.propertyType === 'hdb' ? n.medianHDB4RoomPrice : n.medianCondoPrice3BR)
      : (query.propertyType === 'hdb' ? n.rentalHDB4RoomMonthly : n.rentalCondo3BRMonthly);
    const indicativePsf = query.propertyType === 'hdb' ? n.avgHDBPSF : n.avgCondoPSF;
    const indicativeSizeSqft = query.bedrooms >= 4 ? 1350 : query.bedrooms === 2 ? 780 : 1050;

    // Structured Reasons: Why it matches you
    const whyItMatches: string[] = [];
    if (affordability >= 80) {
      whyItMatches.push(`Attractive valuation: Indicative $${query.intent === 'buy' ? (indicativePrice / 1000000).toFixed(2) + 'm' : indicativePrice.toLocaleString() + '/mo'} sits safely within your $${query.intent === 'buy' ? (query.budgetMax / 1000000).toFixed(1) + 'm' : query.budgetMax.toLocaleString() + '/mo'} budget ceiling.`);
    } else {
      whyItMatches.push(`High specification development standard matching desired ${query.bedrooms}-bedroom layout.`);
    }

    if (n.mrtStations.length > 0) {
      whyItMatches.push(`Swift transit access: ~${nearestMrtWalkMin} min walk to ${n.mrtStations[0].name} (${n.mrtStations[0].lines.join('/')}).`);
    }

    if (query.workplaces && query.workplaces.length > 0) {
      const bestCommute = query.workplaces.map((w) => `${n.commuteTimes[w.id]?.minutes || 35} min to ${w.label}`).join(', ');
      whyItMatches.push(`Target commute: ${bestCommute}.`);
    }

    if (isP1Objective || query.priorities.primarySchool === 'high') {
      whyItMatches.push(`MOE Catchment: ${tier1SchoolsWithin1km.length} primary schools strictly within 1km for Phase 2C priority registration.`);
    } else {
      whyItMatches.push(`Neighbourhood amenities: ${n.shoppingMalls.length} shopping malls and ${n.hawkerCentres.length} iconic hawker centres within immediate reach.`);
    }

    // Potential drawbacks
    const potentialDrawbacks: string[] = [];
    if (n.noiseLevel === 'Bustling') {
      potentialDrawbacks.push(`Higher ambient activity and pedestrian traffic during peak commuting hours.`);
    } else if (n.mrtStations.length === 1) {
      potentialDrawbacks.push(`Relies on a single MRT line connection; multi-line interchanges require 1 transit stop.`);
    } else {
      potentialDrawbacks.push(`High resident density around central town hub during weekend dining hours.`);
    }

    if (query.intent === 'buy' && n.medianCondoPrice3BR > 2000000) {
      potentialDrawbacks.push(`Higher entry capital outlay compared to non-mature OCR districts.`);
    } else {
      potentialDrawbacks.push(`Older resale clusters in vicinity require checking lease remaining on HDB estates.`);
    }

    if (tier1SchoolsWithin1km.some((s) => s.historicalCompetitiveness === 'Very high competition')) {
      potentialDrawbacks.push(`Intense Phase 2C balloting competition at premier schools (${tier1SchoolsWithin1km[0]?.name}).`);
    }

    return {
      neighbourhoodId: n.id,
      neighbourhood: {
        ...n,
        properties: enrichedProperties,
      },
      rank: 1, // will be indexed after sort
      overallScore,
      matchGrade,
      valueScore,
      accessibilityScore,
      lifestyleScore,
      investmentScore,
      rentalValueScore,
      comparableDiffPercent,
      comparableCount,
      indicativePrice,
      indicativePsf,
      indicativeSizeSqft,
      nearestMrtWalkMin,
      whyItMatches: whyItMatches.slice(0, 4),
      potentialDrawbacks: potentialDrawbacks.slice(0, 3),
      whyItRanksComparison: '', // populated below
      breakdown,
      keyHighlights,
      aiReasoning,
      p1Analysis,
    };
  })
  .sort((a, b) => b.overallScore - a.overallScore)
  .map((item, idx, arr) => {
    const rank = idx + 1;
    const nextItem = arr[idx + 1];
    const prevItem = arr[idx - 1];
    let whyItRanksComparison = '';

    if (rank === 1 && nextItem) {
      whyItRanksComparison = `Ranks #1 as the top recommendation overall, edging out ${nextItem.neighbourhood.name} with stronger score balance across commute efficiency, value-per-sqft, and local amenities.`;
    } else if (rank === 2 && prevItem) {
      whyItRanksComparison = `Ranks #2 closely behind ${prevItem.neighbourhood.name}, offering exceptional transit connectivity but slightly different budget/lifestyle trade-offs.`;
    } else if (rank === 3 && arr[0]) {
      whyItRanksComparison = `Ranks #3 on the shortlist, providing a compelling alternative to ${arr[0].neighbourhood.name} with distinctive neighbourhood character.`;
    } else {
      whyItRanksComparison = `Ranks #${rank} on the shortlist based on weighted criteria fit.`;
    }

    return {
      ...item,
      rank,
      whyItRanksComparison,
    };
  });
}

export const DEFAULT_QUERY: SearchQuery = {
  objective: 'general',
  rawPrompt: 'Family of four looking for a 3-bedroom condo under $1.8m. I work at MBFC and my wife works at Changi. We want to be near MRT, within 1km of a primary school and near parks.',
  intent: 'buy',
  propertyType: 'condo',
  propertySubtype: 'all',
  budgetMax: 1800000,
  budgetMin: 1200000,
  bedrooms: 3,
  familyProfile: {
    adults: 2,
    children: 2,
    description: 'Family of four with 2 schooling kids',
  },
  familyP1Profile: {
    hasP1Child: true,
    expectedP1Year: 2027,
    p1Importance: 'High',
    p1Strategy: 'best_chance_of_admission',
    preferredDistanceTier: 'within_1km',
    minSchoolsWithin1km: 2,
    minSchoolsWithin2km: 4,
    preferredSchoolNames: [],
    customWeights: DEFAULT_OPPORTUNITY_WEIGHTS,
  },
  workplaces: [
    { id: 'mbfc', name: 'MBFC / Raffles Place (CBD)', label: 'MBFC', targetMinutes: 45 },
    { id: 'changi', name: 'Changi Business Park', label: 'Changi', targetMinutes: 45 },
  ],
  priorities: {
    mrt: 'high',
    primarySchool: 'high',
    schoolMaxDistKm: 1,
    hawkerFood: 'high',
    shoppingMall: 'high',
    parksGreenery: 'medium',
    quietness: 'medium',
    healthcare: 'medium',
  },
};
