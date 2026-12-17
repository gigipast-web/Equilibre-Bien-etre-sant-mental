import React from 'react';
import { Home, Smile, Wind, BookOpen, Bot, BarChart3, Trophy } from 'lucide-react';
import { ActiveTab } from '../types';
import { TranslationStrings } from '../i18n/translations';

interface BottomNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  t: TranslationStrings;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab, t }) => {
  const tabs = [
    { id: 'home' as ActiveTab, label: t.navHome, icon: Home },
    { id: 'mood' as ActiveTab, label: t.navMood, icon: Smile },
    { id: 'relaxation' as ActiveTab, label: t.navRelax, icon: Wind },
    { id: 'journal' as ActiveTab, label: t.navJournal, icon: BookOpen },
    { id: 'chat' as ActiveTab, label: t.navChat, icon: Bot },
    { id: 'stats' as ActiveTab, label: t.navStats, icon: BarChart3 },
    { id: 'challenges' as ActiveTab, label: t.navChallenges, icon: Trophy },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-xl border-t border-slate-200 py-2 px-2 shadow-lg">
      <div className="max-w-lg mx-auto flex items-center justify-between gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl border-2 bg-slate-50 text-slate-900 transition-all cursor-pointer ${
                isActive
                  ? 'border-[#0369A1] ring-2 ring-[#6EC6FF]/35 shadow-xs font-bold text-[#0369A1]'
                  : 'border-slate-200 hover:bg-slate-100 font-semibold'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-[9.5px] sm:text-[10px] leading-tight mt-1 truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
