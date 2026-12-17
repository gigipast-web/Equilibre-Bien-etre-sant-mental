import React, { useState } from 'react';
import { Smile, Sparkles, Plus, Calendar, Tag, Moon, ShieldAlert, Check, Trash2 } from 'lucide-react';
import { MoodLog, MoodScore } from '../../types';
import { TranslationStrings } from '../../i18n/translations';

interface MoodTrackerScreenProps {
  moodLogs: MoodLog[];
  onAddMoodLog: (log: MoodLog) => void;
  onDeleteMoodLog: (id: string) => void;
  t: TranslationStrings;
  language: string;
}

const EMOTION_OPTIONS = [
  'Joie', 'Calme', 'Sérénité', 'Gratitude', 'Confiance',
  'Anxiété', 'Tristesse', 'Fatigue', 'Stress', 'Surcharge',
  'Colère', 'Incertitude', 'Espoir', 'Détente', 'Motivation'
];

const TRIGGER_OPTIONS = [
  'Travail', 'Famille', 'Sommeil', 'Météo', 'Santé',
  'Amour', 'Loisirs', 'Soin de soi', 'Finances', 'Relations'
];

const SCORE_LABELS: Record<number, { text: string; emoji: string; color: string }> = {
  1: { text: 'Très difficile / Terrassé(e)', emoji: '😞', color: 'text-rose-600' },
  2: { text: 'Difficile / Anxieux(se)', emoji: '😟', color: 'text-rose-500' },
  3: { text: 'Stressé(e) / Fatigué(e)', emoji: '😐', color: 'text-amber-600' },
  4: { text: 'Passable / Sombre', emoji: '😕', color: 'text-amber-500' },
  5: { text: 'Neutre / Correct', emoji: '🙂', color: 'text-slate-600' },
  6: { text: 'Calme / Stable', emoji: '😌', color: 'text-sky-600' },
  7: { text: 'Bien / Paisible', emoji: '😊', color: 'text-sky-600' },
  8: { text: 'Très bien / Joyeux(se)', emoji: '😃', color: 'text-emerald-600' },
  9: { text: 'Serein(e) & Épanoui(e)', emoji: '✨', color: 'text-emerald-600' },
  10: { text: 'Rayonnant(e) / Pleine énergie', emoji: '🌟', color: 'text-emerald-500' },
};

export const MoodTrackerScreen: React.FC<MoodTrackerScreenProps> = ({
  moodLogs,
  onAddMoodLog,
  onDeleteMoodLog,
  t,
  language,
}) => {
  const [showLogForm, setShowLogForm] = useState(false);

  // Form State
  const [score, setScore] = useState<MoodScore>(7);
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>(['Calme']);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>(['Soin de soi']);
  const [note, setNote] = useState('');
  const [stressLevel, setStressLevel] = useState<number>(3);
  const [sleepHours, setSleepHours] = useState<number>(7.5);

  const toggleEmotion = (emo: string) => {
    setSelectedEmotions(prev =>
      prev.includes(emo) ? prev.filter(e => e !== emo) : [...prev, emo]
    );
  };

  const toggleTrigger = (trig: string) => {
    setSelectedTriggers(prev =>
      prev.includes(trig) ? prev.filter(t => t !== trig) : [...prev, trig]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newLog: MoodLog = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      date: new Date().toISOString().split('T')[0],
      score,
      emotions: selectedEmotions,
      triggers: selectedTriggers,
      note,
      stressLevel,
      sleepHours,
    };
    onAddMoodLog(newLog);
    setNote('');
    setShowLogForm(false);
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      {/* Screen Title */}
      <div className="flex items-center justify-between pt-1">
        <div className="bg-white/75 backdrop-blur-sm px-3 py-1.5 rounded-2xl border border-white/80">
          <h2 className="text-2xl font-serif font-semibold text-slate-950 tracking-tight">{t.moodTitle}</h2>
          <p className="text-xs text-slate-800 font-medium mt-0.5">{t.moodSubtitle}</p>
        </div>
        <button
          onClick={() => setShowLogForm(!showLogForm)}
          className="bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs px-4 py-2.5 rounded-2xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showLogForm ? 'Fermer' : 'Noter mon humeur'}</span>
        </button>
      </div>

      {/* New Mood Entry Form */}
      {showLogForm && (
        <form onSubmit={handleSubmit} className="bg-white/92 backdrop-blur-md rounded-[32px] p-6 border border-white shadow-md space-y-5 animate-slide-down">
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Smile className="w-4 h-4 text-[#0369A1]" />
              <span>Nouveau bilan émotionnel</span>
            </h3>
            <span className="text-xs text-slate-700 font-semibold">Aujourd'hui</span>
          </div>

          {/* Score Slider 1-10 */}
          <div className="space-y-3 bg-[#6EC6FF]/10 p-4 rounded-2xl border border-[#6EC6FF]/25">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800">Niveau d'humeur :</label>
              <span className={`text-sm font-extrabold flex items-center gap-1.5 ${SCORE_LABELS[score].color}`}>
                <span className="text-xl">{SCORE_LABELS[score].emoji}</span>
                <span>{score}/10 — {SCORE_LABELS[score].text}</span>
              </span>
            </div>

            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={score}
              onChange={(e) => setScore(Number(e.target.value) as MoodScore)}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#0369A1]"
            />
            <div className="flex justify-between text-[10px] text-slate-700 font-semibold px-1">
              <span>1 (Terrassé)</span>
              <span>5 (Moyen)</span>
              <span>10 (Rayonnant)</span>
            </div>
          </div>

          {/* Emotions Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>Quelles émotions ressentez-vous ?</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {EMOTION_OPTIONS.map((emo) => {
                const isSelected = selectedEmotions.includes(emo);
                return (
                  <button
                    type="button"
                    key={emo}
                    onClick={() => toggleEmotion(emo)}
                    className={`text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0369A1] text-white font-bold border-[#0369A1] shadow-2xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 inline-block mr-1" />}
                    {emo}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Trigger Factors Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#8BC34A]" />
              <span>Facteurs ou déclencheurs :</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {TRIGGER_OPTIONS.map((trig) => {
                const isSelected = selectedTriggers.includes(trig);
                return (
                  <button
                    type="button"
                    key={trig}
                    onClick={() => toggleTrigger(trig)}
                    className={`text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#4D7C0F] text-white font-bold border-[#4D7C0F] shadow-2xs'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 inline-block mr-1" />}
                    {trig}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stress level & Sleep hours */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-1.5">
              <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                <span>Niveau de stress (1-10)</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={stressLevel}
                  onChange={(e) => setStressLevel(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none accent-rose-500"
                />
                <span className="text-xs font-extrabold text-slate-800 w-6">{stressLevel}</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-1.5">
              <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                <Moon className="w-3.5 h-3.5 text-indigo-500" />
                <span>Sommeil (heures)</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="15"
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full text-xs font-bold p-1.5 rounded-lg border border-slate-200 bg-white"
              />
            </div>
          </div>

          {/* Notes textarea */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Notes personnelles / Contexte :</label>
            <textarea
              rows={2}
              placeholder="Que s'est-il passé aujourd'hui ? Écrivez librement..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full text-xs p-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-[#6EC6FF] focus:outline-none bg-white"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-2xl shadow-sm transition-opacity cursor-pointer"
          >
            Enregistrer mon humeur du jour
          </button>
        </form>
      )}

      {/* Mood History Timeline */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-800 bg-white/70 backdrop-blur-sm px-3 py-1 rounded-xl w-fit">
          Historique récent ({moodLogs.length} entrées)
        </h3>

        {moodLogs.length === 0 ? (
          <div className="p-8 text-center bg-white/90 backdrop-blur-md rounded-[32px] border border-white space-y-2">
            <Smile className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-xs text-slate-700 font-medium">Aucun enregistrement d'humeur pour le moment.</p>
          </div>
        ) : (
          moodLogs.map((log) => (
            <div
              key={log.id}
              className="p-5 rounded-[28px] bg-white/90 backdrop-blur-md border border-white shadow-2xs hover:border-[#6EC6FF]/40 transition-all space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#6EC6FF]/20 border border-[#6EC6FF]/35 flex items-center justify-center font-extrabold text-[#0369A1] text-sm font-serif shrink-0">
                    {log.score}/10
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-600" />
                      {new Date(log.timestamp).toLocaleDateString(language, { weekday: 'short', day: 'numeric', month: 'short' })}
                    </span>
                    <p className="text-[11px] text-slate-700 font-medium">{SCORE_LABELS[log.score]?.text || ''}</p>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteMoodLog(log.id)}
                  className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                  title="Supprimer cet enregistrement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Emotions & Triggers */}
              <div className="flex flex-wrap gap-1 pt-1">
                {log.emotions?.map((e, idx) => (
                  <span key={idx} className="bg-[#6EC6FF]/15 text-[#0369A1] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    {e}
                  </span>
                ))}
                {log.triggers?.map((t, idx) => (
                  <span key={idx} className="bg-[#8BC34A]/20 text-[#2d5210] text-[10px] font-semibold px-2.5 py-0.5 rounded-full">
                    #{t}
                  </span>
                ))}
              </div>

              {/* Note */}
              {log.note && (
                <p className="text-xs text-slate-800 bg-slate-50 p-3 rounded-2xl border border-slate-200/70 leading-relaxed italic font-serif">
                  « {log.note} »
                </p>
              )}

              {/* Metadata */}
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-700 pt-1 border-t border-slate-200/70">
                <span>Sommeil : {log.sleepHours || 7}h</span>
                <span>Niveau de stress : {log.stressLevel || 3}/10</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
