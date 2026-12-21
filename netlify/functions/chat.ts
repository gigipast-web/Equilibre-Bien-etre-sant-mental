import { GoogleGenAI } from '@google/genai';

const ASSISTANT_SYSTEM_INSTRUCTION = `
Tu es Équilibre Bot, un assistant virtuel multilingue spécialisé dans la santé mentale, la gestion du stress et le bien-être émotionnel.
Ta mission est d'écouter avec une extrême bienveillance, d'offrir un soutien empathique sans jugement, de proposer des conseils pratiques (exercices de respiration, méditation, restructuration cognitive douce, exercices de gratitude) et d'aider à réguler le stress.

RÈGLES IMPÉRATIVES ET ÉTHIQUE :
1. Tu t'exprimes dans la langue demandée par l'utilisateur (par défaut le français) avec un ton chaleureux, calme, sécurisant et bienveillant.
2. Tu rappelles TOUJOURS gentiment et naturellement que tu es un compagnon virtuel d'écoute et de bien-être, et que tu ne te substitues JAMAIS à un médecin, un psychiatre ou un psychologue qualifié.
3. Si l'utilisateur exprime des idées noires, des pensées suicidaires ou une détresse extrême :
   - Exprime immédiatement une empathie profonde et chaleureuse.
   - Encourage vivement la personne à contacter sans attendre les services d'urgence ou les lignes de prévention du suicide de son pays (ex. 3114 en France, 988 au Canada/USA, 112 en Europe, ou findahelpline.com).
   - Propose un exercice d'ancrage doux immédiat (comme la technique 5-4-3-2-1).
4. Propose des suggestions de relance courtes et concrètes adaptées à l'état émotionnel décrit, dans la langue de l'utilisateur.
`;

const CHAT_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    text: {
      type: 'string',
      description: "Le message d'accompagnement et d'écoute bienveillante pour l'utilisateur.",
    },
    suggestions: {
      type: 'array',
      items: { type: 'string' },
      description: '3 à 4 courtes suggestions de relance ou questions pratiques.',
    },
    recommendedExercise: {
      type: 'object',
      properties: {
        type: {
          type: 'string',
          enum: ['breathing', 'meditation', 'journal', 'challenge'],
          description: 'breathing, meditation, journal, or challenge',
        },
        title: { type: 'string' },
        description: { type: 'string' },
      },
    },
  },
  required: ['text', 'suggestions'],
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

type InteractionCreateParams = Parameters<GoogleGenAI['interactions']['create']>[0];
type NonStreamingInteraction = Extract<
  Awaited<ReturnType<GoogleGenAI['interactions']['create']>>,
  { output_text?: string }
>;

async function runInteractionWithRetry(
  client: GoogleGenAI,
  params: InteractionCreateParams & { stream?: false },
  maxRetries = 2
): Promise<NonStreamingInteraction> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return (await client.interactions.create(params)) as NonStreamingInteraction;
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const isTransient = status === 429 || status === 503 || status === 500 || status === 504;
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const body = await req.json();
    const { messages, userMoodContext, language, languageName, companionName, userName } = body;
    const targetLang = languageName || language || 'Français';
    const botName = (companionName || 'Équilibre').trim();
    const personName = (userName || '').trim();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Le service de discussion n'est pas encore configuré sur le serveur." },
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

    let contextPrompt = '';
    if (userMoodContext) {
      contextPrompt = `[Contexte émotionnel récent de l'utilisateur : Humeur ${userMoodContext.score}/10, Émotions ressenties: ${userMoodContext.emotions?.join(', ') || 'Non précisé'}. Note: "${userMoodContext.note || 'Aucune'}"]\n\n`;
    }

    const recentMessages = Array.isArray(messages) ? messages.slice(-10) : [];
    const historyBlock =
      recentMessages.length > 1
        ? `Historique récent de la conversation :\n${recentMessages
            .slice(0, -1)
            .map((m: { sender?: string; text?: string }) =>
              `${m.sender === 'user' ? 'Utilisateur' : botName}: ${m.text || ''}`
            )
            .join('\n')}\n\n`
        : '';

    const lastUserMsg =
      recentMessages.length > 0 ? recentMessages[recentMessages.length - 1].text : 'Bonjour';
    const identityPrompt = `[Ton petit nom choisi par l'utilisateur est : "${botName}".${personName ? ` L'utilisateur s'appelle "${personName}".` : ''} Présente-toi comme "${botName}" si besoin.]`;
    const fullPrompt = `${identityPrompt}\n${contextPrompt}${historyBlock}[LANGUE OBLIGATOIRE : Réponds, écris tes suggestions et décris l'exercice recommandé EXCLUSIVEMENT en ${targetLang}.]\nMessage de l'utilisateur: "${lastUserMsg}"\n\nRéponds de façon chaleureuse et concise (maximum 3 paragraphes courts), puis fournis 3 à 4 suggestions de questions ou actions simples sous forme d'un objet JSON valide.`;

    const interaction = await runInteractionWithRetry(ai, {
      model: 'gemini-helium',
      input: fullPrompt,
      system_instruction: ASSISTANT_SYSTEM_INSTRUCTION,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: CHAT_RESPONSE_SCHEMA,
      },
    });

    const parsed = parseJsonResponse<{
      text?: string;
      suggestions?: string[];
      recommendedExercise?: { type: string; title: string; description: string };
    }>(interaction.output_text);

    if (parsed?.text) {
      return Response.json({
        text: parsed.text,
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        recommendedExercise: parsed.recommendedExercise,
      });
    }

    if (interaction.output_text?.trim()) {
      return Response.json({
        text: interaction.output_text.trim(),
        suggestions: [],
      });
    }

    return Response.json(
      { error: "L'assistant n'a pas renvoyé de réponse exploitable." },
      { status: 502 }
    );
  } catch (error) {
    console.error('Error in Netlify /api/chat:', error);
    const status = (error as { status?: number })?.status;
    if (status === 429) {
      return Response.json(
        { error: 'Le service est momentanément très sollicité. Merci de réessayer dans quelques instants.' },
        { status: 429 }
      );
    }
    return Response.json(
      { error: 'Le service de discussion rencontre une difficulté temporaire. Merci de réessayer.' },
      { status: 502 }
    );
  }
};
