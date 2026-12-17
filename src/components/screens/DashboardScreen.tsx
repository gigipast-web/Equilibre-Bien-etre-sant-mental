import React from 'react';
import { BarChart3, Moon, Activity, Flame, Heart, TrendingUp, ShieldAlert } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { MoodLog, UserProfile } from '../../types';
import { TranslationStrings } from '../../i18n/translations';

interface DashboardScreenProps {
  moodLogs: MoodLog[];
  userProfile: UserProfile;
  t: TranslationStrings;
  language: string;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ moodLogs, userProfile, t, language }) => {
  // Compute Stats
  const totalLogs = moodLogs.length;
  const avgMood = totalLogs > 0
    ? (moodLogs.reduce((acc, curr) => acc + curr.score, 0) / totalLogs).toFixed(1)
    : '0';

  const avgStress = totalLogs > 0
    ? (moodLogs.reduce((acc, curr) => acc + (curr.stressLevel || 3), 0) / totalLogs).toFixed(1)
    : '0';

  const avgSleep = totalLogs > 0
    ? (moodLogs.reduce((acc, curr) => acc + (curr.sleepHours || 7), 0) / totalLogs).toFixed(1)
    : '0';

  // Prepare chart data chronologically
  const chartData = [...moodLogs]
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(log => ({
      date: new Date(log.timestamp).toLocaleDateString(language, { day: 'numeric', month: 'short' }),
      Score: log.score,
      Stress: log.stressLevel || 3,
      Sommeil: log.sleepHours || 7,
    }));

  return (
    <div className="space-y-5 pb-20 animate-fade-in">
      {/* Title */}
      <div className="bg-white/75 backdrop-blur-sm px-3.5 py-2 rounded-2xl border border-white/80">
        <h2 className="text-xl font-bold text-slate-950 font-serif">{t.statsTitle}</h2>
        <p className="text-xs text-slate-800 font-medium">{t.statsSubtitle}</p>
      </div>

      {/* Summary Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white/92 backdrop-blur-md p-4 rounded-3xl border border-white shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-[#0369A1]">
            <span className="text-[11px] font-bold text-slate-800">Humeur Moyenne</span>
            <TrendingUp className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-slate-950 font-serif">{avgMood} <span className="text-xs text-slate-700 font-semibold">/10</span></p>
          <span className="text-[10px] text-emerald-700 font-bold">Tendance stable</span>
        </div>

        <div className="bg-white/92 backdrop-blur-md p-4 rounded-3xl border border-white shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-rose-600">
            <span className="text-[11px] font-bold text-slate-800">Niveau de Stress</span>
            <ShieldAlert className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-slate-950 font-serif">{avgStress} <span className="text-xs text-slate-700 font-semibold">/10</span></p>
          <span className="text-[10px] text-slate-700 font-semibold">Moyenne 7 jours</span>
        </div>

        <div className="bg-white/92 backdrop-blur-md p-4 rounded-3xl border border-white shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-indigo-600">
            <span className="text-[11px] font-bold text-slate-800">Sommeil Moyen</span>
            <Moon className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-slate-950 font-serif">{avgSleep} <span className="text-xs text-slate-700 font-semibold">heures</span></p>
          <span className="text-[10px] text-[#0369A1] font-bold">Objectif : 7.5h</span>
        </div>

        <div className="bg-white/92 backdrop-blur-md p-4 rounded-3xl border border-white shadow-2xs space-y-1">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-[11px] font-bold text-slate-800">Temps Méditation</span>
            <Flame className="w-4 h-4" />
          </div>
          <p className="text-2xl font-extrabold text-slate-950 font-serif">{userProfile.totalMeditationMinutes} <span className="text-xs text-slate-700 font-semibold">min</span></p>
          <span className="text-[10px] text-amber-800 font-bold">{userProfile.dailyStreak} jours consécutifs</span>
        </div>
      </div>

      {/* Mood Progression Chart */}
      <div className="bg-white/92 backdrop-blur-md p-5 rounded-3xl border border-white shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-950 text-sm flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#0369A1]" />
            <span>Évolution de l'Humeur (1-10)</span>
          </h3>
          <span className="text-[10px] text-slate-700 font-bold">Derniers enregistrements</span>
        </div>

        {chartData.length === 0 ? (
          <p className="text-xs text-slate-700 italic text-center py-8">
            Enregistrez au moins 2 humeurs pour afficher le graphique d'évolution.
          </p>
        ) : (
          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#334155' }} />
                <YAxis domain={[1, 10]} tick={{ fontSize: 10, fill: '#334155' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Line
                  type="monotone"
                  dataKey="Score"
                  stroke="#0369A1"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#0369A1' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Stress & Sleep Comparison Chart */}
      <div className="bg-white/92 backdrop-blur-md p-5 rounded-3xl border border-white shadow-2xs space-y-3">
        <h3 className="font-bold text-slate-950 text-sm flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-indigo-700" />
          <span>Comparatif Stress vs Sommeil</span>
        </h3>

        {chartData.length === 0 ? (
          <p className="text-xs text-slate-700 italic text-center py-6">
            Aucune donnée disponible pour le comparatif.
          </p>
        ) : (
          <div className="h-52 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#334155' }} />
                <YAxis tick={{ fontSize: 10, fill: '#334155' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', color: '#fff', fontSize: '11px' }} />
                <Bar dataKey="Stress" fill="#E11D48" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Sommeil" fill="#4338CA" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
