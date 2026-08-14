import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { searchOneMapAddress, calculateGeospatialDistance, calculateCommute, classifyMOESchoolDistance } from './services/onemap';
import { getLiveBusArrivals, calculateTransportMetrics, SG_MRT_STATIONS } from './services/lta';
import { getHDBTransactions, queryHDBDatastore, fetchHDBDatasetMetadata } from './services/datasets';
import { getURAPrivateMarket } from './services/ura';
import { getDemographicsByArea } from './services/singstat';
import { getMASFinancialRates, calculateMortgageSensitivity, calculateRentVsBuy } from './services/mas';
import { getLiveEnvironment } from './services/realTimeSG';
import { getAreaEnrichment } from './services/googleData';
import { normalizeNeighbourhood, normalizeNeighbourhoodList } from './services/normalizer';
import { parseSearchQueryAI, generateNeighbourhoodInsightsAI, compareNeighbourhoodsAI } from './services/gemini';
import { SINGAPORE_NEIGHBOURHOODS } from './src/data/singaporeData';
import { calculateNeighbourhoodScores } from './src/utils/recommendationEngine';
import { SearchQuery } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    hasOneMapKey: !!process.env.ONEMAP_API_KEY,
    hasLTAKey: !!process.env.LTA_API_KEY,
    hasURAKey: !!process.env.URA_ACCESS_KEY,
  });
});

// Location Spine: Address Search & Geocoding via OneMap
app.get('/api/location/search', async (req, res) => {
  try {
    const q = (req.query.q as string) || '';
    if (!q.trim()) return res.json({ results: [] });
    const result = await searchOneMapAddress(q);
    res.json(result);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Transport: Nearest MRT & Bus Stops
app.get('/api/transport/nearby', (req, res) => {
  try {
    const lat = parseFloat(req.query.lat as string) || 1.3533;
    const lng = parseFloat(req.query.lng as string) || 103.9452;
    const transport = calculateTransportMetrics(lat, lng);
    res.json(transport);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Transport: Bus Arrivals
app.get('/api/transport/bus/:code', async (req, res) => {
  try {
    const code = req.params.code;
    const result = await getLiveBusArrivals(code);
    res.json(result);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Commute Routing Calculation
app.post('/api/commute', async (req, res) => {
  try {
    const { coordinates, workplaceId } = req.body;
    const route = await calculateCommute(
      coordinates || { latitude: 1.3533, longitude: 103.9452 },
      workplaceId || 'mbfc'
    );
    res.json(route);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Market Data: HDB Resale Transactions (Processed Analytics)
app.get('/api/hdb/transactions', async (req, res) => {
  try {
    const town = (req.query.town as string) || 'Tampines';
    const flatType = (req.query.flatType as string) || '4 ROOM';
    const data = await getHDBTransactions(town, flatType);
    res.json(data);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Market Data: HDB Datastore Search (Direct data.gov.sg API query & filtering)
// Supports /api/action/datastore_search?resource_id=d_8b84c4ee58e3cfc0ece0d773c8ca6abc
app.get('/api/hdb/raw-transactions', async (req, res) => {
  try {
    let filters: Record<string, string> = {};
    if (req.query.filters) {
      try {
        filters = typeof req.query.filters === 'string' ? JSON.parse(req.query.filters) : req.query.filters;
      } catch (err) {
        console.warn('Could not parse filters JSON:', req.query.filters);
      }
    }

    const town = (req.query.town as string) || filters.town;
    const flat_type = (req.query.flat_type as string) || (req.query.flatType as string) || filters.flat_type;
    const block = (req.query.block as string) || filters.block;
    const street_name = (req.query.street_name as string) || filters.street_name;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
    const offset = req.query.offset ? parseInt(req.query.offset as string, 10) : 0;
    const q = (req.query.q as string) || undefined;
    const sort = (req.query.sort as string) || undefined;

    const data = await queryHDBDatastore({
      town,
      flat_type,
      block,
      street_name,
      limit,
      offset,
      q,
      sort,
    });
    res.json(data);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Market Data: HDB Dataset Metadata
// API: https://api-production.data.gov.sg/v2/public/api/datasets/d_8b84c4ee58e3cfc0ece0d773c8ca6abc/metadata
app.get('/api/hdb/metadata', async (req, res) => {
  try {
    const metadata = await fetchHDBDatasetMetadata();
    res.json(metadata);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Market Data: URA Private Transactions & Rentals
app.get('/api/private/transactions', async (req, res) => {
  try {
    const area = (req.query.area as string) || 'Tampines';
    const data = await getURAPrivateMarket(area);
    res.json(data);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Demographics: SingStat
app.get('/api/demographics', async (req, res) => {
  try {
    const area = (req.query.area as string) || 'Tampines';
    const data = await getDemographicsByArea(area);
    res.json(data);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Financial: MAS Rates & Mortgage Sensitivity
app.get('/api/financial/rates', async (req, res) => {
  try {
    const rates = await getMASFinancialRates();
    res.json(rates);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/financial/mortgage-sensitivity', (req, res) => {
  try {
    const { loanAmount, tenureYears, baseRatePercent } = req.body;
    const result = calculateMortgageSensitivity(loanAmount, tenureYears, baseRatePercent);
    res.json(result);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/financial/rent-vs-buy', (req, res) => {
  try {
    const params = req.body;
    const result = calculateRentVsBuy(params);
    res.json(result);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// Live Environment: Weather & PSI
app.get('/api/live', async (req, res) => {
  try {
    const region = (req.query.region as string) || 'East';
    const data = await getLiveEnvironment(region);
    res.json(data);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// AI Reasoning: Parse Natural Language Query
app.post('/api/parse-query', async (req, res) => {
  try {
    const { prompt, existingQuery } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt is required' });
    }
    const parsed = await parseSearchQueryAI(prompt, existingQuery);
    res.json(parsed);
  } catch (error: any) {
    console.error('Error parsing query with Gemini:', error);
    res.status(500).json({ error: error.message });
  }
});

// AI Reasoning: Generate Grounded Neighbourhood Insights
app.post('/api/generate-insights', async (req, res) => {
  try {
    const { neighbourhood, query } = req.body;
    const normalized = await normalizeNeighbourhood(neighbourhood);
    const insights = await generateNeighbourhoodInsightsAI(normalized, query);
    res.json(insights);
  } catch (error: any) {
    console.error('Error generating insights:', error);
    res.status(500).json({ error: error.message });
  }
});

// AI Reasoning: Compare Neighbourhoods
app.post('/api/compare-neighbourhoods', async (req, res) => {
  try {
    const { neighbourhoods, query } = req.body;
    const normalizedList = await normalizeNeighbourhoodList(neighbourhoods);
    const comparison = await compareNeighbourhoodsAI(normalizedList, query);
    res.json(comparison);
  } catch (error: any) {
    console.error('Error comparing neighbourhoods:', error);
    res.status(500).json({ error: error.message });
  }
});

// Recommendations Engine: Compute with normalized live data
app.post('/api/recommendations', async (req, res) => {
  try {
    const query: SearchQuery = req.body.query;
    const normalizedNeighbourhoods = await normalizeNeighbourhoodList(SINGAPORE_NEIGHBOURHOODS);
    const scores = calculateNeighbourhoodScores(normalizedNeighbourhoods, query);
    res.json({ scores, total: scores.length });
  } catch (e: any) {
    console.error('Error calculating recommendations:', e);
    res.status(500).json({ error: e.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WhereSG AI Server running on http://localhost:${PORT}`);
  });
}

startServer();
