import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import crypto from 'crypto';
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

const ALLOWED_PLAY_PRODUCT_IDS = new Set(['equilibre_pro_monthly', 'equilibre_pro_yearly']);
const DEFAULT_PLAY_PACKAGE_NAME = 'com.lescapadedejos.equilibre';

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function fetchGooglePlayAccessToken(creds: {
  client_email: string;
  private_key: string;
}): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = toBase64Url(
    JSON.stringify({
      iss: creds.client_email,
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = toBase64Url(signer.sign(creds.private_key));
  const assertion = `${unsigned}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!tokenRes.ok) {
    throw new Error('Failed to obtain Google OAuth access token');
  }
  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    throw new Error('Missing access token');
  }
  return tokenData.access_token;
}

// API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: !!apiKey,
    liveVoiceSupported: true,
    playVerificationConfigured: !!process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON,
  });
});

// Google Play Subscription Server-Side Verification
app.post('/api/verify-play-subscription', async (req, res) => {
  try {
    const purchaseToken =
      typeof req.body?.purchaseToken === 'string' ? req.body.purchaseToken.trim() : '';
    const productId = typeof req.body?.productId === 'string' ? req.body.productId.trim() : '';

    if (!purchaseToken || purchaseToken.length > 4096 || !ALLOWED_PLAY_PRODUCT_IDS.has(productId)) {
      return res.status(400).json({
        verified: false,
        active: false,
        error: 'Paramètres de vérification invalides.',
      });
    }

    const rawCreds = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON;
    if (!rawCreds) {
      return res.json({
        configured: false,
        verified: false,
        active: false,
        message: 'La vérification serveur Google Play n’est pas encore configurée.',
      });
    }

    const creds = JSON.parse(rawCreds) as { client_email: string; private_key: string };
    const packageName = (process.env.GOOGLE_PLAY_PACKAGE_NAME || DEFAULT_PLAY_PACKAGE_NAME).trim();
    const accessToken = await fetchGooglePlayAccessToken(creds);

    const apiUrl = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
      packageName
    )}/purchases/subscriptionsv2/tokens/${encodeURIComponent(purchaseToken)}`;

    const verifyRes = await fetch(apiUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!verifyRes.ok) {
      return res.status(402).json({
        configured: true,
        verified: false,
        active: false,
        error: 'Abonnement introuvable ou invalide.',
      });
    }

    const subData = (await verifyRes.json()) as {
      subscriptionState?: string;
      lineItems?: Array<{ productId?: string; expiryTime?: string }>;
    };

    const matchingItem = subData.lineItems?.find((item) => item.productId === productId);
    const expiryMs = matchingItem?.expiryTime ? Date.parse(matchingItem.expiryTime) : 0;
    const state = subData.subscriptionState || '';
    const isActiveState =
      state === 'SUBSCRIPTION_STATE_ACTIVE' || state === 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD';
    const active = Boolean(matchingItem && isActiveState && expiryMs > Date.now());

    return res.json({
      configured: true,
      verified: true,
      active,
      productId,
      subscriptionState: state,
      expiryTime: matchingItem?.expiryTime || null,
    });
  } catch (err) {
    console.error('Play verification error:', err instanceof Error ? err.message : 'unknown');
    return res.status(500).json({
      configured: true,
      verified: false,
      active: false,
      error: 'Erreur lors de la vérification serveur.',
    });
  }
});

// AI Chat Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, userMoodContext, language, languageName, companionName, userName } = req.body;
    const targetLang = languageName || language || 'Français';
    const botName = (companionName || 'Équilibre').trim();
    const personName = (userName || '').trim();

    if (!ai) {
      return res.status(503).json({
        error: "Le service de discussion n'est pas encore configuré sur le serveur.",
      });
    }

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
      return res.json({
        text: parsed.text,
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        recommendedExercise: parsed.recommendedExercise,
      });
    }

    if (interaction.output_text?.trim()) {
      return res.json({
        text: interaction.output_text.trim(),
        suggestions: [],
      });
    }

    return res.status(502).json({
      error: "L'assistant n'a pas renvoyé de réponse exploitable.",
    });
  } catch (error) {
    console.error('Error in /api/chat:', error);
    const status = (error as { status?: number })?.status;
    if (status === 429) {
      return res.status(429).json({
        error: "Le service est momentanément très sollicité. Merci de réessayer dans quelques instants.",
      });
    }
    if (status === 403 || status === 401) {
      return res.status(status).json({
        error: "Erreur d'authentification du service IA côté serveur.",
      });
    }
    res.status(502).json({
      error: "Le service de discussion rencontre une difficulté temporaire. Merci de réessayer.",
    });
  }
});

// AI Personal Suggestion / Daily Insight Endpoint
app.post('/api/daily-insight', async (req, res) => {
  try {
    const { moodLogs, recentNote, language, languageName } = req.body;
    const targetLang = languageName || language || 'Français';

    if (!ai) {
      return res.status(503).json({
        error: "Le service d'inspiration quotidienne n'est pas encore configuré sur le serveur.",
      });
    }

    const prompt = `[LANGUE OBLIGATOIRE : ${targetLang}] Voici l'historique récent de suivi de l'utilisateur : ${JSON.stringify(moodLogs || [])}. Note récente: "${recentNote || ''}".
Génère une courte pensée inspirante personnalisée, un conseil bienveillant de gestion du stress, et un exercice adapté dans la langue ${targetLang}. Réponds exclusivement en JSON.`;

    const interaction = await runInteractionWithRetry(ai, {
      model: 'gemini-helium',
      input: prompt,
      system_instruction: ASSISTANT_SYSTEM_INSTRUCTION,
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
      return res.json(parsed);
    }

    return res.status(502).json({
      error: "Impossible de générer la pensée quotidienne pour le moment.",
    });
  } catch (err) {
    console.error('Error in /api/daily-insight:', err);
    res.status(502).json({
      error: "Erreur temporaire lors de la génération de la pensée quotidienne.",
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
