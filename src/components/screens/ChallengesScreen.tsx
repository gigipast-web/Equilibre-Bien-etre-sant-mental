import React, { useState } from 'react';
import { Trophy, CheckCircle2, Footprints, Droplet, Moon, Wind, HeartHandshake, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Challenge } from '../../types';
import { TranslationStrings } from '../../i18n/translations';

interface ChallengesScreenProps {
  challenges: Challenge[];
  onToggleChallenge: (id: string) => void;
  t: TranslationStrings;
}

export const ChallengesScreen: React.FC<ChallengesScreenProps> = ({
  challenges,
  onToggleChallenge,
  t,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const totalXP = challenges.filter(c => c.completed).reduce((acc, curr) => acc + curr.xpPoints, 0);
  const completedCount = challenges.filter(c => c.completed).length;
  const totalCount = challenges.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100) || 0;

  const handleCheck = (ch: Challenge) => {
    if (!ch.completed) {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.7 }
      });
    }
    onToggleChallenge(ch.id);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'mouvement': return <Footprints className="w-4 h-4 text-emerald-500" />;
      case 'hydratation': return <Droplet className="w-4 h-4 text-sky-500" />;
      case 'sommeil': return <Moon className="w-4 h-4 text-indigo-500" />;
      case 'mindfulness': return <Wind className="w-4 h-4 text-amber-500" />;
      case 'social': return <HeartHandshake className="w-4 h-4 text-rose-500" />;
      default: return <Sparkles className="w-4 h-4 text-sky-500" />;
    }
  };

  const filtered = selectedCategory === 'all'
    ? challenges
    : challenges.filter(c => c.category === selectedCategory);

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      {/* Title & Level Banner */}
      <div className="pt-1">
        <div className="bg-white/75 backdrop-blur-sm px-3.5 py-2 rounded-2xl border border-white/80">
          <h2 className="text-2xl font-serif font-semibold text-slate-950 tracking-tight">{t.challengesTitle}</h2>
          <p className="text-xs text-slate-800 font-medium mt-0.5">{t.challengesSubtitle}</p>
        </div>
      </div>

      {/* Progress Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-[32px] p-6 shadow-lg space-y-4 border border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-400/20 rounded-2xl text-amber-300 border border-amber-400/30">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-base font-serif">{t.challengesTitle}</h3>
              <p className="text-xs text-[#6EC6FF] font-mono">{totalXP} {t.challengesXpSuffix}</p>
            </div>
          </div>
          <span className="text-xl font-bold font-serif text-white">{completedCount}/{totalCount}</span>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="w-full bg-white/15 h-2.5 rounded-full overflow-hidden p-0.5 border border-white/10">
            <div
              className="bg-gradient-to-r from-[#6EC6FF] to-[#8BC34A] h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-slate-100 font-medium">
            <span>{progressPercent}% {t.challengesCompletedToday}</span>
            <span className="text-[#A3E635] font-bold">{t.challengesNextLevel}</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-1 text-xs font-semibold scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white font-bold shadow-2xs'
              : 'bg-white/90 backdrop-blur-md text-slate-800 border border-white hover:bg-white'
          }`}
        >
          {t.challengesAll}
        </button>
        <button
          onClick={() => setSelectedCategory('mouvement')}
          className={`px-4 py-2 rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === 'mouvement'
              ? 'bg-[#4D7C0F] text-white font-bold shadow-2xs'
              : 'bg-white/90 backdrop-blur-md text-slate-800 border border-white hover:bg-white'
          }`}
        >
          🏃🏼‍♂️ {t.challengesMovement}
        </button>
        <button
          onClick={() => setSelectedCategory('hydratation')}
          className={`px-4 py-2 rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === 'hydratation'
              ? 'bg-[#0369A1] text-white font-bold shadow-2xs'
              : 'bg-white/90 backdrop-blur-md text-slate-800 border border-white hover:bg-white'
          }`}
        >
          💧 {t.challengesHydration}
        </button>
        <button
          onClick={() => setSelectedCategory('sommeil')}
          className={`px-4 py-2 rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === 'sommeil'
              ? 'bg-indigo-700 text-white font-bold shadow-2xs'
              : 'bg-white/90 backdrop-blur-md text-slate-800 border border-white hover:bg-white'
          }`}
        >
          🌙 {t.challengesSleep}
        </button>
      </div>

      {/* Challenges List */}
      <div className="space-y-3">
        {filtered.map((ch) => (
          <div
            key={ch.id}
            onClick={() => handleCheck(ch)}
            className={`p-5 rounded-[28px] border transition-all flex items-center justify-between gap-3 cursor-pointer select-none ${
              ch.completed
                ? 'bg-white/85 backdrop-blur-md border-slate-200 text-slate-700'
                : 'bg-white/92 backdrop-blur-md hover:border-[#0369A1]/40 border-white text-slate-950 shadow-2xs'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div className={`p-2.5 rounded-2xl shrink-0 mt-0.5 ${
                ch.completed ? 'bg-slate-200 text-slate-600' : 'bg-white border border-slate-200 shadow-2xs'
              }`}>
                {getCategoryIcon(ch.category)}
              </div>

              <div>
                <h4 className={`font-bold text-xs ${ch.completed ? 'line-through text-slate-600' : 'text-slate-950'}`}>
                  {ch.title}
                </h4>
                <p className="text-[11px] text-slate-700 mt-0.5 leading-snug font-normal">{ch.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                +{ch.xpPoints} XP
              </span>

              <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
                ch.completed ? 'bg-[#4D7C0F] border-[#4D7C0F] text-white' : 'border-slate-400 bg-white'
              }`}>
                {ch.completed && <CheckCircle2 className="w-4 h-4" />}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
