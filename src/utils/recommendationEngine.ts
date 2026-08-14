import { Neighbourhood, NeighbourhoodScore, ScoreBreakdown, SearchQuery } from '../types';
import { SINGAPORE_NEIGHBOURHOODS } from '../data/singaporeData';

const PRIORITY_WEIGHTS: Record<string, number> = {
  high: 1.5,
  medium: 1.0,
  low: 0.5,
};

export function calculateNeighbourhoodScores(
  query: SearchQuery,
  neighbourhoods: Neighbourhood[] = SINGAPORE_NEIGHBOURHOODS
): NeighbourhoodScore[] {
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
        const detail = n.commuteTimes[wp.id] || { minutes: 40, transfers: 1 };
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

    // 4. Schools Score (0 - 100)
    const maxDist = query.priorities.schoolMaxDistKm || 1;
    const qualifyingSchools = n.primarySchools.filter((s) => s.distanceKm <= maxDist);
    const hasElite = n.primarySchools.some((s) => s.ballotingCategory?.includes('Top') || s.ballotingCategory?.includes('SAP'));
    let schools = Math.min(100, 60 + qualifyingSchools.length * 8 + (hasElite ? 15 : 0));
    if (query.priorities.primarySchool === 'high') {
      schools = Math.min(100, Math.round(schools * 1.08));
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

    // Calculate weighted overall score
    const wAffordability = 2.2;
    const wCommute = 2.0;
    const wTransport = PRIORITY_WEIGHTS[query.priorities.mrt] * 1.5;
    const wSchools = (query.familyProfile.children > 0 || query.priorities.primarySchool === 'high')
      ? PRIORITY_WEIGHTS[query.priorities.primarySchool] * 1.8
      : 0.8;
    const wAmenities = (PRIORITY_WEIGHTS[query.priorities.hawkerFood] + PRIORITY_WEIGHTS[query.priorities.shoppingMall]) * 0.7;
    const wLifestyle = PRIORITY_WEIGHTS[query.priorities.parksGreenery] * 0.9;
    const wHealthcare = PRIORITY_WEIGHTS[query.priorities.healthcare] * 0.8;
    const wFundamentals = 1.0;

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

    // Key highlights generation
    const keyHighlights: string[] = [];
    keyHighlights.push(`${n.mrtStations.length} MRT stations (${n.mrtStations.map((s) => s.name.replace(' MRT', '')).join(', ')})`);
    keyHighlights.push(`${n.primarySchools.filter((s) => s.distanceKm <= maxDist).length} primary schools within ${maxDist}km`);
    keyHighlights.push(`${n.parksAndGreenery.length} parks & recreational green spaces`);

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

    if (query.workplaces && query.workplaces.length > 0) {
      const wpDetails = query.workplaces
        .map((wp) => `${n.commuteTimes[wp.id]?.minutes || 35} min to ${wp.label}`)
        .join(', ');
      keyHighlights.push(`Estimated commute: ${wpDetails}`);
    }

    keyHighlights.push(`${n.noiseLevel} residential environment with ${n.hawkerCentres.length} major hawker centers`);

    const aiReasoning = `${n.name} scores ${overallScore}/100 because it offers ${
      breakdown.transport >= 90 ? 'exceptional MRT connectivity' : 'good transit options'
    }, ${
      query.workplaces.length > 0 ? `a swift commute to ${query.workplaces.map((w) => w.label).join(' & ')}` : 'central accessibility'
    }, ${breakdown.schools >= 85 ? `top-tier schooling options within ${maxDist}km` : 'accessible education'}, and property price points aligning with your ${
      query.budgetMax ? `$${(query.budgetMax / (query.intent === 'buy' ? 1000000 : 1000)).toFixed(1)}${query.intent === 'buy' ? 'M' : 'k'}` : 'budget'
    }.`;

    return {
      neighbourhoodId: n.id,
      neighbourhood: n,
      overallScore,
      matchGrade,
      breakdown,
      keyHighlights,
      aiReasoning,
    };
  }).sort((a, b) => b.overallScore - a.overallScore);
}

export const DEFAULT_QUERY: SearchQuery = {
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
