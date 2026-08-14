import {
  Neighbourhood,
  DevelopmentProperty,
  PrimarySchoolDetail,
  DataProvenance,
  DataState,
} from '../src/types';
import { getHDBTransactions } from './datasets';
import { getURAPrivateMarket } from './ura';
import { calculateTransportMetrics } from './lta';
import { getDemographicsByArea } from './singstat';
import { getLiveEnvironment } from './realTimeSG';
import { getAreaEnrichment } from './googleData';
import { classifyMOESchoolDistance } from './onemap';

/**
 * Normalizes live and benchmark data into a complete Neighbourhood object
 */
export async function normalizeNeighbourhood(
  base: Neighbourhood
): Promise<Neighbourhood> {
  try {
    // 1. Live/Cached Transport metrics
    const transport = calculateTransportMetrics(
      base.latitude || 1.3533,
      base.longitude || 103.9452
    );

    // 2. Market Data (HDB & URA)
    const [hdbData, uraData, demoData, liveEnv, enrichment] = await Promise.all([
      getHDBTransactions(base.name, '4 ROOM'),
      getURAPrivateMarket(base.name),
      getDemographicsByArea(base.name),
      getLiveEnvironment(base.region),
      getAreaEnrichment(base.name),
    ]);

    // 3. Normalize Primary Schools with distance classification & boundary risks
    const normalizedSchools: PrimarySchoolDetail[] = (base.primarySchools || []).map((s) => {
      const boundaryInfo = classifyMOESchoolDistance(s.distanceKm);
      return {
        ...s,
        moeDistanceCategory: boundaryInfo.tier,
        boundaryRisk: boundaryInfo.boundaryRisk,
        boundaryRiskWarning: boundaryInfo.boundaryRiskWarning,
      };
    });

    // 4. Data Provenance summary
    const dataSources: Record<string, DataProvenance> = {
      propertyHDB: hdbData.provenance,
      propertyURA: uraData.provenance,
      transport: transport.provenance,
      demographics: demoData.demographics.provenance,
      liveEnvironment: liveEnv.provenance,
    };

    const isAnyLive = Object.values(dataSources).some((p) => p.isLive);
    const dataState: DataState = isAnyLive ? 'LIVE' : 'CACHED';

    return {
      ...base,
      dataState,
      dataUpdatedAt: new Date().toISOString(),
      dataSources,
      
      // Update with live/normalized market metrics
      medianHDB4RoomPrice: hdbData.medianPrice,
      avgHDBPSF: hdbData.pricePSF,
      medianCondoPrice3BR: uraData.medianTransactionPrice,
      avgCondoPSF: uraData.medianTransactionPSF,
      rentalCondo3BRMonthly: uraData.medianRental,
      
      // Analytical sub-scores
      relativeValueScore: uraData.relativeValue.relativeValueScore,
      planningScore: uraData.planning.planningScore,
      demographicsScore: demoData.score,
      
      demographics: demoData.demographics,
      liveEnvironment: liveEnv,
      planningData: uraData.planning,
      relativeValue: uraData.relativeValue,
      primarySchools: normalizedSchools,
      forumSentiment: enrichment.forumSentiment,
      videoReviews: enrichment.videoReviews,
    };
  } catch (error) {
    console.error(`Error normalizing neighbourhood "${base.name}":`, error);
    return {
      ...base,
      dataState: 'STATIC_FALLBACK',
    };
  }
}

/**
 * Normalizes a list of neighbourhoods
 */
export async function normalizeNeighbourhoodList(
  neighbourhoods: Neighbourhood[]
): Promise<Neighbourhood[]> {
  return Promise.all(neighbourhoods.map((n) => normalizeNeighbourhood(n)));
}
