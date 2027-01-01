import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Bot, Send, User, RefreshCw, Wind, Mic, MicOff, PhoneCall, PhoneOff, Pencil, Check, Volume2, Crown, Lock } from 'lucide-react';
import { ChatMessage, MoodLog, ActiveTab, UserProfile } from '../../types';
import { COMPANION_VOICES } from '../../data/initialData';
import { getLanguageMeta, TranslationStrings } from '../../i18n/translations';
import { base64Pcm16ToAudioBuffer, float32ToPcm16Base64 } from '../../utils/livePcm';

interface AssistantScreenProps {
  latestMoodLog?: MoodLog;
  userProfile: UserProfile;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenEmergency: () => void;
  onOpenSubscription: () => void;
  liveVoiceSupported?: boolean;
  t: TranslationStrings;
  language: string;
}

const FREE_DAILY_MESSAGES = 5;
const CHAT_QUOTA_KEY = 'equilibre_chat_quota';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readTodayChatCount(): number {
  try {
    const raw = localStorage.getItem(CHAT_QUOTA_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.date === getTodayKey() && typeof parsed.count === 'number' && parsed.count >= 0) {
      return Math.floor(parsed.count);
    }
    return 0;
  } catch {
    return 0;
  }
}

function saveTodayChatCount(count: number): void {
  try {
    localStorage.setItem(CHAT_QUOTA_KEY, JSON.stringify({ date: getTodayKey(), count }));
  } catch {
    // ignore storage errors
  }
}

const QUICK_PROMPTS = [
  "Je me sens débordé(e) par le stress",
  "Propose-moi un exercice de respiration",
  "Comment mieux gérer l'anxiété du soir ?",
  "J'ai besoin de reformuler une pensée négative",
  "Comment retrouver de l'énergie ?",
];

export const AssistantScreen: React.FC<AssistantScreenProps> = ({
  latestMoodLog,
  userProfile,
  onUpdateProfile,
  setActiveTab,
  onOpenEmergency,
  onOpenSubscription,
  liveVoiceSupported = true,
  t,
  language,
}) => {
  const companionName = (userProfile.companionName || 'Équilibre').trim();
  const companionVoice = userProfile.companionVoice || 'Zephyr';
  const isPremium = Boolean(userProfile.isPremium);
  const [dailyCount, setDailyCount] = useState<number>(() => readTodayChatCount());
  const freeRemaining = Math.max(0, FREE_DAILY_MESSAGES - dailyCount);
  const isQuotaReached = !isPremium && freeRemaining === 0;

  const buildWelcomeMessage = useCallback(
    (name: string) =>
      language === 'fr'
        ? `Bonjour${userProfile.name ? ` ${userProfile.name}` : ''} ! Je suis ${name}, votre compagnon virtuel d'écoute et de bien-être. Vous pouvez m'écrire ou me parler en direct avec le micro. Comment vous sentez-vous en ce moment ?`
        : t.assistantWelcome,
    [language, t.assistantWelcome, userProfile.name]
  );

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: buildWelcomeMessage(companionName),
      timestamp: Date.now(),
      suggestions:
        language === 'fr'
          ? [
              "Je me sens stressé(e)",
              "J'ai besoin de me détendre",
              "Propose-moi un exercice",
              "Comment mieux dormir ?",
            ]
          : [
              "I feel stressed",
              "I need to relax",
              "Suggest an exercise",
              "How can I sleep better?",
            ],
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Inline companion nickname editing
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftCompanionName, setDraftCompanionName] = useState(companionName);

  // Live Voice Call State
  const [liveStatus, setLiveStatus] = useState<'idle' | 'connecting' | 'listening' | 'speaking'>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveUserTranscript, setLiveUserTranscript] = useState('');
  const [liveBotTranscript, setLiveBotTranscript] = useState('');

  // Refs for callbacks & audio cleanup (prevent stale closures)
  const wsRef = useRef<WebSocket | null>(null);
  const isMutedRef = useRef(false);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const userTranscriptAccRef = useRef('');
  const botTranscriptAccRef = useRef('');

  useEffect(() => {
    setDraftCompanionName(companionName);
  }, [companionName]);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{ ...prev[0], text: buildWelcomeMessage(companionName) }]
        : prev
    );
  }, [buildWelcomeMessage, companionName]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, liveUserTranscript, liveBotTranscript]);

  const stopPlaybackQueue = useCallback(() => {
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // ignore already stopped
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  }, []);

  const stopLiveCall = useCallback(() => {
    // Flush any remaining live transcript into chat history
    const finalUser = userTranscriptAccRef.current.trim();
    const finalBot = botTranscriptAccRef.current.trim();
    if (finalUser || finalBot) {
      setMessages((prev) => {
        const next = [...prev];
        if (finalUser) {
          next.push({
            id: `${Date.now()}-live-u`,
            sender: 'user',
            text: `🎙️ ${finalUser}`,
            timestamp: Date.now(),
          });
        }
        if (finalBot) {
          next.push({
            id: `${Date.now() + 1}-live-a`,
            sender: 'assistant',
            text: finalBot,
            timestamp: Date.now(),
          });
        }
        return next;
      });
    }
    userTranscriptAccRef.current = '';
    botTranscriptAccRef.current = '';
    setLiveUserTranscript('');
    setLiveBotTranscript('');

    if (processorRef.current) {
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }

    stopPlaybackQueue();

    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }

    isMutedRef.current = false;
    setIsMuted(false);
    setLiveStatus('idle');
  }, [stopPlaybackQueue]);

  useEffect(() => {
    return () => {
      stopLiveCall();
    };
  }, [stopLiveCall]);

  const scheduleAudioPlayback = useCallback((base64Audio: string) => {
    const outCtx = outputAudioCtxRef.current;
    if (!outCtx) return;

    if (outCtx.state === 'suspended') {
      outCtx.resume().catch(() => {});
    }

    const buffer = base64Pcm16ToAudioBuffer(outCtx, base64Audio, 24000);
    const source = outCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(outCtx.destination);

    const now = outCtx.currentTime;
    const startTime = Math.max(now + 0.02, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;

    activeSourcesRef.current.add(source);
    setLiveStatus('speaking');

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0 && wsRef.current?.readyState === WebSocket.OPEN) {
        setLiveStatus('listening');
      }
    };
  }, []);

  const startLiveCall = async () => {
    if (liveStatus !== 'idle') {
      stopLiveCall();
      return;
    }

    if (!liveVoiceSupported) {
      setLiveError(t.liveVoiceUnavailable);
      return;
    }

    setLiveError(null);
    setLiveStatus('connecting');
    userTranscriptAccRef.current = '';
    botTranscriptAccRef.current = '';
    setLiveUserTranscript('');
    setLiveBotTranscript('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = 0;

      const langMeta = getLanguageMeta(language);
      const wsProtocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const params = new URLSearchParams({
        companionName,
        userName: userProfile.name || '',
        language,
        languageName: `${langMeta.name} (${langMeta.frenchName})`,
        voiceName: companionVoice,
        moodScore: latestMoodLog ? String(latestMoodLog.score) : '',
      });

      const ws = new WebSocket(`${wsProtocol}://${window.location.host}/live?${params.toString()}`);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);

          if (msg.error) {
            setLiveError(msg.error);
            stopLiveCall();
            return;
          }

          if (msg.ready) {
            setLiveStatus('listening');
            // Ask companion to greet warmly by its nickname when call starts
            const greetingTrigger =
              language === 'fr'
                ? `Dis bonjour chaleureusement en te présentant brièvement avec ton petit nom (${companionName}) et demande comment ça va aujourd'hui.`
                : `Greet the user warmly in ${langMeta.name}, briefly introduce yourself as ${companionName}, and ask how they are feeling today.`;
            ws.send(JSON.stringify({ text: greetingTrigger }));
          }

          if (msg.inputTranscript) {
            userTranscriptAccRef.current += msg.inputTranscript;
            setLiveUserTranscript(userTranscriptAccRef.current);
          }

          if (msg.outputTranscript) {
            botTranscriptAccRef.current += msg.outputTranscript;
            setLiveBotTranscript(botTranscriptAccRef.current);
          }

          if (msg.audio) {
            scheduleAudioPlayback(msg.audio);
          }

          if (msg.interrupted) {
            stopPlaybackQueue();
            setLiveStatus('listening');
          }

          if (msg.turnComplete) {
            const uText = userTranscriptAccRef.current.trim();
            const bText = botTranscriptAccRef.current.trim();
            if (uText || bText) {
              setMessages((prev) => {
                const next = [...prev];
                if (uText) {
                  next.push({
                    id: `${Date.now()}-u`,
                    sender: 'user',
                    text: `🎙️ ${uText}`,
                    timestamp: Date.now(),
                  });
                }
                if (bText) {
                  next.push({
                    id: `${Date.now() + 1}-a`,
                    sender: 'assistant',
                    text: bText,
                    timestamp: Date.now(),
                  });
                }
                return next;
              });
            }
            userTranscriptAccRef.current = '';
            botTranscriptAccRef.current = '';
            setLiveUserTranscript('');
            setLiveBotTranscript('');
          }
        } catch (err) {
          console.error('Error parsing live message:', err);
        }
      };

      ws.onerror = () => {
        setLiveError("Impossible d'établir la connexion vocale en direct.");
        stopLiveCall();
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          stopLiveCall();
        }
      };

      // Capture microphone 16kHz PCM audio frames
      const source = inputCtx.createMediaStreamSource(stream);
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      source.connect(processor);
      processor.connect(inputCtx.destination);

      processor.onaudioprocess = (e) => {
        if (isMutedRef.current) return;
        const activeWs = wsRef.current;
        if (!activeWs || activeWs.readyState !== WebSocket.OPEN) return;

        const channelData = e.inputBuffer.getChannelData(0);
        const base64Audio = float32ToPcm16Base64(channelData);
        activeWs.send(JSON.stringify({ audio: base64Audio }));
      };
    } catch (err) {
      console.error('Mic error:', err);
      setLiveError("Accès au microphone refusé ou indisponible. Vérifiez les autorisations de votre navigateur.");
      stopLiveCall();
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleSaveCompanionName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftCompanionName.trim() || 'Équilibre';
    onUpdateProfile({ companionName: cleaned });
    setIsEditingName(false);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    if (!isPremium && readTodayChatCount() >= FREE_DAILY_MESSAGES) {
      setDailyCount(readTodayChatCount());
      return;
    }

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: text.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLiveError(null);
    setLoading(true);

    try {
      const langMeta = getLanguageMeta(language);
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          userMoodContext: latestMoodLog,
          language,
          languageName: `${langMeta.name} (${langMeta.frenchName})`,
          companionName,
          userName: userProfile.name,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.text) {
        throw new Error(data.error || 'Réponse indisponible pour le moment.');
      }

      if (!isPremium) {
        const nextCount = readTodayChatCount() + 1;
        saveTodayChatCount(nextCount);
        setDailyCount(nextCount);
      }

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: data.text,
        timestamp: Date.now(),
        suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
        recommendedExercise: data.recommendedExercise,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errorText =
        err instanceof Error && err.message
          ? err.message
          : 'Connexion momentanément indisponible. Merci de réessayer.';
      setLiveError(errorText);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] pb-16 animate-fade-in">
      {/* Companion Header with Editable Nickname + Live Call Button */}
      <div className="p-4 bg-white/92 backdrop-blur-md rounded-[28px] border border-white shadow-2xs mb-3 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2.5 bg-gradient-to-tr from-[#0369A1] to-indigo-700 text-white rounded-2xl shadow-xs shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            {isEditingName ? (
              <form onSubmit={handleSaveCompanionName} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={draftCompanionName}
                  onChange={(e) => setDraftCompanionName(e.target.value)}
                  maxLength={32}
                  autoFocus
                  placeholder={t.companionNicknamePlaceholder}
                  className="text-xs font-semibold px-2.5 py-1 rounded-xl border border-[#0369A1] bg-white text-slate-950 w-36 focus:outline-none"
                />
                <button
                  type="submit"
                  className="p-1.5 bg-[#0369A1] text-white rounded-xl hover:bg-sky-800 cursor-pointer"
                  title="Valider"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-1.5">
                <h2 className="font-bold text-slate-950 text-sm font-serif truncate">
                  {companionName}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsEditingName(true)}
                  className="p-1 text-slate-600 hover:text-[#0369A1] rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                  title={t.renameCompanion}
                >
                  <Pencil className="w-3 h-3" />
                </button>
              </div>
            )}
            <p className="text-[11px] text-[#2d5210] font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#65A30D] animate-pulse" />
              <span>{t.assistantStatus}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={startLiveCall}
            title={!liveVoiceSupported ? t.liveVoiceUnavailable : undefined}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
              liveStatus !== 'idle'
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : !liveVoiceSupported
                ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                : 'bg-[#0369A1] hover:bg-sky-800 text-white'
            }`}
          >
            {liveStatus !== 'idle' ? (
              <>
                <PhoneOff className="w-3.5 h-3.5" />
                <span>{t.liveCallStop}</span>
              </>
            ) : (
              <>
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{t.liveCallStart}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              setMessages([
                {
                  id: 'welcome',
                  sender: 'assistant',
                  text: buildWelcomeMessage(companionName),
                  timestamp: Date.now(),
                  suggestions: QUICK_PROMPTS.slice(0, 3),
                },
              ])
            }
            className="p-2 text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 cursor-pointer transition-colors"
            title="Réinitialiser la discussion"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Voice Companion Panel */}
      {liveStatus !== 'idle' && (
        <div className="mb-3 p-5 rounded-[28px] bg-gradient-to-br from-[#0C4A6E] via-[#0369A1] to-[#1E40AF] text-white shadow-lg space-y-4 shrink-0 border border-white/15">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                  liveStatus === 'speaking'
                    ? 'bg-white/25 border-[#8BC34A] scale-110 shadow-lg shadow-[#8BC34A]/30'
                    : liveStatus === 'listening'
                    ? 'bg-white/15 border-sky-200 animate-pulse'
                    : 'bg-white/10 border-white/30'
                }`}
              >
                {liveStatus === 'speaking' ? (
                  <Volume2 className="w-6 h-6 text-white" />
                ) : (
                  <Mic className="w-6 h-6 text-white" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold font-serif">{companionName}</p>
                <p className="text-xs text-sky-100 font-medium">
                  {liveStatus === 'connecting' && t.liveConnecting}
                  {liveStatus === 'listening' && (isMuted ? t.liveMuted : t.liveListening)}
                  {liveStatus === 'speaking' && `${companionName} ${t.liveSpeaking}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMute}
                className={`p-2.5 rounded-2xl border transition-all cursor-pointer ${
                  isMuted
                    ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                    : 'bg-white/15 hover:bg-white/25 text-white border-white/25'
                }`}
                title={isMuted ? t.liveMicUnmute : t.liveMicMute}
              >
                {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={stopLiveCall}
                className="px-3.5 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <PhoneOff className="w-3.5 h-3.5" />
                <span>{t.liveCallStop}</span>
              </button>
            </div>
          </div>

          {/* Live Subtitles / Transcription */}
          {(liveUserTranscript || liveBotTranscript) && (
            <div className="space-y-1.5 bg-slate-950/25 rounded-2xl p-3 border border-white/10 text-xs">
              {liveUserTranscript && (
                <p className="text-sky-100">
                  <span className="font-bold text-white">{userProfile.name} :</span> {liveUserTranscript}
                </p>
              )}
              {liveBotTranscript && (
                <p className="text-white font-serif">
                  <span className="font-bold text-[#8BC34A] font-sans">{companionName} :</span> {liveBotTranscript}
                </p>
              )}
            </div>
          )}

          {/* Voice Selector */}
          <div className="flex items-center justify-between gap-2 text-[11px] text-sky-100 pt-1 border-t border-white/15">
            <span>Voix :</span>
            <select
              value={companionVoice}
              onChange={(e) => onUpdateProfile({ companionVoice: e.target.value })}
              className="bg-white/15 border border-white/25 text-white rounded-xl px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer"
            >
              {COMPANION_VOICES.map((v) => (
                <option key={v.id} value={v.id} className="text-slate-900">
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {liveError && (
        <div className="mb-3 px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between shrink-0">
          <span>{liveError}</span>
          <button onClick={() => setLiveError(null)} className="font-bold underline ml-2 cursor-pointer">
            OK
          </button>
        </div>
      )}

      {/* Medical Disclaimer Banner */}
      <div className="px-4 py-2.5 bg-[#F3E8F6]/90 border border-[#DCC6E0] rounded-2xl text-[11px] text-purple-950 mb-3 flex items-center justify-between shrink-0">
        <p className="leading-tight font-medium">
          {t.assistantDisclaimer}
        </p>
        <button
          onClick={onOpenEmergency}
          className="text-rose-700 font-bold hover:underline shrink-0 ml-2"
        >
          {t.emergencyQuestion}
        </button>
      </div>

      {/* Messages Scrollable Area */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-end gap-2 max-w-[88%]">
              {msg.sender === 'assistant' && (
                <div className="w-7 h-7 rounded-full bg-[#0369A1] text-white flex items-center justify-center shrink-0 mb-1 text-xs shadow-2xs">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`p-4 rounded-3xl text-xs leading-relaxed shadow-2xs ${
                  msg.sender === 'user'
                    ? 'bg-slate-900 text-white rounded-br-none font-medium'
                    : 'bg-white/95 backdrop-blur-md border border-white text-slate-950 rounded-bl-none font-serif'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>

                {/* Recommended Exercise Box */}
                {msg.recommendedExercise && (
                  <div className="mt-3 p-3.5 bg-[#6EC6FF]/15 border border-[#6EC6FF]/35 rounded-2xl text-slate-900 space-y-2">
                    <span className="font-bold text-[#0369A1] text-[11px] flex items-center gap-1">
                      <Wind className="w-3.5 h-3.5 text-[#0369A1]" />
                      <span>Exercice recommandé : {msg.recommendedExercise.title}</span>
                    </span>
                    <p className="text-[11px] text-slate-800 font-sans">{msg.recommendedExercise.description}</p>
                    <button
                      onClick={() => setActiveTab('relaxation')}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                    >
                      Lancer cet exercice
                    </button>
                  </div>
                )}
              </div>

              {msg.sender === 'user' && (
                <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center shrink-0 mb-1 text-xs">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>

            {/* Suggestions Chips */}
            {msg.sender === 'assistant' && msg.suggestions && msg.suggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2 ml-9">
                {msg.suggestions.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(sug)}
                    className="text-[11px] bg-white/95 hover:bg-white border border-sky-200 text-[#0369A1] font-semibold px-3.5 py-1.5 rounded-full shadow-2xs transition-colors cursor-pointer"
                  >
                    ✨ {sug}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-800 font-semibold p-3.5 bg-white/90 backdrop-blur-md rounded-2xl w-fit border border-white animate-pulse">
            <Bot className="w-4 h-4 text-[#0369A1]" />
            <span>{companionName} réfléchit...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Free Daily Quota Counter / Upgrade Banner */}
      {!isPremium && !isQuotaReached && (
        <div className="mt-2 px-3 py-1 flex items-center justify-between text-[11px] font-semibold text-slate-700 shrink-0">
          <span>
            {freeRemaining}/{FREE_DAILY_MESSAGES} {t.assistantFreeRemaining}
          </span>
          <button
            type="button"
            onClick={onOpenSubscription}
            className="text-[#0369A1] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Crown className="w-3 h-3" />
            <span>{t.proBadge}</span>
          </button>
        </div>
      )}

      {/* Input Form or Upgrade Prompt when Free Limit Reached */}
      {isQuotaReached ? (
        <div className="mt-3 p-4 rounded-[28px] bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border border-white/15 shadow-md space-y-2.5 shrink-0">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-xl bg-amber-400/20 text-amber-300 shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold">{t.assistantFreeLimitTitle}</h4>
              <p className="text-[11px] text-slate-200 leading-relaxed mt-0.5">
                {t.assistantFreeLimitDesc}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSubscription}
            className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#6EC6FF] to-[#8BC34A] text-slate-950 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-95"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>{t.proUnlockBtn}</span>
          </button>
        </div>
      ) : (
        <div className="mt-2 pt-2 bg-white/92 backdrop-blur-md rounded-[28px] p-2 border border-white shadow-md shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={t.assistantPlaceholder}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 text-xs p-3 rounded-2xl bg-white focus:bg-white focus:outline-none border border-slate-200 text-slate-950 placeholder-slate-500 font-serif"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className={`p-3.5 rounded-2xl text-white font-bold transition-all cursor-pointer ${
                !input.trim() || loading
                  ? 'bg-slate-400 opacity-70'
                  : 'bg-slate-900 hover:bg-slate-800 shadow-sm'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
