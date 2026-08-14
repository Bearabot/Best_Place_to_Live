export type IntentType = 'buy' | 'rent';
export type PropertyType = 'condo' | 'hdb' | 'landed' | 'all';
export type PropertySubtype = 'resale' | 'new_launch' | 'all';
export type PriorityLevel = 'high' | 'medium' | 'low';

export interface WorkplaceTarget {
  id: string;
  name: string;
  label: string;
  targetMinutes: number;
}

export interface SearchQuery {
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
}

export interface POI {
  id: string;
  name: string;
  type: 'mrt' | 'school' | 'hawker' | 'mall' | 'park' | 'hospital' | 'property';
  x: number; // SVG map coordinate 0-1000
  y: number; // SVG map coordinate 0-700
  details?: string;
  badge?: string;
  lines?: string[];
  ranking?: string;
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
  description?: string;
  distanceToMrtWalkMin?: number;
  distanceToSchoolKm?: number;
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

export interface Neighbourhood {
  id: string;
  name: string;
  region: 'East' | 'Central' | 'West' | 'North' | 'North-East';
  tag: string;
  summary: string;
  boundsSvg: string; // SVG path or polygon points
  centerSvg: { x: number; y: number };
  medianCondoPrice3BR: number;
  avgCondoPSF: number;
  rentalCondo3BRMonthly: number;
  medianHDB4RoomPrice: number;
  avgHDBPSF: number;
  rentalHDB4RoomMonthly: number;
  supplyPipeline: 'Low' | 'Moderate' | 'High';
  mrtStations: { name: string; lines: string[]; distanceWalkMin?: number }[];
  primarySchools: { name: string; distanceKm: number; ballotingCategory?: string }[];
  hawkerCentres: { name: string; famousStalls: string[] }[];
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
  overallScore: number;
  matchGrade: 'Excellent match' | 'Very good match' | 'Good match' | 'Fair match';
  breakdown: ScoreBreakdown;
  keyHighlights: string[];
  aiReasoning: string;
}

export interface CompareResult {
  areas: Neighbourhood[];
  comparisonSummary: string;
  bestForSchools: string;
  bestForCommute: string;
  bestForValue: string;
  verdict: string;
}
