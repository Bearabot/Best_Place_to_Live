import { DataProvenance, DataState } from '../src/types';

export interface CacheEntry<T> {
  data: T;
  provenance: DataProvenance;
  cachedAt: number;
  expiresAt: number;
}

export class CacheManager {
  private cache = new Map<string, CacheEntry<any>>();

  // TTL Presets in milliseconds
  static readonly TTL_SHORT = 5 * 60 * 1000; // 5 minutes (Live weather, bus arrivals, traffic, carparks)
  static readonly TTL_MEDIUM = 2 * 60 * 60 * 1000; // 2 hours (Rental contracts, planning, rates)
  static readonly TTL_LONG = 7 * 24 * 60 * 60 * 1000; // 7 days (Schools, MRT stations, historical transactions)

  get<T>(key: string): { data: T; provenance: DataProvenance; state: DataState } | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const now = Date.now();
    if (now > entry.expiresAt) {
      // Return cached data with CACHED state if expired, but keep for fallback
      return {
        data: entry.data,
        provenance: {
          ...entry.provenance,
          isLive: false,
        },
        state: 'CACHED',
      };
    }

    return {
      data: entry.data,
      provenance: entry.provenance,
      state: entry.provenance.isLive ? 'LIVE' : 'CACHED',
    };
  }

  set<T>(key: string, data: T, provenance: DataProvenance, ttlMs: number = CacheManager.TTL_MEDIUM): void {
    const now = Date.now();
    this.cache.set(key, {
      data,
      provenance,
      cachedAt: now,
      expiresAt: now + ttlMs,
    });
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }

  clear(): void {
    this.cache.clear();
  }
}

export const memoryCache = new CacheManager();

export function createProvenance(
  source: string,
  isLive: boolean,
  isEstimated: boolean,
  options: {
    sourceUrl?: string;
    dataPeriod?: string;
    confidence?: 'high' | 'moderate' | 'indicative';
  } = {}
): DataProvenance {
  return {
    source,
    sourceUrl: options.sourceUrl,
    retrievedAt: new Date().toISOString(),
    dataPeriod: options.dataPeriod || (isLive ? 'Live Real-Time' : 'Aug 2026'),
    isLive,
    isEstimated,
    confidence: options.confidence || (isLive ? 'high' : (isEstimated ? 'indicative' : 'high')),
  };
}
