import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import express from 'express';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini clients
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
let liveAi: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  liveAi = new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// System instruction for Équilibre Mental Health AI Assistant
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

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasGeminiKey: !!apiKey });
});

// AI Chat Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, userMoodContext, language, languageName, companionName, userName } = req.body;
    const targetLang = languageName || language || 'Français';
    const botName = (companionName || 'Équilibre').trim();
    const personName = (userName || '').trim();

    if (!ai) {
      // Fallback if API key is not yet configured
      const isFr = !language || language === 'fr';
      return res.json({
        text: isFr
          ? `Bonjour${personName ? ` ${personName}` : ''} ! Je suis ${botName}. Je suis ici pour vous écouter et vous accompagner en toute bienveillance. Comment vous sentez-vous en ce moment ?`
          : `Hello${personName ? ` ${personName}` : ''}! I am ${botName}. I am here to listen and support you with kindness. How are you feeling right now?`,
        suggestions: isFr
          ? [
              "Je me sens stressé(e)",
              "J'ai besoin de me détendre",
              "Comment mieux dormir ?",
              "Un exercice de respiration"
            ]
          : [
              "I feel stressed",
              "I need to relax",
              "How to sleep better?",
              "A breathing exercise"
            ]
      });
    }

    let contextPrompt = '';
    if (userMoodContext) {
      contextPrompt = `[Contexte émotionnel récent de l'utilisateur : Humeur ${userMoodContext.score}/10, Émotions ressenties: ${userMoodContext.emotions?.join(', ') || 'Non précisé'}. Note: "${userMoodContext.note || 'Aucune'}"]\n\n`;
    }

    // Format prompt with history
    const lastUserMsg = messages && messages.length > 0 ? messages[messages.length - 1].text : "Bonjour";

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
              description: 'Le message d\'accompagnement et d\'écoute bienveillante pour l\'utilisateur.',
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

    const resultText = response.text;
    if (resultText) {
      const parsed = JSON.parse(resultText);
      return res.json(parsed);
    } else {
      return res.json({
        text: "Je vous écoute. Prenez une grande respiration... Que souhaitez-vous partager aujourd'hui ?",
        suggestions: ["Je souhaite réduire mon stress", "Propose-moi un exercice", "J'ai besoin de parler"]
      });
    }
  } catch (error) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({
      error: 'Erreur lors de la génération de la réponse.',
      text: "Je suis désolé, j'ai rencontré une petite difficulté. Je reste à vos côtés. Souhaitez-vous essayer un exercice de respiration en attendant ?",
      suggestions: ["Faire 4-7-8 respiration", "Voir la liste des secours", "Réessayer"]
    });
  }
});

// AI Personal Suggestion / Daily Insight Endpoint
app.post('/api/daily-insight', async (req, res) => {
  try {
    const { moodLogs, recentNote, language, languageName } = req.body;
    const targetLang = languageName || language || 'Français';

    if (!ai) {
      return res.json({
        quote: "Chaque respiration est un nouveau départ.",
        advice: "Accordez-vous 5 minutes aujourd'hui pour écouter vos besoins sans jugement.",
        suggestedExercise: "Respiration Cohérence Cardiaque (5 min)"
      });
    }

    const prompt = `[LANGUE OBLIGATOIRE : ${targetLang}] Voici l'historique récent de suivi de l'utilisateur : ${JSON.stringify(moodLogs || [])}. Note récente: "${recentNote || ''}".
Génère une courte pensée inspirante personnalisée, un conseil bienveillant de gestion du stress, et un exercice adapté dans la langue ${targetLang}. Réponds exclusivement en JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: ASSISTANT_SYSTEM_INSTRUCTION,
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
      return res.json(JSON.parse(response.text));
    } else {
      return res.json({
        quote: "L'apaisement commence par la douceur envers soi-même.",
        advice: "Prenez quelques minutes pour observer votre respiration sans chercher à la modifier.",
        suggestedExercise: "Exercice d'ancrage 5-4-3-2-1"
      });
    }
  } catch (err) {
    console.error('Error in /api/daily-insight:', err);
    res.json({
      quote: "Prenez soin de vous à votre propre rythme.",
      advice: "Une courte pause peut transformer votre journée.",
      suggestedExercise: "Respiration apaisante"
    });
  }
});

// Serve frontend with Vite middleware or static files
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

  const httpServer = http.createServer(app);

  // Live Voice Companion WebSocket Bridge
  const wss = new WebSocketServer({ server: httpServer, path: '/live' });

  wss.on('connection', async (clientWs, req) => {
    const reqUrl = new URL(req.url || '/live', 'http://localhost');
    const companionName = (reqUrl.searchParams.get('companionName') || 'Équilibre').trim();
    const userName = (reqUrl.searchParams.get('userName') || '').trim();
    const targetLang = (reqUrl.searchParams.get('languageName') || reqUrl.searchParams.get('language') || 'Français').trim();
    const voiceName = (reqUrl.searchParams.get('voiceName') || 'Zephyr').trim();
    const moodScore = reqUrl.searchParams.get('moodScore') || '';

    if (!liveAi) {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: "La clé API Gemini n'est pas configurée côté serveur." }));
        clientWs.close();
      }
      return;
    }

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosed = false;

    const liveSystemInstruction = `${ASSISTANT_SYSTEM_INSTRUCTION}

PERSONNALITÉ VOCALE EN DIRECT :
- Ton petit nom choisi par l'utilisateur est : "${companionName}". Utilise ce nom naturellement pour te présenter et garde une voix chaleureuse, douce, humaine et concise (phrases courtes adaptées à l'oral).
${userName ? `- L'utilisateur s'appelle "${userName}".` : ''}
${moodScore ? `- Son dernier score d'humeur enregistré est ${moodScore}/10.` : ''}
- LANGUE OBLIGATOIRE : Parle exclusivement en ${targetLang}.`;

    try {
      session = await liveAi.live.connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: liveSystemInstruction,
        },
        callbacks: {
          onopen: () => {
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ ready: true }));
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (isClosed || clientWs.readyState !== WebSocket.OPEN) return;
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              clientWs.send(JSON.stringify({ inputTranscript: content.inputTranscription.text }));
            }
            if (content?.outputTranscription?.text) {
              clientWs.send(JSON.stringify({ outputTranscript: content.outputTranscription.text }));
            }
            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
              }
            }
            if (content?.turnComplete) {
              clientWs.send(JSON.stringify({ turnComplete: true }));
            }
            if (content?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
          onerror: (err: unknown) => {
            console.error('Gemini Live error:', err);
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ error: 'Erreur de connexion avec la session vocale.' }));
            }
          },
          onclose: () => {
            if (!isClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.close();
            }
          },
        },
      });
    } catch (err) {
      console.error('Failed to connect Gemini Live:', err);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: 'Impossible de démarrer le compagnon vocal en direct.' }));
        clientWs.close();
      }
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session || isClosed) return;
      try {
        const data = JSON.parse(raw.toString());
        if (data.audio) {
          session.sendRealtimeInput({
            audio: { data: data.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (data.text) {
          session.sendRealtimeInput({ text: String(data.text) });
        }
      } catch (e) {
        console.error('Invalid live client message:', e);
      }
    });

    clientWs.on('close', () => {
      isClosed = true;
      try {
        session?.close();
      } catch {
        // ignore close errors
      }
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server Équilibre running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
