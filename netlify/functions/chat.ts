import { GoogleGenAI, Type } from '@google/genai';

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
      const isFr = !language || language === 'fr';
      return Response.json({
        text: isFr
          ? `Bonjour${personName ? ` ${personName}` : ''} ! Je suis ${botName}. Je suis ici pour vous écouter et vous accompagner en toute bienveillance. Comment vous sentez-vous en ce moment ?`
          : `Hello${personName ? ` ${personName}` : ''}! I am ${botName}. I am here to listen and support you with kindness. How are you feeling right now?`,
        suggestions: isFr
          ? [
              'Je me sens stressé(e)',
              "J'ai besoin de me détendre",
              'Comment mieux dormir ?',
              'Un exercice de respiration',
            ]
          : [
              'I feel stressed',
              'I need to relax',
              'How to sleep better?',
              'A breathing exercise',
            ],
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    let contextPrompt = '';
    if (userMoodContext) {
      contextPrompt = `[Contexte émotionnel récent de l'utilisateur : Humeur ${userMoodContext.score}/10, Émotions ressenties: ${userMoodContext.emotions?.join(', ') || 'Non précisé'}. Note: "${userMoodContext.note || 'Aucune'}"]\n\n`;
    }

    const lastUserMsg = messages && messages.length > 0 ? messages[messages.length - 1].text : 'Bonjour';
    const identityPrompt = `[Ton petit nom choisi par l'utilisateur est : "${botName}".${personName ? ` L'utilisateur s'appelle "${personName}".` : ''} Présente-toi comme "${botName}" si besoin.]`;
    const fullPrompt = `${identityPrompt}\n${contextPrompt}[LANGUE OBLIGATOIRE : Réponds, écris tes suggestions et décris l'exercice recommandé EXCLUSIVEMENT en ${targetLang}.]\nMessage de l'utilisateur: "${lastUserMsg}"\n\nRéponds de façon chaleureuse et concise (maximum 3 paragraphes courts), puis fournis 3 à 4 suggestions de questions ou actions simples sous forme d'un objet JSON valide.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: fullPrompt,
      config: {
        systemInstruction: ASSISTANT_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: "Le message d'accompagnement et d'écoute bienveillante pour l'utilisateur.",
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: '3 à 4 courtes suggestions de relance ou questions pratiques.',
            },
            recommendedExercise: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: 'breathing, meditation, journal, or challenge' },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
              },
            },
          },
          required: ['text', 'suggestions'],
        },
      },
    });

    if (response.text) {
      return Response.json(JSON.parse(response.text));
    }

    return Response.json({
      text: "Je vous écoute. Prenez une grande respiration... Que souhaitez-vous partager aujourd'hui ?",
      suggestions: ['Je souhaite réduire mon stress', 'Propose-moi un exercice', "J'ai besoin de parler"],
    });
  } catch (error) {
    console.error('Error in Netlify /api/chat:', error);
    return Response.json(
      {
        error: 'Erreur lors de la génération de la réponse.',
        text: "Je suis désolé, j'ai rencontré une petite difficulté. Je reste à vos côtés. Souhaitez-vous essayer un exercice de respiration en attendant ?",
        suggestions: ['Faire 4-7-8 respiration', 'Voir la liste des secours', 'Réessayer'],
      },
      { status: 500 }
    );
  }
};
