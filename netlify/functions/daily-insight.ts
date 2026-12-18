import { GoogleGenAI, Type } from '@google/genai';

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const { moodLogs, recentNote, language, languageName } = await req.json();
    const targetLang = languageName || language || 'Français';
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json({
        quote: 'Chaque respiration est un nouveau départ.',
        advice: "Accordez-vous 5 minutes aujourd'hui pour écouter vos besoins sans jugement.",
        suggestedExercise: 'Respiration Cohérence Cardiaque (5 min)',
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `[LANGUE OBLIGATOIRE : ${targetLang}] Voici l'historique récent de suivi de l'utilisateur : ${JSON.stringify(moodLogs || [])}. Note récente: "${recentNote || ''}".
Génère une courte pensée inspirante personnalisée, un conseil bienveillant de gestion du stress, et un exercice adapté dans la langue ${targetLang}. Réponds exclusivement en JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            quote: { type: Type.STRING },
            advice: { type: Type.STRING },
            suggestedExercise: { type: Type.STRING },
          },
          required: ['quote', 'advice', 'suggestedExercise'],
        },
      },
    });

    if (response.text) {
      return Response.json(JSON.parse(response.text));
    }

    return Response.json({
      quote: "L'apaisement commence par la douceur envers soi-même.",
      advice: 'Prenez quelques minutes pour observer votre respiration sans chercher à la modifier.',
      suggestedExercise: "Exercice d'ancrage 5-4-3-2-1",
    });
  } catch (err) {
    console.error('Error in Netlify /api/daily-insight:', err);
    return Response.json({
      quote: 'Prenez soin de vous à votre propre rythme.',
      advice: 'Une courte pause peut transformer votre journée.',
      suggestedExercise: 'Respiration apaisante',
    });
  }
};
