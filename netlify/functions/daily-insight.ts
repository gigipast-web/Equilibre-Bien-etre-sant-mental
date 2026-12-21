import { GoogleGenAI } from '@google/genai';

const DAILY_INSIGHT_SCHEMA = {
  type: 'object',
  properties: {
    quote: { type: 'string' },
    advice: { type: 'string' },
    suggestedExercise: { type: 'string' },
  },
  required: ['quote', 'advice', 'suggestedExercise'],
};

function parseJsonResponse<T>(rawText: string | undefined): T | null {
  if (!rawText) return null;
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/```json\s*([\s\S]*?)\s*```/i);
  const candidate = fenced ? fenced[1] : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    return null;
  }
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const { moodLogs, recentNote, language, languageName } = await req.json();
    const targetLang = languageName || language || 'Français';
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Le service d'inspiration quotidienne n'est pas encore configuré sur le serveur." },
        { status: 503 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = `[LANGUE OBLIGATOIRE : ${targetLang}] Voici l'historique récent de suivi de l'utilisateur : ${JSON.stringify(moodLogs || [])}. Note récente: "${recentNote || ''}".
Génère une courte pensée inspirante personnalisée, un conseil bienveillant de gestion du stress, et un exercice adapté dans la langue ${targetLang}. Réponds exclusivement en JSON.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: DAILY_INSIGHT_SCHEMA,
      },
    });

    const parsed = parseJsonResponse<{
      quote?: string;
      advice?: string;
      suggestedExercise?: string;
    }>(interaction.output_text);

    if (parsed?.quote && parsed?.advice) {
      return Response.json(parsed);
    }

    return Response.json(
      { error: 'Impossible de générer la pensée quotidienne pour le moment.' },
      { status: 502 }
    );
  } catch (err) {
    console.error('Error in Netlify /api/daily-insight:', err);
    return Response.json(
      { error: 'Erreur temporaire lors de la génération de la pensée quotidienne.' },
      { status: 502 }
    );
  }
};
