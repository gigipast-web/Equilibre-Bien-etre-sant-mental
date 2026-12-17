import React from 'react';
import { Smile, Wind, Bot, Trophy, LifeBuoy, ArrowRight, Sparkles, CheckCircle, HeartHandshake } from 'lucide-react';
import { Challenge, MoodLog, UserProfile, ActiveTab } from '../../types';
import { DAILY_QUOTES } from '../../data/initialData';
import { TranslationStrings } from '../../i18n/translations';
import confetti from 'canvas-confetti';

interface HomeScreenProps {
  userProfile: UserProfile;
  latestMoodLog?: MoodLog;
  activeChallenges: Challenge[];
  onToggleChallenge: (id: string) => void;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenEmergency: () => void;
  t: TranslationStrings;
  language: string;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  userProfile,
  latestMoodLog,
  activeChallenges,
  onToggleChallenge,
  setActiveTab,
  onOpenEmergency,
  t,
  language,
}) => {
  // Random daily quote based on current date
  const dayIndex = new Date().getDate() % DAILY_QUOTES.length;
  const quote = DAILY_QUOTES[dayIndex];

  const handleChallengeCheck = (id: string, wasCompleted: boolean) => {
    if (!wasCompleted) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 }
      });
    }
    onToggleChallenge(id);
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2 px-1">
        <div className="bg-white/70 backdrop-blur-sm px-3.5 py-2.5 rounded-2xl border border-white/80">
          <h1 className="text-3xl sm:text-4xl font-serif font-semibold text-slate-950 tracking-tight">
            {t.hello} <span className="italic font-bold">{userProfile.name}</span>
          </h1>
          <p className="text-slate-800 mt-1 font-medium text-sm">
            {t.homeSubtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto bg-white/90 backdrop-blur-md p-1.5 rounded-2xl border border-white shadow-2xs">
          <div className="px-3.5 py-1.5 bg-[#8BC34A]/20 text-[#2d5210] rounded-xl text-xs font-bold">
            {t.streakShort} {userProfile.dailyStreak} {t.streakDays} 🔥
          </div>
          <button 
            onClick={() => setActiveTab('mood')}
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-medium shadow-xs transition-colors cursor-pointer"
          >
            {t.logMoodBtn}
          </button>
        </div>
      </div>

      {/* Quote Banner Card */}
      <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0C4A6E] via-[#0369A1] to-[#4338CA] text-white p-7 shadow-lg shadow-sky-900/15">
        <div className="absolute -bottom-8 -right-8 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between text-xs text-sky-100 font-medium">
            <span className="bg-white/15 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5 border border-white/15 text-white">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{t.dailyThought}</span>
            </span>
            <span className="text-sky-100">
              {new Date().toLocaleDateString(language, { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>

          <p className="text-base sm:text-lg font-serif italic leading-relaxed pt-1 max-w-xl text-white">
            « {quote.quote} »
          </p>
          <p className="text-xs text-sky-100 font-medium text-right">— {quote.author}</p>
        </div>
      </div>

      {/* Mood Check-in Card (Immersive UI Style) */}
      <section className="bg-white/90 backdrop-blur-md rounded-[32px] border border-white p-7 shadow-xs space-y-5">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">{t.howDoYouFeel}</h2>
            <p className="text-xs text-slate-700 font-medium mt-0.5">
              {latestMoodLog
                ? `${t.lastEntry} ${latestMoodLog.score}/10`
                : t.today}
            </p>
          </div>
          <button
            onClick={() => setActiveTab('mood')}
            className="text-xs font-bold text-[#0369A1] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{t.fullJournal}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Emojis Selector Quick Bar */}
        <div className="flex justify-between items-center px-2 py-2">
          {[
            { score: 2, emoji: '😔', label: t.moodSad },
            { score: 4, emoji: '😐', label: t.moodNeutral },
            { score: 7, emoji: '😊', label: t.moodGood, active: true },
            { score: 9, emoji: '😄', label: t.moodHappy },
            { score: 10, emoji: '✨', label: t.moodRadiant },
          ].map((item, idx) => (
            <div
              key={idx}
              onClick={() => setActiveTab('mood')}
              className="flex flex-col items-center gap-2 group cursor-pointer select-none"
            >
              <div className={`transition-all duration-200 rounded-full flex items-center justify-center ${
                latestMoodLog?.score === item.score
                  ? 'w-16 h-16 bg-white ring-4 ring-[#6EC6FF]/40 text-3xl shadow-xl scale-110'
                  : 'w-12 h-12 bg-white hover:bg-slate-50 text-2xl group-hover:scale-110 shadow-2xs border border-slate-200'
              }`}>
                {item.emoji}
              </div>
              <span className={`text-[11px] ${latestMoodLog?.score === item.score ? 'text-slate-950 font-bold' : 'text-slate-700 font-semibold'}`}>
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {latestMoodLog && (
          <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs text-slate-800">
            <span className="font-semibold text-slate-700">{t.currentEmotions}</span>
            <div className="flex flex-wrap gap-1.5">
              {latestMoodLog.emotions.map((emo, idx) => (
                <span key={idx} className="bg-[#6EC6FF]/15 text-[#0369A1] font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                  {emo}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Grid: MindFlow AI Banner & Quick Sessions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* MindFlow AI Card */}
        <section className="bg-gradient-to-br from-[#075985] via-[#0369A1] to-[#1E40AF] rounded-[32px] p-7 text-white relative overflow-hidden shadow-md shadow-sky-900/15 flex flex-col justify-between space-y-4">
          <div className="relative z-10 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-widest font-bold bg-white/15 border border-white/20 px-2.5 py-1 rounded-full text-white">
                MindFlow IA
              </span>
              <Bot className="w-5 h-5 text-sky-200" />
            </div>
            <h3 className="text-lg font-bold pt-1 text-white">{t.mindflowSubtitle}</h3>
            <p className="text-sky-100 text-xs leading-relaxed italic">
              {t.mindflowQuote}
            </p>
          </div>

          <div className="relative z-10 bg-white/15 backdrop-blur-md p-3.5 rounded-2xl border border-white/25 flex items-center justify-between">
            <div>
              <span className="text-[9px] uppercase font-bold tracking-widest text-sky-100 block">
                {t.aiSuggestion}
              </span>
              <p className="text-xs font-semibold text-white mt-0.5">{t.mindflowAction}</p>
            </div>
            <button
              onClick={() => setActiveTab('chat')}
              className="bg-white text-[#0369A1] hover:bg-sky-50 text-xs font-bold px-3.5 py-1.5 rounded-xl cursor-pointer transition-colors shadow-2xs"
            >
              {t.chatBtn}
            </button>
          </div>
          <div className="absolute -bottom-6 -right-6 w-36 h-36 bg-white opacity-10 rounded-full blur-2xl pointer-events-none" />
        </section>

        {/* Meditation Quick Sessions */}
        <section className="bg-white/90 backdrop-blur-md rounded-[32px] border border-white p-6 shadow-xs flex flex-col gap-3 justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700">{t.meditationPause}</h3>
            <button
              onClick={() => setActiveTab('relaxation')}
              className="text-xs font-bold text-[#0369A1] hover:underline"
            >
              {t.seeAll}
            </button>
          </div>

          <div
            onClick={() => setActiveTab('relaxation')}
            className="flex items-center gap-3.5 p-3 bg-slate-50 rounded-2xl border border-slate-200/70 hover:bg-white hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 bg-[#DCC6E0] rounded-xl flex items-center justify-center text-slate-900 font-bold group-hover:scale-105 transition-transform">
              🧘
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-slate-900">Paix Intérieure & Cohérence</p>
              <p className="text-[11px] text-slate-700 font-medium">5 min • Guidé & Sons tibétains</p>
            </div>
          </div>

          <div
            onClick={() => setActiveTab('relaxation')}
            className="flex items-center gap-3.5 p-3 bg-slate-50 rounded-2xl border border-slate-200/70 hover:bg-white hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="w-10 h-10 bg-[#4D7C0F] rounded-xl flex items-center justify-center text-white font-bold group-hover:scale-105 transition-transform">
              🍃
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-slate-900">Respiration 4-7-8</p>
              <p className="text-[11px] text-slate-700 font-medium">3 min • Rythme anti-stress</p>
            </div>
          </div>
        </section>
      </div>

      {/* Daily Challenges Widget */}
      <section className="bg-slate-900 rounded-[32px] p-6 text-white shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#8BC34A]" />
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-100">{t.dailyChallenges}</h3>
          </div>
          <button
            onClick={() => setActiveTab('challenges')}
            className="text-xs font-bold text-[#7DD3FC] hover:underline cursor-pointer"
          >
            {t.seeAll} ({activeChallenges.filter(c => c.completed).length}/{activeChallenges.length})
          </button>
        </div>

        <div className="space-y-2.5">
          {activeChallenges.slice(0, 3).map((ch) => (
            <div
              key={ch.id}
              onClick={() => handleChallengeCheck(ch.id, ch.completed)}
              className={`p-3 rounded-2xl transition-all flex items-center justify-between gap-3 cursor-pointer select-none ${
                ch.completed
                  ? 'bg-slate-800 text-slate-300 line-through'
                  : 'bg-white/15 hover:bg-white/20 text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className={`p-1.5 rounded-xl ${ch.completed ? 'bg-slate-700 text-slate-300' : 'bg-[#8BC34A]/25 text-[#A3E635]'}`}>
                  {ch.completed ? <CheckCircle className="w-4 h-4 text-[#A3E635]" /> : <HeartHandshake className="w-4 h-4" />}
                </div>
                <span className="text-xs font-medium">{ch.title}</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-amber-200 shrink-0">
                +{ch.xpPoints} XP
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
