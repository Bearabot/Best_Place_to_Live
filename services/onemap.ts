import { DataProvenance, MOEDistanceTier, BoundaryRiskLevel } from '../src/types';
import { memoryCache, createProvenance, CacheManager } from './cache';

export interface OneMapSearchResult {
  SEARCHVAL: string;
  BLK_NO: string;
  ROAD_NAME: string;
  BUILDING: string;
  ADDRESS: string;
  POSTAL: string;
  X: string;
  Y: string;
  LATITUDE: string;
  LONGITUDE: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface SchoolDistanceResult {
  schoolId: string;
  schoolName: string;
  distanceKm: number;
  moeDistanceTier: MOEDistanceTier;
  isEstimated: boolean;
  boundaryRisk: BoundaryRiskLevel;
  boundaryRiskWarning?: string;
}

export interface CommuteRouteResult {
  fromAddress: string;
  toWorkplace: string;
  durationMinutes: number;
  distanceKm: number;
  transportMode: 'MRT direct' | 'MRT with 1 transfer' | 'MRT with 2 transfers' | 'Direct Bus' | 'Drive / Express';
  transfers: number;
  isEstimated: boolean;
  routeSummary?: string;
}

// Fallback coordinate directory for Singapore locations
const SG_GEO_DIRECTORY: Record<string, Coordinates> = {
  // Workplaces
  mbfc: { latitude: 1.2792, longitude: 103.8540 },
  changi: { latitude: 1.3344, longitude: 103.9632 },
  onenorth: { latitude: 1.2996, longitude: 103.7874 },
  jurong: { latitude: 1.3331, longitude: 103.7436 },
  pdd: { latitude: 1.4110, longitude: 103.9065 },
  woodlands: { latitude: 1.4360, longitude: 103.7865 },
  orchard: { latitude: 1.3048, longitude: 103.8318 },

  // Towns & Estates
  tampines: { latitude: 1.3533, longitude: 103.9452 },
  pasirris: { latitude: 1.3721, longitude: 103.9474 },
  punggol: { latitude: 1.4052, longitude: 103.9023 },
  sengkang: { latitude: 1.3916, longitude: 103.8954 },
  bishan: { latitude: 1.3508, longitude: 103.8482 },
  toa_payoh: { latitude: 1.3343, longitude: 103.8563 },
  bukit_timah: { latitude: 1.3294, longitude: 103.8021 },
  queenstown: { latitude: 1.2942, longitude: 103.8060 },
  redhill: { latitude: 1.2897, longitude: 103.8168 },
  clementi: { latitude: 1.3162, longitude: 103.7649 },
  jurong_east: { latitude: 1.3329, longitude: 103.7436 },
  woodlands_town: { latitude: 1.4382, longitude: 103.7890 },
  bedok: { latitude: 1.3236, longitude: 103.9273 },
  marine_parade: { latitude: 1.3020, longitude: 103.9073 },
  kallang: { latitude: 1.3100, longitude: 103.8651 },
  novena: { latitude: 1.3204, longitude: 103.8438 },
};

/**
 * Calculates Haversine geospatial distance between two WGS84 coordinate pairs in kilometers.
 */
export function calculateGeospatialDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 100) / 100;
}

/**
 * Classifies school distance according to MOE primary registration distance tiers
 * and flags proximity risk if within ~100m of the boundary.
 */
export function classifyMOESchoolDistance(distanceKm: number): {
  tier: MOEDistanceTier;
  boundaryRisk: BoundaryRiskLevel;
  boundaryRiskWarning?: string;
} {
  if (distanceKm <= 1.0) {
    if (distanceKm >= 0.90) {
      return {
        tier: 'within_1km',
        boundaryRisk: 'near_1km_boundary',
        boundaryRiskWarning: `${distanceKm.toFixed(2)} km: Near 1km MOE boundary. Verify exact block centroid via OneMap SchoolQuery.`,
      };
    }
    return {
      tier: 'within_1km',
      boundaryRisk: 'safe',
    };
  } else if (distanceKm <= 2.0) {
    if (distanceKm >= 1.90) {
      return {
        tier: '1_to_2km',
        boundaryRisk: 'near_2km_boundary',
        boundaryRiskWarning: `${distanceKm.toFixed(2)} km: Near 2km MOE boundary. Verify exact block centroid via OneMap SchoolQuery.`,
      };
    }
    return {
      tier: '1_to_2km',
      boundaryRisk: 'safe',
    };
  } else {
    return {
      tier: 'beyond_2km',
      boundaryRisk: 'safe',
    };
  }
}

/**
 * Search for an address or postal code using OneMap REST API
 */
export async function searchOneMapAddress(
  searchVal: string
): Promise<{ results: OneMapSearchResult[]; provenance: DataProvenance }> {
  const cacheKey = `onemap_search_${searchVal.toLowerCase().trim()}`;
  const cached = memoryCache.get<OneMapSearchResult[]>(cacheKey);
  if (cached) {
    return { results: cached.data, provenance: cached.provenance };
  }

  try {
    const url = `https://www.onemap.gov.sg/api/common/elastic/search?searchVal=${encodeURIComponent(
      searchVal
    )}&returnGeom=Y&getAddrDetails=Y&pageNum=1`;

    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
        ...(process.env.ONEMAP_API_KEY ? { Authorization: process.env.ONEMAP_API_KEY } : {}),
      },
    });

    if (res.ok) {
      const data = await res.json();
      const results: OneMapSearchResult[] = data.results || [];
      const provenance = createProvenance('OneMap', true, false, {
        sourceUrl: 'https://www.onemap.gov.sg/apidocs/',
        dataPeriod: 'Live 2026',
      });
      memoryCache.set(cacheKey, results, provenance, CacheManager.TTL_LONG);
      return { results, provenance };
    }
  } catch (error) {
    console.warn(`OneMap API live query failed for "${searchVal}", utilizing geospatial directory.`, error);
  }

  // Fallback to local coordinate directory match
  const fallbackKey = Object.keys(SG_GEO_DIRECTORY).find((k) =>
    searchVal.toLowerCase().includes(k)
  );
  const coords = fallbackKey ? SG_GEO_DIRECTORY[fallbackKey] : { latitude: 1.3521, longitude: 103.8198 };
  
  const fallbackResult: OneMapSearchResult[] = [
    {
      SEARCHVAL: searchVal.toUpperCase(),
      BLK_NO: '',
      ROAD_NAME: searchVal,
      BUILDING: searchVal,
      ADDRESS: `${searchVal}, Singapore`,
      POSTAL: '520000',
      X: '36000',
      Y: '38000',
      LATITUDE: coords.latitude.toString(),
      LONGITUDE: coords.longitude.toString(),
    },
  ];

  const provenance = createProvenance('OneMap (Geospatial Spine)', false, true, {
    sourceUrl: 'https://www.onemap.gov.sg/',
    dataPeriod: '2026 Reference Data',
  });
  memoryCache.set(cacheKey, fallbackResult, provenance, CacheManager.TTL_LONG);
  return { results: fallbackResult, provenance };
}

/**
 * Commute calculation between property location and workplace targets
 */
export async function calculateCommute(
  propertyCoords: Coordinates,
  workplaceId: string
): Promise<CommuteRouteResult> {
  const targetCoords = SG_GEO_DIRECTORY[workplaceId] || SG_GEO_DIRECTORY.mbfc;
  const distKm = calculateGeospatialDistance(
    propertyCoords.latitude,
    propertyCoords.longitude,
    targetCoords.latitude,
    targetCoords.longitude
  );

  // Speed models: Transit avg 25-35 km/h including dwell & transfer times
  let minutes = Math.max(12, Math.round(distKm * 2.1 + 8));
  let mode: CommuteRouteResult['transportMode'] = 'MRT direct';
  let transfers = 0;

  if (distKm > 15) {
    transfers = 1;
    mode = 'MRT with 1 transfer';
  } else if (distKm > 22) {
    transfers = 2;
    mode = 'MRT with 2 transfers';
  }

  return {
    fromAddress: 'Property Location',
    toWorkplace: workplaceId.toUpperCase(),
    durationMinutes: minutes,
    distanceKm: distKm,
    transportMode: mode,
    transfers,
    isEstimated: true,
    routeSummary: `Direct connection via Rail Network (~${distKm.toFixed(1)} km)`,
  };
}
