export type IntentType = 'buy' | 'rent';
export type PropertyType = 'condo' | 'hdb' | 'landed' | 'all';
export type PropertySubtype = 'resale' | 'new_launch' | 'all';
export type PriorityLevel = 'high' | 'medium' | 'low';
export type UserObjective = 'p1_application' | 'general';

export type MOEDistanceTier = 'within_1km' | '1_to_2km' | 'beyond_2km';
export type DistanceFilter = 'within_1km' | '1_to_2km' | 'within_2km' | 'any';
export type CompetitivenessLevel = 'Low competition' | 'Moderate competition' | 'High competition' | 'Very high competition';
export type BoundaryRiskLevel = 'safe' | 'near_1km_boundary' | 'near_2km_boundary';
export type P1StrategyMode = 'best_chance_admission' | 'top_schools' | 'max_1km_density' | 'balanced';

export interface P1HistoricalRecord {
  year: number; // e.g. 2023, 2024, 2025
  vacancies: number;
  applicants: number;
  applicationRate: number; // e.g. 1.75x
  ballotingOccurred: boolean;
  ballotingPhase: string; // e.g. 'Phase 2C (SC < 1km)', 'Phase 2B (SC < 1km)', 'None'
  ballotingDistanceCategory: '< 1km (Singapore Citizens)' | '1-2km (Singapore Citizens)' | '> 2km' | 'None';
  outcomeSummary: string;
}

export interface PrimarySchoolDetail {
  id: string;
  name: string;
  distanceKm: number; // estimated distance
  moeDistanceCategory: MOEDistanceTier;
  distanceType: string; // e.g. 'Estimated Geospatial Distance'
  boundaryRisk: BoundaryRiskLevel;
  boundaryRiskWarning?: string;
  schoolType: string; // e.g. 'Government (Co-Ed)', 'Government-Aided (SAP)', 'Government (Girls)'
  location: string; // e.g. 'Tampines St 82'
  programmes: string[]; // e.g. ['Applied Learning Programme (STEM)', 'GEP', 'LLP']
  historicalCompetitiveness: CompetitivenessLevel;
  historicalTrend: 'Increasing' | 'Stable' | 'Decreasing';
  recentBallotingHistory: P1HistoricalRecord[];
  aiSchoolOpportunityScore: number; // 0 - 100
  hasAffiliatedSecondary: boolean;
  affiliatedSecondaryName?: string;
  moeSchoolFinderUrl?: string;
  sapStatus?: boolean;
  gepStatus?: boolean;
}

export interface SchoolOpportunityWeights {
  distanceWeight: number;
  competitivenessWeight: number;
  vacancyConditionsWeight?: number;
  vacancyWeight?: number;
  programmesWeight: number;
  userPreferencesWeight?: number;
  preferencesWeight?: number;
}

export type P1ImportanceLevel = 'Top Priority (#1 factor)' | 'High' | 'Moderate' | 'Low' | 'high' | 'moderate' | 'low' | 'top_priority';

export interface P1BoundaryRiskAlert {
  risk: BoundaryRiskLevel;
  warning?: string;
}

export interface SchoolPropertyTradeOff {
  schoolPros: string;
  schoolCons: string;
  propertyPros: string;
  propertyCons: string;
  verdict: string;
}

export interface FamilyP1Profile {
  hasP1Child: boolean;
  p1RegistrationYear?: number | 2026 | 2027 | 2028 | 2029 | 2030 | 'Later';
  expectedP1Year?: number;
  p1Importance: P1ImportanceLevel;
  schoolAdmissionPriority?: P1StrategyMode;
  p1Strategy?: 'best_chance_of_admission' | 'top_tier_schools' | 'max_schools_within_1km' | 'balanced';
  preferredDistanceTier?: MOEDistanceTier;
  preferredMOEDistanceCategory?: DistanceFilter;
  minSchoolsWithin1km?: number;
  minSchoolsWithin2km?: number;
  minimumSchoolsWithin1km?: number;
  minimumSchoolsWithin2km?: number;
  preferredPrimarySchools?: string[];
  preferredSchoolNames?: string[];
  weights?: SchoolOpportunityWeights;
  customWeights?: SchoolOpportunityWeights;
}

export type DataState = 'LIVE' | 'CACHED' | 'STATIC_FALLBACK';

export interface DataProvenance {
  source: string; // e.g. 'OneMap', 'LTA DataMall', 'URA Space', 'data.gov.sg (HDB)', 'SingStat', 'MAS', 'Real-time SG', 'Google Gemini'
  sourceUrl?: string;
  retrievedAt: string; // ISO string
  dataPeriod?: string; // e.g. '2026 Q2', 'Live Real-Time', 'Aug 2026'
  isLive: boolean;
  isEstimated: boolean;
  confidence: 'high' | 'moderate' | 'indicative';
}

export interface HardConstraints {
  budgetMax?: number;
  budgetMin?: number;
  bedroomsMin?: number;
  commuteMaxMinutes?: number;
  schoolDistanceMaxKm?: number;
  propertyType?: PropertyType;
  mrtMaxWalkMinutes?: number;
  minimumFloorArea?: number;
}

export interface SoftPreferences {
  mrt?: PriorityLevel;
  primarySchool?: PriorityLevel;
  schoolDistancePriority?: PriorityLevel;
  minimumSchoolsWithin1km?: number;
  minimumSchoolsWithin2km?: number;
  preferredPrimarySchools?: string[];
  p1Importance?: P1ImportanceLevel;
  p1RegistrationYear?: number;
  hawkerFood?: PriorityLevel;
  shoppingMall?: PriorityLevel;
  parksGreenery?: PriorityLevel;
  quietness?: PriorityLevel;
  healthcare?: PriorityLevel;
  investmentPriority?: PriorityLevel;
  rentalYieldPriority?: PriorityLevel;
  futureDevelopmentPriority?: PriorityLevel;
  tenurePreference?: 'freehold' | 'leasehold_99' | 'any';
  newLaunchPreference?: boolean;
}

export interface WorkplaceTarget {
  id: string;
  name: string;
  label: string;
  targetMinutes: number;
  latitude?: number;
  longitude?: number;
  address?: string;
}

export interface SearchQuery {
  objective: UserObjective;
  rawPrompt: string;
  intent: IntentType;
  propertyType: PropertyType;
  propertySubtype: PropertySubtype;
  budgetMax: number;
  budgetMin?: number;
  bedrooms: number;
  familyProfile: {
    adults: number;
    children: number;
    description?: string;
  };
  familyP1Profile?: FamilyP1Profile;
  workplaces: WorkplaceTarget[];
  priorities: {
    mrt: PriorityLevel;
    primarySchool: PriorityLevel;
    schoolMaxDistKm: 1 | 2;
    hawkerFood: PriorityLevel;
    shoppingMall: PriorityLevel;
    parksGreenery: PriorityLevel;
    quietness: PriorityLevel;
    healthcare: PriorityLevel;
  };
  hardConstraints?: HardConstraints;
  softPreferences?: SoftPreferences;
}

export interface POI {
  id: string;
  name: string;
  type: 'mrt' | 'school' | 'hawker' | 'mall' | 'park' | 'hospital' | 'property';
  x: number; // SVG map coordinate 0-1000
  y: number; // SVG map coordinate 0-700
  latitude?: number;
  longitude?: number;
  postalCode?: string;
  details?: string;
  badge?: string;
  lines?: string[];
  ranking?: string;
  provenance?: DataProvenance;
}

export interface DevelopmentProperty {
  id: string;
  name: string;
  type: 'condo' | 'hdb' | 'landed';
  tenure: string;
  topYear: number;
  medianPrice: number;
  psf: number;
  rentalMedianMonthly: number;
  unitsAvailable: number;
  distanceToMrtMeters: number;
  nearestMrt: string;
  schoolsWithin1Km: string[];
  imageUrl: string;
  videoWalkthroughUrl?: string;
  videoTitle?: string;
  forumSummary?: string;
  price?: number;
  bedrooms?: number;
  sqft?: number;
  address?: string;
  postalCode?: string;
  latitude?: number;
  longitude?: number;
  description?: string;
  distanceToMrtWalkMin?: number;
  distanceToSchoolKm?: number;
  
  // Enriched Live Market & Property Dimensions
  dataSources?: Record<string, DataProvenance>;
  dataUpdatedAt?: string;
  medianTransactionPrice?: number;
  medianTransactionPSF?: number;
  transactionCount?: number;
  transactionTrend?: 'Rising' | 'Stable' | 'Softening';
  medianRental?: number;
  rentalPSF?: number;
  rentalTrend?: 'Rising' | 'Stable' | 'Softening';
  relativeValueScore?: number; // 0 - 100
  planningScore?: number; // 0 - 100
  futureDevelopmentScore?: number; // 0 - 100
  supplyPipelineScore?: number; // 0 - 100
  
  // Enriched P1 Property Dimensions
  primarySchoolsWithin1km?: string[];
  primarySchoolsWithin2km?: string[];
  primarySchoolsBeyond2km?: string[];
  nearestPrimarySchool?: string;
  nearestPrimarySchoolDistance?: number;
  nearestPrimarySchoolMOEDistanceCategory?: MOEDistanceTier;
  officialMOEDistanceCategory?: MOEDistanceTier | 'Estimated';
  primarySchoolDistanceConfidence?: 'High (Safely within boundary)' | 'Moderate (Near boundary - verify OneMap)';
  primarySchoolCompetitiveness?: CompetitivenessLevel;
  primarySchoolOpportunityScore?: number;
  schoolOpportunityScore?: number;
  schoolCompetitivenessScore?: number;
  schoolsWithHistoricalBalloting?: string[];
  schoolsWithoutHistoricalBalloting?: string[];
  p1AdmissionRisk?: 'Low Risk' | 'Moderate' | 'High Competition';
  p1BoundaryRisk?: 'None' | 'Within ~100m of 1km boundary' | 'Within ~100m of 2km boundary';

  // Live Transport & Commute
  nearestMRT?: string;
  nearestMRTDistance?: number;
  nearestMRTWalkMinutes?: number;
  nearbyMRTCount?: number;
  nearbyBusStops?: { code: string; name: string; distanceMeters: number; nextBusTime?: string }[];
  transportConnectivityScore?: number;
  commuteDetails?: { [workplaceId: string]: CommuteDetail };
}

export type Property = DevelopmentProperty;

export interface TransactionRecord {
  date: string;
  propertyName: string;
  unitType: string;
  sizeSqft: number;
  price: number;
  psf: number;
  floorLevel: string;
}

export interface CommuteDetail {
  minutes: number;
  mode: 'MRT direct' | 'MRT with 1 transfer' | 'MRT with 2 transfers' | 'Direct Bus' | 'Drive / Express';
  transfers: number;
  lineRoute?: string;
}

export interface ForumSentiment {
  sentiment: 'Positive' | 'Mixed' | 'Very Positive';
  score: number; // 0 - 100
  summary: string;
  quotes: string[];
  topics: { topic: string; positive: boolean; note: string }[];
}

export interface VideoReview {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  url: string;
  duration: string;
}

export interface DemographicRecord {
  planningArea: string;
  totalPopulation: number;
  medianAge: number;
  populationDensityPerSqKm: number;
  householdCount: number;
  medianMonthlyHouseholdIncome: number;
  residentShareSingaporeCitizen: number; // percentage
  hdbResidentShare: number; // percentage
  condoResidentShare: number; // percentage
  landedResidentShare: number; // percentage
  provenance: DataProvenance;
}

export interface FinancialRateRecord {
  soraRate3M: number;
  soraRate1M: number;
  fixedRate3Y: number;
  floatingRateSpread: number;
  currentBenchmarkRate: number;
  stressTestRate: number;
  effectiveDate: string;
  provenance: DataProvenance;
}

export interface LiveEnvironmentRecord {
  psi24Hr: number;
  psiStatus: 'Good' | 'Moderate' | 'Unhealthy';
  pm25: number;
  weatherForecast2Hr: string; // e.g. 'Partly Cloudy'
  temperatureCelsius: number;
  rainfallMm: number;
  nearbyCarparks: { name: string; lotsAvailable: number; totalLots: number; category: string }[];
  lastUpdated: string;
  provenance: DataProvenance;
}

export interface PlanningRecord {
  planningArea: string;
  masterPlanZoning: string[];
  upcomingMrtLines: string[];
  btoSupplyPipelineCount: number;
  commercialGrowthHubs: string[];
  growthCatalysts: string[];
  planningScore: number;
  provenance: DataProvenance;
}

export interface RelativeValueComparison {
  projectOrArea: string;
  propertyType: string;
  candidatePrice: number;
  candidatePSF: number;
  districtMedianPrice: number;
  districtMedianPSF: number;
  priceDifferencePercent: number; // e.g. -4.9%
  transactionVolumeLast12M: number;
  sampleSize: number;
  relativeValueScore: number; // 0 - 100
  label: 'Underpriced / Strong Value' | 'Fair Market Value' | 'Premium / High Tier';
  provenance: DataProvenance;
}

export interface Neighbourhood {
  id: string;
  name: string;
  region: 'East' | 'Central' | 'West' | 'North' | 'North-East';
  tag: string;
  summary: string;
  boundsSvg: string; // SVG path or polygon points
  centerSvg: { x: number; y: number };
  latitude?: number;
  longitude?: number;
  postalCode?: string;
  
  // Live & Normalised Market Benchmarks
  medianCondoPrice3BR: number;
  avgCondoPSF: number;
  rentalCondo3BRMonthly: number;
  medianHDB4RoomPrice: number;
  avgHDBPSF: number;
  rentalHDB4RoomMonthly: number;
  supplyPipeline: 'Low' | 'Moderate' | 'High';
  
  // Analytical Scores & Data Provenance
  relativeValueScore?: number;
  planningScore?: number;
  futureDevelopmentScore?: number;
  demographicsScore?: number;
  liveEnvironmentScore?: number;
  dataSources?: Record<string, DataProvenance>;
  dataUpdatedAt?: string;
  dataState?: DataState;
  
  demographics?: DemographicRecord;
  liveEnvironment?: LiveEnvironmentRecord;
  planningData?: PlanningRecord;
  relativeValue?: RelativeValueComparison;

  mrtStations: { name: string; lines: string[]; distanceWalkMin?: number; latitude?: number; longitude?: number }[];
  primarySchools: PrimarySchoolDetail[];
  hawkerCentres: { name: string; famousStalls: string[]; latitude?: number; longitude?: number }[];
  shoppingMalls: string[];
  parksAndGreenery: string[];
  healthcareFacilities: string[];
  commuteTimes: { [workplaceId: string]: CommuteDetail };
  noiseLevel: 'Quiet' | 'Moderate' | 'Bustling';
  uraMasterPlanHighlights: string[];
  forumSentiment: ForumSentiment;
  videoReviews: VideoReview[];
  recentTransactions: TransactionRecord[];
  properties: DevelopmentProperty[];
  poiList: POI[];
}

export interface ScoreBreakdown {
  affordability: number;
  transport: number;
  commute: number;
  schools: number;
  familyAmenities: number;
  lifestyle: number;
  healthcare: number;
  areaFundamentals: number;
}

export interface NeighbourhoodScore {
  neighbourhoodId: string;
  neighbourhood: Neighbourhood;
  rank: number;
  overallScore: number;
  matchGrade: 'Excellent match' | 'Very good match' | 'Good match' | 'Fair match';
  
  // Specific requested scores
  valueScore: number;
  accessibilityScore: number;
  lifestyleScore: number;
  investmentScore: number; // For buy
  rentalValueScore: number; // For rent
  
  // Market evidence & comparables
  comparableDiffPercent: number; // e.g. -6.5% vs district median
  comparableCount: number; // number of transactions analyzed
  indicativePrice: number;
  indicativePsf: number;
  indicativeSizeSqft: number;
  nearestMrtWalkMin: number;
  
  // Structured decision support reasoning
  whyItMatches: string[]; // 3-5 concise reasons
  potentialDrawbacks: string[]; // 2-3 important trade-offs
  whyItRanksComparison: string; // Explicit comparison vs competing choices

  breakdown: ScoreBreakdown;
  keyHighlights: string[];
  aiReasoning: string;
  p1Analysis?: {
    primarySchoolOpportunityScore: number; // 0 - 100 dedicated AI School Opportunity Score
    nearestPrimarySchool: PrimarySchoolDetail;
    tier1SchoolsWithin1km: PrimarySchoolDetail[];
    tier2Schools1to2km: PrimarySchoolDetail[];
    tier3SchoolsBeyond2km: PrimarySchoolDetail[];
    schoolsWithBalloting: PrimarySchoolDetail[];
    schoolsWithoutBalloting: PrimarySchoolDetail[];
    boundaryRiskWarnings: string[];
    ballotingRiskLevel: 'Low Risk' | 'Moderate' | 'High Competition';
    recommendedStrategy: string;
    phase2CAdvice: string;
    familyPropertyScore: {
      overall: number;
      primarySchoolOpportunity: number;
      transport: number;
      value: number;
      lifestyle: number;
      commute: number;
    };
    whyThisWorksForFamily: string[];
    mainP1Risk: string;
    tradeOffAnalysis: {
      schoolProximityScore: number;
      schoolOpportunityScore: number;
      propertyValueScore: number;
      commuteScore: number;
      narrative: string;
    };
  };
}

export interface RentVsBuyParams {
  purchasePrice: number;
  monthlyRent: number;
  downPaymentPercent: number;
  loanTenureYears: number;
  mortgageRatePercent: number;
  holdingPeriodYears: number;
  monthlyMaintenance: number;
  annualPropertyTax: number;
  buyerStampDutyPercent: number;
  expectedAnnualAppreciation: number;
  alternateInvestmentReturn: number;
}

export interface RentVsBuyResult {
  monthlyMortgagePayment: number;
  totalMonthlyOwnershipCost: number;
  totalMonthlyRentalCost: number;
  cumulativeOwnershipCost: number;
  cumulativeRentalCost: number;
  projectedEquityValue: number;
  netOwnershipBenefit: number;
  breakevenYears: number;
  yearlyCashFlow: {
    year: number;
    ownershipCumulativeCost: number;
    rentalCumulativeCost: number;
    homeEquity: number;
    netWealthBuy: number;
    netWealthRent: number;
  }[];
}

export interface CompareResult {
  areas: Neighbourhood[];
  comparisonSummary: string;
  bestForSchools: string;
  bestForCommute: string;
  bestForValue: string;
  verdict: string;
}
