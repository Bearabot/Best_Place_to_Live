import { GoogleGenAI, Type } from '@google/genai';
import { SearchQuery, Neighbourhood, CompareResult } from '../src/types';

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

/**
 * Parses natural language search prompts into structured SearchQuery with hard constraints vs soft preferences
 */
export async function parseSearchQueryAI(
  prompt: string,
  existingQuery?: Partial<SearchQuery>
): Promise<SearchQuery> {
  const defaultQuery: SearchQuery = {
    objective: 'general',
    rawPrompt: prompt,
    intent: 'buy',
    propertyType: 'condo',
    propertySubtype: 'resale',
    budgetMax: 2200000,
    budgetMin: 1400000,
    bedrooms: 3,
    familyProfile: { adults: 2, children: 1, description: 'Family with 1 young child' },
    workplaces: [
      { id: 'mbfc', name: 'Marina Bay Financial Centre', label: 'MBFC / Raffles Place', targetMinutes: 40 },
    ],
    priorities: {
      mrt: 'high',
      primarySchool: 'high',
      schoolMaxDistKm: 1,
      hawkerFood: 'medium',
      shoppingMall: 'medium',
      parksGreenery: 'medium',
      quietness: 'medium',
      healthcare: 'low',
    },
    hardConstraints: {
      budgetMax: 2200000,
      bedroomsMin: 3,
      commuteMaxMinutes: 45,
      schoolDistanceMaxKm: 1,
      propertyType: 'condo',
    },
    softPreferences: {
      mrt: 'high',
      primarySchool: 'high',
      minimumSchoolsWithin1km: 2,
      parksGreenery: 'medium',
      hawkerFood: 'medium',
    },
  };

  if (!process.env.GEMINI_API_KEY) {
    return { ...defaultQuery, rawPrompt: prompt };
  }

  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an expert Singapore Real Estate and Location Intelligence AI.
Parse the following user request into a structured Singapore property search query.
Distinguish strictly between:
1. Hard Constraints: strict non-negotiables (maximum budget, minimum bedrooms, property type, strict max commute minutes, strict school distance).
2. Soft Preferences: priorities (high, medium, low) for amenities (MRT, primary schools, hawkers, malls, parks, quietness, healthcare, investment yield).

User Prompt: "${prompt}"

Return the parsed result in JSON matching this schema:
{
  "intent": "buy" or "rent",
  "propertyType": "condo" or "hdb" or "landed" or "all",
  "budgetMax": number in SGD,
  "budgetMin": number in SGD,
  "bedrooms": number,
  "objective": "p1_application" or "general",
  "familyProfile": {
    "adults": number,
    "children": number,
    "description": string
  },
  "workplaces": [
    { "id": "mbfc" | "changi" | "onenorth" | "jurong" | "pdd" | "woodlands" | "orchard", "name": string, "label": string, "targetMinutes": number }
  ],
  "priorities": {
    "mrt": "high" | "medium" | "low",
    "primarySchool": "high" | "medium" | "low",
    "schoolMaxDistKm": 1 | 2,
    "hawkerFood": "high" | "medium" | "low",
    "shoppingMall": "high" | "medium" | "low",
    "parksGreenery": "high" | "medium" | "low",
    "quietness": "high" | "medium" | "low",
    "healthcare": "high" | "medium" | "low"
  },
  "hardConstraints": {
    "budgetMax": number,
    "budgetMin": number,
    "bedroomsMin": number,
    "commuteMaxMinutes": number,
    "schoolDistanceMaxKm": number,
    "propertyType": "condo" | "hdb" | "landed" | "all"
  },
  "softPreferences": {
    "mrt": "high" | "medium" | "low",
    "primarySchool": "high" | "medium" | "low",
    "parksGreenery": "high" | "medium" | "low",
    "hawkerFood": "high" | "medium" | "low",
    "shoppingMall": "high" | "medium" | "low",
    "quietness": "high" | "medium" | "low"
  }
}`,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsedText = response.text || '{}';
    const json = JSON.parse(parsedText);

    return {
      ...defaultQuery,
      ...json,
      rawPrompt: prompt,
      familyProfile: { ...defaultQuery.familyProfile, ...(json.familyProfile || {}) },
      priorities: { ...defaultQuery.priorities, ...(json.priorities || {}) },
      workplaces: json.workplaces && json.workplaces.length > 0 ? json.workplaces : defaultQuery.workplaces,
      hardConstraints: { ...defaultQuery.hardConstraints, ...(json.hardConstraints || {}) },
      softPreferences: { ...defaultQuery.softPreferences, ...(json.softPreferences || {}) },
    };
  } catch (error) {
    console.warn('Gemini query parsing failed, using default structured query:', error);
    return { ...defaultQuery, rawPrompt: prompt };
  }
}

/**
 * Generates grounded neighbourhood insights based on structured Singapore factual data
 */
export async function generateNeighbourhoodInsightsAI(
  neighbourhood: Neighbourhood,
  query: SearchQuery
): Promise<{
  insights: string;
  whyItMatches: string[];
  drawbacks: string[];
  verdict: string;
}> {
  const fallbackResult = {
    insights: `${neighbourhood.name} provides a balanced living environment with solid MRT connectivity, mature amenities, and verified market pricing.`,
    whyItMatches: [
      `Accessible to ${query.workplaces[0]?.label || 'key employment centers'} within target commute times.`,
      `Verified median condo pricing at $${neighbourhood.medianCondoPrice3BR.toLocaleString()} with active comparable transactions.`,
      `Proximity to established primary schools and neighborhood amenities.`,
    ],
    drawbacks: [
      `High demand during peak P1 registration phases for premier schools.`,
      `Peak hour rail congestion along primary interchange corridors.`,
    ],
    verdict: `Strong fit for ${query.intent === 'buy' ? 'homebuyers' : 'tenants'} seeking dependable lifestyle fundamentals.`,
  };

  if (!process.env.GEMINI_API_KEY) {
    return fallbackResult;
  }

  try {
    const ai = getAiClient();
    const prompt = `You are an expert Singapore Real Estate Intelligence Advisor.
Analyze the following factual Singapore neighbourhood data against the user's requirements and provide grounded, objective reasoning.
DO NOT INVENT FACTUAL NUMBERS; cite only the data provided below.

NEIGHBOURHOOD DATA:
Name: ${neighbourhood.name} (${neighbourhood.region} Region)
Median 3BR Condo Price: $${neighbourhood.medianCondoPrice3BR.toLocaleString()} (Avg PSF: $${neighbourhood.avgCondoPSF})
Median 4-Room HDB Price: $${neighbourhood.medianHDB4RoomPrice.toLocaleString()} (Avg PSF: $${neighbourhood.avgHDBPSF})
Median Monthly Rental (3BR): $${neighbourhood.rentalCondo3BRMonthly.toLocaleString()}
MRT Stations: ${neighbourhood.mrtStations.map((m) => `${m.name} (${m.lines.join('/')})`).join(', ')}
Primary Schools: ${neighbourhood.primarySchools.map((s) => `${s.name} (${s.distanceKm}km, ${s.moeDistanceCategory})`).join(', ')}
Key URA Highlights: ${neighbourhood.uraMasterPlanHighlights.join('; ')}
Relative Value Score: ${neighbourhood.relativeValueScore || 85}/100

USER REQUIREMENTS:
Intent: ${query.intent}
Budget: $${query.budgetMax.toLocaleString()} Max
Bedrooms: ${query.bedrooms}
Workplaces: ${query.workplaces.map((w) => `${w.label} (Target <= ${w.targetMinutes} mins)`).join(', ')}

Return a JSON object with:
{
  "insights": "Detailed 2-3 paragraph objective market and lifestyle synthesis citing specific data points",
  "whyItMatches": ["3 to 4 concise bullet points explaining why it matches user criteria"],
  "drawbacks": ["2 to 3 genuine trade-offs or considerations"],
  "verdict": "One-sentence executive summary verdict"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      insights: parsed.insights || fallbackResult.insights,
      whyItMatches: parsed.whyItMatches || fallbackResult.whyItMatches,
      drawbacks: parsed.drawbacks || fallbackResult.drawbacks,
      verdict: parsed.verdict || fallbackResult.verdict,
    };
  } catch (error) {
    console.warn('Gemini insights generation failed:', error);
    return fallbackResult;
  }
}

/**
 * Grounded comparative synthesis between multiple neighbourhoods
 */
export async function compareNeighbourhoodsAI(
  neighbourhoods: Neighbourhood[],
  query: SearchQuery
): Promise<CompareResult> {
  const fallback: CompareResult = {
    areas: neighbourhoods,
    comparisonSummary: `Comparing ${neighbourhoods.map((n) => n.name).join(', ')} shows distinctive trade-offs in pricing, school density, and commute convenience.`,
    bestForSchools: neighbourhoods[0]?.name || '',
    bestForCommute: neighbourhoods[1]?.name || neighbourhoods[0]?.name || '',
    bestForValue: neighbourhoods[0]?.name || '',
    verdict: `Select based on your priority weighting between immediate school catchment safety and CBD transit speed.`,
  };

  if (!process.env.GEMINI_API_KEY || neighbourhoods.length < 2) {
    return fallback;
  }

  try {
    const ai = getAiClient();
    const prompt = `You are an expert Singapore Property Analyst. Compare these ${neighbourhoods.length} Singapore estates:
${neighbourhoods
  .map(
    (n) => `
- ${n.name}:
  * Median 3BR Condo: $${n.medianCondoPrice3BR.toLocaleString()} ($${n.avgCondoPSF} PSF)
  * Median 4R HDB: $${n.medianHDB4RoomPrice.toLocaleString()} ($${n.avgHDBPSF} PSF)
  * Primary Schools within 1km: ${n.primarySchools.filter((s) => s.distanceKm <= 1.0).map((s) => s.name).join(', ') || 'None'}
  * Key MRTs: ${n.mrtStations.map((m) => m.name).join(', ')}
  * Relative Value Score: ${n.relativeValueScore || 80}/100
`
  )
  .join('\n')}

User Query: "${query.rawPrompt}" (Budget: $${query.budgetMax.toLocaleString()})

Return JSON:
{
  "comparisonSummary": "Clear 2-3 paragraph comparative breakdown highlighting distinct advantages and trade-offs.",
  "bestForSchools": "Name of winning area for schools",
  "bestForCommute": "Name of winning area for commute",
  "bestForValue": "Name of winning area for value",
  "verdict": "Executive recommendation for the buyer/tenant."
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      areas: neighbourhoods,
      comparisonSummary: parsed.comparisonSummary || fallback.comparisonSummary,
      bestForSchools: parsed.bestForSchools || fallback.bestForSchools,
      bestForCommute: parsed.bestForCommute || fallback.bestForCommute,
      bestForValue: parsed.bestForValue || fallback.bestForValue,
      verdict: parsed.verdict || fallback.verdict,
    };
  } catch (e) {
    console.warn('Gemini comparison failed:', e);
    return fallback;
  }
}
