import React, { useState, useEffect } from 'react';
import { Wind, Play, Pause, RotateCcw, Volume2, VolumeX, Lock, Crown } from 'lucide-react';
import { soundEngine } from '../../utils/audioSynth';
import { MEDITATION_TRACKS } from '../../data/initialData';
import { MeditationTrack } from '../../types';
import { TranslationStrings } from '../../i18n/translations';

interface RelaxationScreenProps {
  onAddMeditationMinutes: (minutes: number) => void;
  isPremiumUser: boolean;
  onOpenSubscription: () => void;
  t: TranslationStrings;
}

type BreathingTechnique = '478' | 'coherence' | 'box';

const BREATHING_PRESETS: Record<BreathingTechnique, { name: string; desc: string; inhale: number; hold1: number; exhale: number; hold2: number }> = {
  '478': { name: 'Respiration 4-7-8', desc: 'Idéal pour réduire l\'anxiété rapide et favoriser le sommeil', inhale: 4, hold1: 7, exhale: 8, hold2: 0 },
  'coherence': { name: 'Cohérence Cardiaque 365', desc: '5 sec d\'inspiration, 5 sec d\'expiration pour rééquilibrer le système nerveux', inhale: 5, hold1: 0, exhale: 5, hold2: 0 },
  'box': { name: 'Respiration Carrée', desc: '4 sec pour chaque phase. Utilisé pour restaurer la concentration sous pression', inhale: 4, hold1: 4, exhale: 4, hold2: 4 },
};

export const RelaxationScreen: React.FC<RelaxationScreenProps> = ({
  onAddMeditationMinutes,
  isPremiumUser,
  onOpenSubscription,
  t,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'breathing' | 'meditation' | 'sounds'>('breathing');

  // Breathing Visualizer State
  const [selectedTechnique, setSelectedTechnique] = useState<BreathingTechnique>('478');
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold1' | 'exhale' | 'hold2'>('inhale');
  const [breathTimer, setBreathTimer] = useState(4);
  const [completedCycles, setCompletedCycles] = useState(0);

  // Soundscapes State
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [soundVolume, setSoundVolume] = useState(0.5);

  // Meditation Player State
  const [activeMeditation, setActiveMeditation] = useState<MeditationTrack | null>(null);
  const [meditationPlaying, setMeditationPlaying] = useState(false);
  const [meditationTimeLeft, setMeditationTimeLeft] = useState(300);

  // Breathing Loop Timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (isBreathingActive) {
      const preset = BREATHING_PRESETS[selectedTechnique];
      interval = setInterval(() => {
        setBreathTimer((prev) => {
          if (prev <= 1) {
            // Transition to next phase
            if (breathPhase === 'inhale') {
              soundEngine.playBreathingChime(380, 1.5);
              if (preset.hold1 > 0) {
                setBreathPhase('hold1');
                return preset.hold1;
              } else {
                setBreathPhase('exhale');
                return preset.exhale;
              }
            } else if (breathPhase === 'hold1') {
              soundEngine.playBreathingChime(300, 1.5);
              setBreathPhase('exhale');
              return preset.exhale;
            } else if (breathPhase === 'exhale') {
              soundEngine.playBreathingChime(432, 1.5);
              if (preset.hold2 > 0) {
                setBreathPhase('hold2');
                return preset.hold2;
              } else {
                setCompletedCycles(c => c + 1);
                setBreathPhase('inhale');
                return preset.inhale;
              }
            } else { // hold2
              soundEngine.playBreathingChime(432, 1.5);
              setCompletedCycles(c => c + 1);
              setBreathPhase('inhale');
              return preset.inhale;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isBreathingActive, breathPhase, selectedTechnique]);

  const toggleBreathing = () => {
    if (!isBreathingActive) {
      setBreathPhase('inhale');
      setBreathTimer(BREATHING_PRESETS[selectedTechnique].inhale);
      soundEngine.playBreathingChime(432, 2);
    } else {
      // Award meditation minutes on stop
      if (completedCycles > 0) {
        onAddMeditationMinutes(Math.max(1, Math.round(completedCycles * 0.5)));
      }
    }
    setIsBreathingActive(!isBreathingActive);
  };

  const handleSoundToggle = (soundType: 'rain' | 'waves' | 'singing_bowl' | 'binaural') => {
    if (soundType === 'binaural' && !isPremiumUser) {
      onOpenSubscription();
      return;
    }
    if (activeSound === soundType) {
      soundEngine.stopSoundscape(soundType);
      setActiveSound(null);
    } else {
      if (activeSound) soundEngine.stopSoundscape(activeSound);
      soundEngine.startSoundscape(soundType, soundVolume);
      setActiveSound(soundType);
    }
  };

  // Meditation player countdown
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (meditationPlaying && meditationTimeLeft > 0) {
      timer = setInterval(() => {
        setMeditationTimeLeft((prev) => {
          if (prev <= 1) {
            setMeditationPlaying(false);
            if (activeMeditation) {
              onAddMeditationMinutes(activeMeditation.durationMinutes);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [meditationPlaying, meditationTimeLeft, activeMeditation, onAddMeditationMinutes]);

  const startMeditationSession = (track: MeditationTrack) => {
    setActiveMeditation(track);
    setMeditationTimeLeft(track.durationMinutes * 60);
    setMeditationPlaying(true);
    soundEngine.startSoundscape('singing_bowl', 0.4);
    setActiveSound('singing_bowl');
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      {/* Title */}
      <div className="pt-1">
        <div className="bg-white/75 backdrop-blur-sm px-3.5 py-2 rounded-2xl border border-white/80">
          <h2 className="text-2xl font-serif font-semibold text-slate-950 tracking-tight">{t.relaxTitle}</h2>
          <p className="text-xs text-slate-800 font-medium mt-0.5">{t.relaxSubtitle}</p>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex border border-white/80 bg-white/90 backdrop-blur-md p-1.5 rounded-2xl shadow-xs gap-1.5 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('breathing')}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'breathing' ? 'bg-[#0369A1] text-white shadow-xs font-bold' : 'text-slate-800 hover:text-slate-950'
          }`}
        >
          {t.relaxTabBreathing}
        </button>
        <button
          onClick={() => setActiveSubTab('meditation')}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'meditation' ? 'bg-[#0369A1] text-white shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.relaxTabMeditation}
        </button>
        <button
          onClick={() => setActiveSubTab('sounds')}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer ${
            activeSubTab === 'sounds' ? 'bg-[#0369A1] text-white shadow-xs font-bold' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.relaxTabSounds}
        </button>
      </div>

      {/* SUBTAB 1: BREATHING VISUALIZER */}
      {activeSubTab === 'breathing' && (
        <div className="space-y-5">
          {/* Technique Selector */}
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(BREATHING_PRESETS) as BreathingTechnique[]).map((tech) => (
              <button
                key={tech}
                onClick={() => {
                  setSelectedTechnique(tech);
                  setIsBreathingActive(false);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedTechnique === tech
                    ? 'bg-white border-[#0369A1] text-[#0369A1] font-bold shadow-xs'
                    : 'bg-white/90 border-slate-200 text-slate-800 hover:bg-white'
                }`}
              >
                <span className="text-xs font-bold block">{BREATHING_PRESETS[tech].name}</span>
                <span className="text-[10px] text-slate-700 font-normal line-clamp-1">{BREATHING_PRESETS[tech].desc}</span>
              </button>
            ))}
          </div>

          {/* Interactive Breathing Ring Container */}
          <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 border border-white shadow-xs flex flex-col items-center justify-center space-y-6 text-center">
            <p className="text-xs font-semibold text-slate-700 max-w-sm font-serif">
              {BREATHING_PRESETS[selectedTechnique].desc}
            </p>

            {/* Animated Ring */}
            <div className="relative w-60 h-60 flex items-center justify-center">
              {/* Pulse Glow Background */}
              <div 
                className={`absolute inset-0 rounded-full bg-gradient-to-tr from-[#6EC6FF] via-[#8BC34A] to-[#DCC6E0] opacity-25 blur-2xl transition-all duration-1000 ${
                  isBreathingActive && breathPhase === 'inhale' ? 'scale-125 opacity-60' : 'scale-90'
                }`}
              />

              {/* Main Animated Outer Ring */}
              <div
                className={`w-52 h-52 rounded-full border-4 transition-all duration-1000 flex items-center justify-center ${
                  breathPhase === 'inhale' ? 'border-[#6EC6FF] scale-110 shadow-xl shadow-blue-100' :
                  breathPhase === 'hold1' || breathPhase === 'hold2' ? 'border-[#DCC6E0] scale-105 shadow-md shadow-purple-100' :
                  'border-[#8BC34A] scale-90 shadow-xs'
                }`}
              >
                {/* Center Core */}
                <div className="w-40 h-40 rounded-full bg-gradient-to-br from-white via-sky-50/50 to-emerald-50/50 border border-slate-100 flex flex-col items-center justify-center space-y-1 p-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    {!isBreathingActive ? t.relaxReady :
                      breathPhase === 'inhale' ? t.relaxInhale :
                      breathPhase === 'hold1' || breathPhase === 'hold2' ? t.relaxHold : t.relaxExhale}
                  </span>
                  <span className="text-4xl font-extrabold text-slate-800 font-serif">
                    {!isBreathingActive ? '4-7-8' : breathTimer}
                  </span>
                  {isBreathingActive && (
                    <span className="text-[10px] text-[#0284C7] font-semibold">
                      Cycle #{completedCycles + 1}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Control Button */}
            <div className="flex items-center gap-3">
              <button
                onClick={toggleBreathing}
                className={`px-8 py-3.5 rounded-2xl text-xs font-bold text-white shadow-md transition-all flex items-center gap-2 cursor-pointer ${
                  isBreathingActive
                    ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-200'
                    : 'bg-slate-900 hover:bg-slate-800 shadow-slate-200'
                }`}
              >
                {isBreathingActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                <span>{isBreathingActive ? t.relaxPauseSession : t.relaxStartSession}</span>
              </button>

              {isBreathingActive && (
                <button
                  onClick={() => {
                    setIsBreathingActive(false);
                    setCompletedCycles(0);
                  }}
                  className="p-3.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
                  title="Réinitialiser"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 2: MEDITATION SESSIONS */}
      {activeSubTab === 'meditation' && (
        <div className="space-y-4">
          {activeMeditation && (
            <div className="p-6 rounded-[32px] bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-medium">Session en cours</span>
                <span className="font-mono text-sm font-bold text-[#6EC6FF]">
                  {Math.floor(meditationTimeLeft / 60)}:{('0' + (meditationTimeLeft % 60)).slice(-2)}
                </span>
              </div>
              <h3 className="text-lg font-bold font-serif">{activeMeditation.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed font-light">{activeMeditation.description}</p>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => setMeditationPlaying(!meditationPlaying)}
                  className="bg-white text-slate-900 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  {meditationPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-slate-900" />}
                  <span>{meditationPlaying ? 'Pause' : 'Reprendre'}</span>
                </button>
                <button
                  onClick={() => {
                    setActiveMeditation(null);
                    setMeditationPlaying(false);
                    soundEngine.stopAll();
                  }}
                  className="text-xs text-slate-200 hover:text-white px-3 py-2 cursor-pointer font-semibold"
                >
                  Arrêter
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MEDITATION_TRACKS.map((track) => {
              const isLocked = track.isPremium && !isPremiumUser;
              return (
                <div
                  key={track.id}
                  className={`p-5 rounded-[28px] bg-white/90 backdrop-blur-md border shadow-2xs transition-all space-y-3 flex flex-col justify-between ${
                    isLocked ? 'border-amber-200/90' : 'border-white hover:border-[#0369A1]/40'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#6EC6FF]/20 text-[#0369A1]">
                          {track.category}
                        </span>
                        {track.isPremium && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                            <Crown className="w-2.5 h-2.5" />
                            <span>{t.proBadge}</span>
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-700 font-bold">{track.durationMinutes} min</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mt-2">{track.title}</h4>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed">{track.description}</p>
                  </div>

                  <div className="pt-2">
                    {isLocked ? (
                      <button
                        type="button"
                        onClick={onOpenSubscription}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Lock className="w-3.5 h-3.5 text-amber-300" />
                        <span>{t.proUnlockBtn}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startMeditationSession(track)}
                        className="w-full bg-[#6EC6FF]/20 hover:bg-[#6EC6FF]/30 text-[#0369A1] font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-[#0369A1]" />
                        <span>{t.relaxListenBtn} ({track.durationMinutes} min)</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 3: SOUNDSCAPES SYNTH */}
      {activeSubTab === 'sounds' && (
        <div className="space-y-4">
          <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-6 border border-white shadow-xs space-y-5">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#0369A1]" />
              <span>{t.relaxSoundsTitle}</span>
            </h3>

            {/* Volume Slider */}
            <div className="flex items-center gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70">
              <VolumeX className="w-4 h-4 text-slate-600" />
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={soundVolume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setSoundVolume(val);
                  if (activeSound) soundEngine.startSoundscape(activeSound as any, val);
                }}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none accent-[#0369A1] cursor-pointer"
              />
              <Volume2 className="w-4 h-4 text-[#0369A1]" />
            </div>

            {/* Sound Cards Grid */}
            <div className="grid grid-cols-2 gap-3">
              
              <button
                onClick={() => handleSoundToggle('rain')}
                className={`p-4.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  activeSound === 'rain'
                    ? 'bg-[#6EC6FF]/20 border-[#0369A1] text-[#0369A1] font-bold shadow-2xs'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-900'
                }`}
              >
                <div className="text-2xl mb-1">🌧️</div>
                <h4 className="font-bold text-xs">Pluie Apaisante</h4>
                <p className="text-[11px] text-slate-700 font-normal mt-0.5">Bruit blanc filtré pour masquer le bruit ambiant</p>
              </button>

              <button
                onClick={() => handleSoundToggle('waves')}
                className={`p-4.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  activeSound === 'waves'
                    ? 'bg-[#8BC34A]/25 border-[#4D7C0F] text-[#2d5210] font-bold shadow-2xs'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-900'
                }`}
              >
                <div className="text-2xl mb-1">🌊</div>
                <h4 className="font-bold text-xs">Vagues de l'Océan</h4>
                <p className="text-[11px] text-slate-700 font-normal mt-0.5">Ressac marin modulé à basse fréquence</p>
              </button>

              <button
                onClick={() => handleSoundToggle('singing_bowl')}
                className={`p-4.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  activeSound === 'singing_bowl'
                    ? 'bg-amber-100 border-amber-500 text-amber-950 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-900'
                }`}
              >
                <div className="text-2xl mb-1">🥣</div>
                <h4 className="font-bold text-xs">Bol Tibétain 432Hz</h4>
                <p className="text-[11px] text-slate-700 font-normal mt-0.5">Résonance harmonique apaisante</p>
              </button>

              <button
                onClick={() => handleSoundToggle('binaural')}
                className={`p-4.5 rounded-2xl border text-left transition-all cursor-pointer relative ${
                  activeSound === 'binaural'
                    ? 'bg-[#DCC6E0]/50 border-purple-700 text-purple-950 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-2xl">🧠</span>
                  {!isPremiumUser && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" />
                      <span>{t.proBadge}</span>
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-xs">Ondes Alpha 10Hz</h4>
                <p className="text-[11px] text-slate-700 font-normal mt-0.5">Sons binauraux favorisant le calme</p>
              </button>

            </div>

            {activeSound && (
              <button
                onClick={() => {
                  soundEngine.stopAll();
                  setActiveSound(null);
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                {t.relaxStopSounds}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
