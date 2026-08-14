import {
  DevelopmentProperty,
  FamilyP1Profile,
  Neighbourhood,
  P1BoundaryRiskAlert,
  PrimarySchoolDetail,
  SchoolPropertyTradeOff,
  ScoreBreakdown,
} from '../types';
import { SINGAPORE_PRIMARY_SCHOOLS } from '../data/schoolsData';

export interface OpportunityScoreWeights {
  distanceWeight: number; // default 0.40
  competitivenessWeight: number; // default 0.25
  vacancyWeight: number; // default 0.15
  programmesWeight: number; // default 0.10
  preferencesWeight: number; // default 0.10
}

export const DEFAULT_OPPORTUNITY_WEIGHTS: OpportunityScoreWeights = {
  distanceWeight: 0.40,
  competitivenessWeight: 0.25,
  vacancyWeight: 0.15,
  programmesWeight: 0.10,
  preferencesWeight: 0.10,
};

/**
 * Calculates the AI Primary School Opportunity Score for a single primary school
 * Formula (0 - 100):
 * - Distance factor (40%): <1km = 100, 1-2km = 70, >2km = 30
 * - Competitiveness factor (25%): Low competition = 95, Moderate = 80, High = 60, Very High = 40
 * - Vacancy condition factor (15%): Low application rate / surplus = 95, 1.0-1.2 = 80, >1.3 = 50
 * - Programmes & Affiliations (10%): SAP / GEP / Affiliated Sec = up to 100
 * - User Preferences match (10%): Match preferred criteria = 100, else 70
 */
export function calculateSchoolOpportunityScore(
  school: PrimarySchoolDetail,
  familyProfile?: FamilyP1Profile,
  weights: OpportunityScoreWeights = DEFAULT_OPPORTUNITY_WEIGHTS
): number {
  // 1. Distance Sub-score
  let distanceScore = 30;
  if (school.moeDistanceCategory === 'within_1km' || school.distanceKm <= 1.0) {
    distanceScore = 100;
  } else if (school.moeDistanceCategory === '1_to_2km' || school.distanceKm <= 2.0) {
    distanceScore = 70;
  }

  // 2. Competitiveness Sub-score (Higher score = better admission certainty)
  let competitivenessScore = 75;
  switch (school.historicalCompetitiveness) {
    case 'Low competition':
      competitivenessScore = 95;
      break;
    case 'Moderate competition':
      competitivenessScore = 80;
      break;
    case 'High competition':
      competitivenessScore = 60;
      break;
    case 'Very high competition':
      competitivenessScore = 45;
      break;
  }

  // 3. Vacancy & Application Rate Sub-score
  const latestHistory = school.recentBallotingHistory[0];
  let vacancyScore = 75;
  if (latestHistory) {
    if (!latestHistory.ballotingOccurred && latestHistory.applicationRate < 0.9) {
      vacancyScore = 95;
    } else if (latestHistory.applicationRate <= 1.05) {
      vacancyScore = 85;
    } else if (latestHistory.applicationRate <= 1.3) {
      vacancyScore = 65;
    } else {
      vacancyScore = 45;
    }
  }

  // 4. Programmes & Characteristics Sub-score
  let programmesScore = 60;
  if (school.sapStatus) programmesScore += 15;
  if (school.gepStatus) programmesScore += 15;
  if (school.hasAffiliatedSecondary) programmesScore += 15;
  if (school.programmes.length >= 2) programmesScore += 10;
  programmesScore = Math.min(100, programmesScore);

  // 5. User Preferences Match Sub-score
  let preferencesScore = 70;
  if (familyProfile) {
    if (familyProfile.preferredSchoolNames?.includes(school.name)) {
      preferencesScore = 100;
    } else if (familyProfile.p1Strategy === 'best_chance_of_admission' && school.historicalCompetitiveness === 'Low competition') {
      preferencesScore = 95;
    } else if (familyProfile.p1Strategy === 'top_tier_schools' && (school.sapStatus || school.gepStatus || school.historicalCompetitiveness === 'Very high competition')) {
      preferencesScore = 95;
    } else if (familyProfile.p1Strategy === 'max_schools_within_1km' && school.distanceKm <= 1.0) {
      preferencesScore = 90;
    }
  }

  const weightedTotal =
    distanceScore * weights.distanceWeight +
    competitivenessScore * weights.competitivenessWeight +
    vacancyScore * weights.vacancyWeight +
    programmesScore * weights.programmesWeight +
    preferencesScore * weights.preferencesWeight;

  return Math.min(100, Math.max(20, Math.round(weightedTotal)));
}

/**
 * Detects whether a school distance is near the 1km or 2km MOE boundary threshold
 */
export function detectBoundaryRisk(distanceKm: number): {
  risk: 'safe' | 'near_1km_boundary' | 'near_2km_boundary';
  warning?: string;
} {
  if (distanceKm >= 0.90 && distanceKm <= 1.05) {
    return {
      risk: 'near_1km_boundary',
      warning: `Estimated at ${(distanceKm * 1000).toFixed(0)}m (within ~100m of the 1 km boundary). Official MOE home-school distance is calculated from the building centroid / perimeter on OneMap. Always verify on official MOE OneMap cadastral tool.`,
    };
  }
  if (distanceKm >= 1.90 && distanceKm <= 2.05) {
    return {
      risk: 'near_2km_boundary',
      warning: `Estimated at ${(distanceKm * 1000).toFixed(0)}m (within ~100m of the 2 km boundary). Verify on official MOE OneMap portal prior to registration.`,
    };
  }
  return { risk: 'safe' };
}

/**
 * Calculates property-level P1 indicators
 */
export function enrichPropertyWithP1Details(
  property: DevelopmentProperty,
  neighbourhoodId: string,
  familyProfile?: FamilyP1Profile
): DevelopmentProperty {
  const allSchools = SINGAPORE_PRIMARY_SCHOOLS[neighbourhoodId] || [];
  if (allSchools.length === 0) return property;

  // Filter schools within 1km and 2km for this property
  const schoolsWithin1km = allSchools.filter((s) => s.distanceKm <= 1.0);
  const schoolsWithin2km = allSchools.filter((s) => s.distanceKm <= 2.0);

  const nearest = [...allSchools].sort((a, b) => a.distanceKm - b.distanceKm)[0];
  const nearestDist = nearest ? nearest.distanceKm : 1.5;
  const nearestCat = nearestDist <= 1.0 ? 'within_1km' : nearestDist <= 2.0 ? '1_to_2km' : 'beyond_2km';

  // Calculate composite opportunity score for the property
  let propertyOppScore = 75;
  if (schoolsWithin1km.length > 0) {
    const avgScore1km =
      schoolsWithin1km.reduce((acc, s) => acc + calculateSchoolOpportunityScore(s, familyProfile), 0) /
      schoolsWithin1km.length;
    // Multi-school safety buffer bonus
    const multiSchoolBonus = Math.min(12, (schoolsWithin1km.length - 1) * 6);
    propertyOppScore = Math.min(99, Math.round(avgScore1km + multiSchoolBonus));
  } else if (schoolsWithin2km.length > 0) {
    const avgScore2km =
      schoolsWithin2km.reduce((acc, s) => acc + calculateSchoolOpportunityScore(s, familyProfile), 0) /
      schoolsWithin2km.length;
    propertyOppScore = Math.max(45, Math.round(avgScore2km * 0.85));
  }

  // Boundary risk analysis
  const boundaryCheck = detectBoundaryRisk(nearestDist);
  const has1kmRisk = schoolsWithin1km.some((s) => s.boundaryRisk === 'near_1km_boundary') || boundaryCheck.risk === 'near_1km_boundary';

  const ballotingSchools = allSchools.filter(
    (s) => s.distanceKm <= 2.0 && s.recentBallotingHistory.some((h) => h.ballotingOccurred)
  ).map((s) => s.name);

  const nonBallotingSchools = allSchools.filter(
    (s) => s.distanceKm <= 2.0 && !s.recentBallotingHistory.some((h) => h.ballotingOccurred)
  ).map((s) => s.name);

  let p1Risk: 'Low Risk' | 'Moderate' | 'High Competition' = 'Moderate';
  if (schoolsWithin1km.length >= 2 && nonBallotingSchools.length > 0) {
    p1Risk = 'Low Risk';
  } else if (schoolsWithin1km.length === 0 || (schoolsWithin1km.length === 1 && ballotingSchools.length > 0)) {
    p1Risk = 'High Competition';
  }

  let boundaryRiskLabel: 'None' | 'Within ~100m of 1km boundary' | 'Within ~100m of 2km boundary' = 'None';
  if (has1kmRisk) {
    boundaryRiskLabel = 'Within ~100m of 1km boundary';
  } else if (boundaryCheck.risk === 'near_2km_boundary') {
    boundaryRiskLabel = 'Within ~100m of 2km boundary';
  }

  return {
    ...property,
    primarySchoolsWithin1km: schoolsWithin1km.map((s) => s.name),
    primarySchoolsWithin2km: schoolsWithin2km.map((s) => s.name),
    nearestPrimarySchool: nearest ? nearest.name : property.schoolsWithin1Km?.[0] || 'Local Primary School',
    nearestPrimarySchoolDistance: nearestDist,
    nearestPrimarySchoolMOEDistanceCategory: nearestCat,
    primarySchoolDistanceConfidence: has1kmRisk
      ? 'Moderate (Near boundary - verify OneMap)'
      : 'High (Safely within boundary)',
    primarySchoolCompetitiveness: nearest?.historicalCompetitiveness || 'Moderate competition',
    primarySchoolOpportunityScore: propertyOppScore,
    schoolsWithHistoricalBalloting: ballotingSchools,
    schoolsWithoutHistoricalBalloting: nonBallotingSchools,
    p1AdmissionRisk: p1Risk,
    p1BoundaryRisk: boundaryRiskLabel,
  };
}

/**
 * Calculates Family Property Score (Weighted synthesis between school priority and general property parameters)
 */
export function calculateFamilyPropertyScore(
  propertyOppScore: number,
  breakdown: ScoreBreakdown,
  familyProfile?: FamilyP1Profile
): number {
  const importance = familyProfile?.p1Importance || 'High';

  let wP1 = 0.35;
  let wCommute = 0.20;
  let wBudget = 0.15;
  let wTransit = 0.15;
  let wAmenities = 0.10;
  let wInvestment = 0.05;

  if (importance === 'Top Priority (#1 factor)' || importance === 'top_priority') {
    wP1 = 0.45;
    wCommute = 0.15;
    wBudget = 0.15;
    wTransit = 0.12;
    wAmenities = 0.08;
    wInvestment = 0.05;
  } else if (importance === 'Moderate' || importance === 'moderate') {
    wP1 = 0.25;
    wCommute = 0.22;
    wBudget = 0.18;
    wTransit = 0.18;
    wAmenities = 0.12;
    wInvestment = 0.05;
  } else if (importance === 'Low' || importance === 'low') {
    wP1 = 0.10;
    wCommute = 0.25;
    wBudget = 0.22;
    wTransit = 0.22;
    wAmenities = 0.15;
    wInvestment = 0.06;
  }

  const score =
    propertyOppScore * wP1 +
    breakdown.commute * wCommute +
    breakdown.affordability * wBudget +
    breakdown.transport * wTransit +
    breakdown.familyAmenities * wAmenities +
    breakdown.areaFundamentals * wInvestment;

  return Math.min(99, Math.max(40, Math.round(score)));
}

/**
 * Generates structured Trade-Off Analysis between School Opportunity and Property Realities
 */
export function generateTradeOffAnalysis(
  neighbourhood: Neighbourhood,
  schools: PrimarySchoolDetail[]
): SchoolPropertyTradeOff {
  const schools1km = schools.filter((s) => s.distanceKm <= 1.0);
  const competitiveCount = schools1km.filter(
    (s) => s.historicalCompetitiveness === 'High competition' || s.historicalCompetitiveness === 'Very high competition'
  ).length;
  const safeCount = schools1km.filter((s) => s.historicalCompetitiveness === 'Low competition').length;

  let schoolPros = `Contains ${schools1km.length} primary school${schools1km.length !== 1 ? 's' : ''} strictly within 1km MOE priority radius.`;
  let schoolCons = 'Phase 2C applicant-to-seat ratios have historically triggered balloting for popular schools in this area.';
  
  if (schools1km.length >= 3 && safeCount >= 1) {
    schoolPros = `Excellent multi-school backup with ${schools1km.length} schools within 1km, including reliable zero-balloting fallback options like ${schools1km.find((s) => s.historicalCompetitiveness === 'Low competition')?.name || 'neighbourhood schools'}.`;
    schoolCons = 'High-demand SAP schools still require balloting for Singapore Citizens residing within 1km.';
  } else if (competitiveCount >= 2 && schools1km.length <= 2) {
    schoolPros = `Prestigious educational enclave featuring top-echelon schools (${schools1km.map((s) => s.name).join(', ')}).`;
    schoolCons = 'Severe Phase 2C balloting risk (<60% admission success in recent years); limited local fallback if balloting fails.';
  }

  const propertyPros = `Median condo psf of $${neighbourhood.avgCondoPSF.toLocaleString()} with strong rental yields (~${((neighbourhood.rentalCondo3BRMonthly * 12) / neighbourhood.medianCondoPrice3BR * 100).toFixed(1)}%) and swift MRT transit.`;
  const propertyCons = neighbourhood.noiseLevel === 'Bustling'
    ? 'Higher ambient urban activity during rush hours and shopping weekends.'
    : 'Lower historical turnover and limited resale inventory in prime school zones.';

  const verdict = schools1km.length >= 3
    ? `Optimal balanced choice: Secure 1km distance priority for top schools while maintaining guaranteed fallback options within walking distance.`
    : competitiveCount >= 1
    ? `High-risk, high-reward choice: Maximizes prestige and proximity to renowned institutions, but requires a pre-planned Phase 2C Supplementary backup strategy.`
    : `Family-friendly sanctuary: Very high probability of smooth P1 admission with generous living space and tranquil community environment.`;

  return {
    schoolPros,
    schoolCons,
    propertyPros,
    propertyCons,
    verdict,
  };
}

/**
 * Returns registration timing guidance and cautions if P1 year is ≥ 3 years away
 */
export function getP1RegistrationTimingWarning(expectedP1Year?: number): string | null {
  if (!expectedP1Year) return null;
  const currentYear = new Date().getFullYear();
  const yearDiff = expectedP1Year - currentYear;

  if (yearDiff >= 3) {
    return `Your child's expected Primary 1 registration is in ${expectedP1Year} (~${yearDiff} years away). Note that MOE school vacancies, cohort sizes, registration phase quota rules, and boundary demarcations may be updated by MOE before your registration year. Home-school distance planning should incorporate flexible buffers.`;
  }
  return null;
}
