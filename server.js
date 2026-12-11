import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env from cwd and frontend/.env cleanly
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '.env'), override: false });

const PORT = Number(process.env.PORT) || 3000;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractErrorDetails(err) {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403/i.test(raw)) {
    return {
      status: 403,
      message: 'API access could not be verified. Please check GEMINI_API_KEY in environment secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(raw)) {
    return {
      status: 429,
      message: 'AI request quota reached. Please wait a moment and try again.',
    };
  }
  if (/not configured/i.test(raw)) {
    return {
      status: 503,
      message: 'AI Advisor requires a configured GEMINI_API_KEY environment variable.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to process AI request at this time.',
  };
}

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'sahulat-ai-and-web',
    runtime: 'nodejs-express-js',
    backendTarget: process.env.VITE_API_URL || 'http://localhost:5000/api',
  });
});

// --- SEPARATE GEMINI AI ADVISOR & RECOMMENDATIONS ENDPOINTS ---

app.post('/api/ai/chat', async (req, res) => {
  try {
    const { messages, propertyContext } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    const ai = getAiClient();
    const contextNotes = propertyContext
      ? `User context — Property: ${propertyContext.propertyType || 'Residential'}, City: ${propertyContext.city || 'Lahore / Islamabad / Karachi'}, Focused system: ${propertyContext.activeService || 'General Home Engineering'}.`
      : '';

    const systemInstruction = `You are the Sahulat Senior Technical Advisor, an authoritative, calm, and practical engineering consultant for Sahulat — a precision home and facility engineering platform.
Your role:
- Provide accurate, clear, professional guidance on residential & commercial MEP systems: Hybrid Solar & Smart Electrical Distribution, Concealed HVAC & Climate Optimization, Pressurized Hydro-Plumbing & Filtration, and Architectural Carpentry & Acoustic Craft.
- Structure responses cleanly with concise paragraphs and actionable steps, estimated inspection/installation timeframes, safety compliance notes (earthing, circuit breakers, pressure ratings), and transparent cost ranges in PKR.
- Respond in the language the user uses (professional English by default, or clear Urdu/Roman Urdu if the user writes in Urdu/Roman Urdu, maintaining an executive, respectful tone).
- Keep responses focused and practical (roughly 100–220 words unless a detailed diagnostic breakdown is requested).
${contextNotes}`;

    const formattedContents = messages.slice(-12).map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.text || '').slice(0, 4000) }],
    }));

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const stream = await ai.models.generateContentStream({
      model: 'gemini-4-hydrogen',
      contents: formattedContents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    for await (const chunk of stream) {
      const textChunk = chunk.text;
      if (textChunk) {
        res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    const { status, message } = extractErrorDetails(err);
    if (!res.headersSent) {
      res.status(status).json({ error: message });
    } else {
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  }
});

app.post('/api/ai/recommendations', async (req, res) => {
  try {
    const { propertyType, areaSqFt, city, primaryGoal, budgetTier, occupants } = req.body || {};

    if (!propertyType || !primaryGoal) {
      return res.status(400).json({ error: 'Property type and primary goal are required.' });
    }

    const ai = getAiClient();

    const prompt = `Generate a tailored engineering and maintenance recommendation dossier for a client with these property parameters:
- Property Type: ${propertyType}
- Floor Area: ${areaSqFt || '2,500 sq ft'}
- Location / Climate: ${city || 'Lahore'}
- Primary Engineering Goal: ${primaryGoal}
- Investment Tier: ${budgetTier || 'Balanced Professional'}
- Occupants / Usage: ${occupants || '4–6 residents'}

Select the 3 highest-impact interventions from Sahulat's engineering disciplines:
1. "solar-grid" (Hybrid Solar & Smart Electrical Distribution)
2. "hvac-core" (Concealed Inverter HVAC & Thermal Balancing)
3. "hydro-array" (Pressurized Copper Manifold & Smart Filtration)
4. "smart-pavilion" (Architectural Joinery, Acoustic & Weatherproofing)

Keep the tone measured, executive, and engineering-led. Provide realistic quantified metrics, timelines, and clear rationale tailored specifically to their climate, area, and primary goal.`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are Sahulat Principal Systems Architect. Return precise, realistic residential and commercial facility engineering recommendations with concrete timelines and realistic efficiency metrics.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: {
              type: Type.STRING,
              description: 'Two-sentence executive overview tailored to the property profile.',
            },
            projectedAnnualSavings: {
              type: Type.STRING,
              description: 'Concrete estimated utility/maintenance savings (e.g., "PKR 240,000 – 310,000 / yr").',
            },
            recommendedCadence: {
              type: Type.STRING,
              description: 'Recommended preventive audit cadence (e.g., "Bi-Annual Seasonal Audit").',
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  modelId: {
                    type: Type.STRING,
                    description: 'Must be one of: solar-grid, hvac-core, hydro-array, smart-pavilion',
                  },
                  serviceCode: {
                    type: Type.STRING,
                    description: 'Clean editorial code such as "01. Energy Architecture"',
                  },
                  title: {
                    type: Type.STRING,
                    description: 'Concise professional title of the recommended package.',
                  },
                  category: {
                    type: Type.STRING,
                    description: 'Discipline name (Electrical & Solar, HVAC Climate, Hydro-Plumbing, or Architectural Craft).',
                  },
                  rationale: {
                    type: Type.STRING,
                    description: 'Two-sentence technical justification linked to the user profile.',
                  },
                  estimatedTimeline: {
                    type: Type.STRING,
                    description: 'Execution duration (e.g., "2–3 Working Days").',
                  },
                  estimatedInvestment: {
                    type: Type.STRING,
                    description: 'Realistic investment bracket in PKR.',
                  },
                  impactMetric: {
                    type: Type.STRING,
                    description: 'Concrete measurable outcome (e.g., "-34% Peak Summer kWh Draw").',
                  },
                },
                required: [
                  'modelId',
                  'serviceCode',
                  'title',
                  'category',
                  'rationale',
                  'estimatedTimeline',
                  'estimatedInvestment',
                  'impactMetric',
                ],
              },
            },
          },
          required: [
            'executiveSummary',
            'projectedAnnualSavings',
            'recommendedCadence',
            'recommendations',
          ],
        },
      },
    });

    const jsonText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(jsonText);
    res.json(parsed);
  } catch (err) {
    const { status, message } = extractErrorDetails(err);
    res.status(status).json({ error: message });
  }
});

// Local Node server runtime (skipped inside Vercel serverless functions)
async function startLocalServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      configFile: path.resolve(__dirname, 'vite.config.js'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sahulat Node.js frontend server listening on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startLocalServer();
}

export default app;
