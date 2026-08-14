import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client with telemetry header
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasGeminiKey: !!process.env.GEMINI_API_KEY });
});

// Endpoint: Parse freeform natural language query into structured SearchQuery
app.post('/api/parse-query', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getAiClient();
    if (!ai) {
      // Return smart fallback parsing if no API key
      return res.json(fallbackParseQuery(prompt));
    }

    const systemInstruction = `You are WhereSG AI, an expert Singapore property intelligence parser.
Parse the user's real estate requirements into structured parameters for Singapore properties.
Available workplace targets: 'mbfc' (MBFC / Raffles Place CBD), 'changi' (Changi Business Park), 'onenorth' (One-North / Buona Vista), 'jurong' (Jurong Lake District), 'pdd' (Punggol Digital District), 'woodlands' (Woodlands Regional Centre), 'orchard' (Orchard / Novena).
Available property types: 'condo', 'hdb', 'landed', 'all'.
Available intents: 'buy', 'rent'.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `Parse this user query for Singapore property recommendation: "${prompt}"`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intent: { type: Type.STRING, description: "'buy' or 'rent'" },
            propertyType: { type: Type.STRING, description: "'condo', 'hdb', 'landed', or 'all'" },
            budgetMax: { type: Type.NUMBER, description: 'Maximum budget in SGD (e.g. 1800000 for $1.8M purchase or 3500 for $3.5k rent)' },
            budgetMin: { type: Type.NUMBER, description: 'Minimum budget in SGD' },
            bedrooms: { type: Type.INTEGER, description: 'Minimum number of bedrooms (1, 2, 3, 4, 5)' },
            familyProfile: {
              type: Type.OBJECT,
              properties: {
                adults: { type: Type.INTEGER },
                children: { type: Type.INTEGER },
                description: { type: Type.STRING },
              },
              required: ['adults', 'children'],
            },
            workplaceIds: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of matching workplace IDs: 'mbfc', 'changi', 'onenorth', 'jurong', 'pdd', 'woodlands', 'orchard'",
            },
            priorities: {
              type: Type.OBJECT,
              properties: {
                mrt: { type: Type.STRING, description: "'high', 'medium', or 'low'" },
                primarySchool: { type: Type.STRING, description: "'high', 'medium', or 'low'" },
                schoolMaxDistKm: { type: Type.INTEGER, description: '1 or 2 km' },
                hawkerFood: { type: Type.STRING, description: "'high', 'medium', or 'low'" },
                shoppingMall: { type: Type.STRING, description: "'high', 'medium', or 'low'" },
                parksGreenery: { type: Type.STRING, description: "'high', 'medium', or 'low'" },
                quietness: { type: Type.STRING, description: "'high', 'medium', or 'low'" },
                healthcare: { type: Type.STRING, description: "'high', 'medium', or 'low'" },
              },
              required: ['mrt', 'primarySchool', 'schoolMaxDistKm', 'hawkerFood', 'shoppingMall', 'parksGreenery', 'quietness', 'healthcare'],
            },
          },
          required: ['intent', 'propertyType', 'budgetMax', 'bedrooms', 'familyProfile', 'workplaceIds', 'priorities'],
        },
      },
    });

    const parsedJson = JSON.parse(response.text?.trim() || '{}');
    return res.json({
      rawPrompt: prompt,
      ...parsedJson,
    });
  } catch (error) {
    console.error('Error parsing query with Gemini:', error);
    return res.json(fallbackParseQuery(req.body.prompt || ''));
  }
});

// Endpoint: Refine existing search criteria through conversational follow-ups
app.post('/api/refine-query', async (req, res) => {
  try {
    const { currentQuery, refinementPrompt } = req.body;
    if (!refinementPrompt || typeof refinementPrompt !== 'string') {
      return res.status(400).json({ error: 'Refinement prompt is required' });
    }

    const ai = getAiClient();
    if (!ai) {
      // Basic fallback refinement
      const updated = { ...currentQuery };
      const lower = refinementPrompt.toLowerCase();
      if (lower.includes('cheaper') || lower.includes('lower budget')) {
        updated.budgetMax = Math.round(updated.budgetMax * 0.85);
      } else if (lower.includes('increase budget') || lower.includes('higher budget')) {
        const match = refinementPrompt.match(/\$?(\d+(?:\.\d+)?)\s*(?:m|million)/i);
        if (match) updated.budgetMax = parseFloat(match[1]) * 1000000;
        else updated.budgetMax = Math.round(updated.budgetMax * 1.25);
      }
      if (lower.includes('rent')) {
        updated.intent = 'rent';
        if (updated.budgetMax > 50000) updated.budgetMax = 4200;
      } else if (lower.includes('buy')) {
        updated.intent = 'buy';
        if (updated.budgetMax < 50000) updated.budgetMax = 1800000;
      }
      if (lower.includes('commute')) {
        updated.priorities = { ...updated.priorities, mrt: 'high' };
      }
      if (lower.includes('school') || lower.includes('p1')) {
        updated.priorities = { ...updated.priorities, primarySchool: 'high', schoolMaxDistKm: 1 };
      }
      return res.json({
        updatedQuery: updated,
        aiExplanation: `Adjusted your criteria based on "${refinementPrompt}".`,
      });
    }

    const systemInstruction = `You are WhereSG AI Property Advisor.
The user wants to refine their existing search parameters using a natural-language follow-up instruction.
Modify the existing parameters strictly according to their new follow-up request without resetting unchanged fields.
Return a JSON object containing the updated parameters and a 1-2 sentence conversational explanation.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `Existing Query: ${JSON.stringify(currentQuery)}
User Follow-up Request: "${refinementPrompt}"

Produce the updated query object and a concise explanation of what changed.`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiExplanation: { type: Type.STRING, description: '1-2 sentence polite explanation of how the search was updated.' },
            intent: { type: Type.STRING, description: "'buy' or 'rent'" },
            propertyType: { type: Type.STRING, description: "'condo', 'hdb', 'landed', or 'all'" },
            budgetMax: { type: Type.NUMBER },
            budgetMin: { type: Type.NUMBER },
            bedrooms: { type: Type.INTEGER },
            objective: { type: Type.STRING, description: "'p1_application' or 'general'" },
            priorities: {
              type: Type.OBJECT,
              properties: {
                mrt: { type: Type.STRING },
                primarySchool: { type: Type.STRING },
                schoolMaxDistKm: { type: Type.INTEGER },
                hawkerFood: { type: Type.STRING },
                shoppingMall: { type: Type.STRING },
                parksGreenery: { type: Type.STRING },
                quietness: { type: Type.STRING },
                healthcare: { type: Type.STRING },
              },
            },
          },
          required: ['aiExplanation', 'intent', 'propertyType', 'budgetMax', 'bedrooms'],
        },
      },
    });

    const parsedJson = JSON.parse(response.text?.trim() || '{}');
    const updatedQuery = {
      ...currentQuery,
      ...parsedJson,
      priorities: {
        ...currentQuery.priorities,
        ...(parsedJson.priorities || {}),
      },
    };
    delete updatedQuery.aiExplanation;

    return res.json({
      updatedQuery,
      aiExplanation: parsedJson.aiExplanation || `Refined recommendations according to "${refinementPrompt}".`,
    });
  } catch (error) {
    console.error('Error refining query:', error);
    return res.status(500).json({ error: 'Failed to refine search query' });
  }
});

// Endpoint: Generate deep AI insights and customized narrative for a neighbourhood
app.post('/api/generate-insights', async (req, res) => {
  try {
    const { neighbourhood, query } = req.body;
    const ai = getAiClient();

    if (!ai) {
      return res.json({
        customAdvice: `${neighbourhood.name} is a strong recommendation based on your criteria. Its transport connectivity, schooling options within 1km, and price positioning match your profile effectively.`,
        keyPros: [
          `Convenient connectivity with ${neighbourhood.mrtStations?.length || 2} MRT stations`,
          `Established amenities including ${neighbourhood.shoppingMalls?.join(', ') || 'shopping malls and hawkers'}`,
          `Strong rental appeal and healthy resale demand in official URA/HDB records`,
        ],
        keyConsiderations: [
          `Peak hour transit rush at major interchange hubs`,
          `Competitive balloting for popular primary schools within 1km`,
        ],
        verdict: `Highly recommended for buyers seeking balance between daily convenience and capital preservation.`,
      });
    }

    const promptText = `Provide an expert real estate analysis of Singapore's ${neighbourhood.name} estate for a user with the following criteria:
- Intent: ${query?.intent || 'buy'}
- Property Type: ${query?.propertyType || 'condo'}
- Budget: $${query?.budgetMax?.toLocaleString() || '1,800,000'}
- Bedrooms: ${query?.bedrooms || 3}+
- Family Profile: ${query?.familyProfile?.adults || 2} adults, ${query?.familyProfile?.children || 0} children
- Workplaces: ${query?.workplaces?.map((w: any) => w.label).join(', ') || 'CBD'}
- Priorities: MRT (${query?.priorities?.mrt}), Schools (${query?.priorities?.primarySchool}), Hawkers (${query?.priorities?.hawkerFood}), Quietness (${query?.priorities?.quietness})

Neighbourhood Info:
- Tag: ${neighbourhood.tag}
- Primary Schools: ${neighbourhood.primarySchools?.map((s: any) => `${s.name} (${s.distanceKm}km)`).join(', ')}
- MRT Stations: ${neighbourhood.mrtStations?.map((m: any) => `${m.name} (${m.lines.join('/')})`).join(', ')}
- Malls: ${neighbourhood.shoppingMalls?.join(', ')}
- URA Masterplan: ${neighbourhood.uraMasterPlanHighlights?.join('; ')}

Return a JSON object with structured analysis.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: promptText,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            customAdvice: { type: Type.STRING },
            keyPros: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyConsiderations: { type: Type.ARRAY, items: { type: Type.STRING } },
            schoolStrategy: { type: Type.STRING },
            commuteStrategy: { type: Type.STRING },
            investmentOutlook: { type: Type.STRING },
            verdict: { type: Type.STRING },
          },
          required: ['customAdvice', 'keyPros', 'keyConsiderations', 'schoolStrategy', 'commuteStrategy', 'investmentOutlook', 'verdict'],
        },
      },
    });

    const result = JSON.parse(response.text?.trim() || '{}');
    return res.json(result);
  } catch (error) {
    console.error('Error generating insights:', error);
    return res.status(500).json({ error: 'Failed to generate insights' });
  }
});

// Endpoint: Compare 2-4 neighbourhoods head-to-head
app.post('/api/compare-neighbourhoods', async (req, res) => {
  try {
    const { neighbourhoods, query } = req.body;
    const ai = getAiClient();

    const names = neighbourhoods.map((n: any) => n.name).join(', ');

    if (!ai) {
      return res.json({
        comparisonSummary: `Comparing ${names}: Each estate presents distinctive strengths in affordability, commute efficiency, and school catchments.`,
        bestForSchools: neighbourhoods[0]?.name || 'Tampines',
        bestForCommute: neighbourhoods[1]?.name || 'Queenstown',
        bestForValue: neighbourhoods[0]?.name || 'Pasir Ris',
        verdict: `Choose ${neighbourhoods[0]?.name} if your priority is balanced family amenities, or ${neighbourhoods[1]?.name || neighbourhoods[0]?.name} for rapid commute times.`,
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `Compare the following Singapore neighbourhoods head-to-head for a user seeking ${query?.propertyType || 'condo'} (${query?.intent || 'buy'}): ${names}. User Budget: $${query?.budgetMax?.toLocaleString()}. Return comparative insights in JSON.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            comparisonSummary: { type: Type.STRING },
            bestForSchools: { type: Type.STRING },
            bestForCommute: { type: Type.STRING },
            bestForValue: { type: Type.STRING },
            verdict: { type: Type.STRING },
            recommendationBreakdown: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  areaName: { type: Type.STRING },
                  standoutFeature: { type: Type.STRING },
                  idealForPersona: { type: Type.STRING },
                },
                required: ['areaName', 'standoutFeature', 'idealForPersona'],
              },
            },
          },
          required: ['comparisonSummary', 'bestForSchools', 'bestForCommute', 'bestForValue', 'verdict'],
        },
      },
    });

    const result = JSON.parse(response.text?.trim() || '{}');
    return res.json(result);
  } catch (error) {
    console.error('Error comparing neighbourhoods:', error);
    return res.status(500).json({ error: 'Failed to compare' });
  }
});

// Helper for fallback regex parsing
function fallbackParseQuery(prompt: string) {
  const lower = prompt.toLowerCase();
  const isRent = lower.includes('rent') || lower.includes('rental') || lower.includes('/mo') || lower.includes('per month');
  const isHdb = lower.includes('hdb') || lower.includes('bto') || lower.includes('flat');
  const isLanded = lower.includes('landed') || lower.includes('terrace') || lower.includes('semi-d') || lower.includes('bungalow');
  const propertyType = isLanded ? 'landed' : (isHdb ? 'hdb' : 'condo');

  let budgetMax = isRent ? 3500 : 1800000;
  // Match $1.8m, 1.8m, $3k, 3000, etc.
  const millionMatch = prompt.match(/\$?(\d+(?:\.\d+)?)\s*(?:m|million)/i);
  if (millionMatch) {
    budgetMax = parseFloat(millionMatch[1]) * 1000000;
  } else {
    const kMatch = prompt.match(/\$?(\d+(?:\.\d+)?)\s*(?:k|thousand)/i);
    if (kMatch) {
      budgetMax = parseFloat(kMatch[1]) * 1000;
    }
  }

  let bedrooms = 3;
  const bedMatch = prompt.match(/(\d+)\s*(?:-| )*(?:bed|bedroom|br|room)/i);
  if (bedMatch) {
    bedrooms = parseInt(bedMatch[1], 10);
  }

  const workplaces = [];
  if (lower.includes('mbfc') || lower.includes('cbd') || lower.includes('raffles') || lower.includes('marina bay') || lower.includes('shenton')) {
    workplaces.push('mbfc');
  }
  if (lower.includes('changi') || lower.includes('expo') || lower.includes('airport')) {
    workplaces.push('changi');
  }
  if (lower.includes('one-north') || lower.includes('buona vista') || lower.includes('nus') || lower.includes('science park')) {
    workplaces.push('onenorth');
  }
  if (lower.includes('jurong') || lower.includes('tuas')) {
    workplaces.push('jurong');
  }
  if (lower.includes('punggol') || lower.includes('pdd')) {
    workplaces.push('pdd');
  }
  if (workplaces.length === 0) {
    workplaces.push('mbfc');
  }

  const hasKids = lower.includes('kid') || lower.includes('children') || lower.includes('child') || lower.includes('school') || lower.includes('family');

  return {
    rawPrompt: prompt,
    intent: isRent ? 'rent' : 'buy',
    propertyType,
    budgetMax,
    budgetMin: budgetMax * 0.6,
    bedrooms,
    familyProfile: {
      adults: lower.includes('single') ? 1 : 2,
      children: hasKids ? 2 : 0,
      description: hasKids ? 'Family with children' : 'Working professional couple / single',
    },
    workplaceIds: workplaces,
    priorities: {
      mrt: lower.includes('mrt') || lower.includes('transit') || lower.includes('train') ? 'high' : 'medium',
      primarySchool: hasKids || lower.includes('school') ? 'high' : 'medium',
      schoolMaxDistKm: lower.includes('2km') ? 2 : 1,
      hawkerFood: lower.includes('hawker') || lower.includes('food') ? 'high' : 'medium',
      shoppingMall: lower.includes('mall') || lower.includes('shopping') ? 'high' : 'medium',
      parksGreenery: lower.includes('park') || lower.includes('nature') || lower.includes('green') ? 'high' : 'medium',
      quietness: lower.includes('quiet') || lower.includes('peaceful') || lower.includes('retiree') ? 'high' : 'medium',
      healthcare: lower.includes('health') || lower.includes('hospital') || lower.includes('clinic') || lower.includes('retiree') ? 'high' : 'medium',
    },
  };
}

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
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WhereSG AI Server running on http://localhost:${PORT}`);
  });
}

startServer();
