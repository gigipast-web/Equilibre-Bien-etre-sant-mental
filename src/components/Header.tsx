import React, { useState } from 'react';
import { Heart, Flame, Smartphone, User } from 'lucide-react';
import { UserProfile, ActiveTab } from '../types';
import { TranslationStrings } from '../i18n/translations';
import equilibreLogo from '../assets/images/equilibre_logo_emblem_1797598853755.jpg';

interface HeaderProps {
  userProfile: UserProfile;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenEmergency: () => void;
  isMobileFrame: boolean;
  setIsMobileFrame: (val: boolean) => void;
  t: TranslationStrings;
}

export const Header: React.FC<HeaderProps> = ({
  userProfile,
  activeTab,
  setActiveTab,
  onOpenEmergency,
  isMobileFrame,
  setIsMobileFrame,
  t,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200/70 px-3 sm:px-4 py-2.5 shadow-xs">
      <div className="max-w-5xl mx-auto flex flex-col gap-2">
        {/* Top Row: Logo + Équilibre + Santé & Bien-être Mental */}
        <div
          onClick={() => setActiveTab('home')}
          className="flex items-center justify-center sm:justify-start gap-3 cursor-pointer group select-none min-w-0"
        >
          <div className="w-11 h-11 rounded-2xl overflow-hidden bg-gradient-to-tr from-[#FAF4E8] to-[#F3EADF] border border-amber-200/80 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
            {!logoFailed ? (
              <img
                src={equilibreLogo}
                alt="Logo Équilibre"
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="w-full h-full object-cover scale-125"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-[#0369A1] to-[#65A30D] flex items-center justify-center text-white">
                <Heart className="w-5 h-5 fill-white text-white" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <h1 className="font-serif font-semibold text-lg sm:text-xl text-slate-950 tracking-tight leading-none truncate">
                Équilibre
              </h1>
              {userProfile.isPremium && (
                <span className="bg-[#8BC34A]/25 text-[#2d5210] text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-[#8BC34A]/40 shrink-0">
                  PRO
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-700 font-medium truncate mt-0.5">
              {t.appSubtitle}
            </p>
          </div>
        </div>

        {/* Bottom Row: Action Controls */}
        <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-slate-100/80 min-w-0">
          {/* Daily Streak Badge */}
          <button
            type="button"
            onClick={() => setActiveTab('challenges')}
            className="h-9 flex items-center justify-center gap-1.5 bg-[#8BC34A]/15 border border-[#8BC34A]/25 text-[#436e1f] px-2.5 rounded-xl text-[11px] font-semibold cursor-pointer hover:bg-[#8BC34A]/25 transition-colors shrink-0"
            title="Série de jours consécutifs de bien-être"
          >
            <Flame className="w-3.5 h-3.5 text-[#689F38] fill-[#8BC34A] shrink-0" />
            <span className="truncate">{t.streakShort} {userProfile.dailyStreak}</span>
          </button>

          <div className="flex items-center gap-1.5 min-w-0">
            {/* Toggle Device Frame View */}
            <button
              type="button"
              onClick={() => setIsMobileFrame(!isMobileFrame)}
              className={`h-9 px-2.5 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer min-w-0 ${
                isMobileFrame
                  ? 'bg-[#6EC6FF]/25 border-[#0369A1] text-[#0369A1]'
                  : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
              }`}
              title={isMobileFrame ? t.fullScreen : t.mobileView}
              aria-label={isMobileFrame ? t.fullScreen : t.mobileView}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isMobileFrame ? t.fullScreen : t.mobileView}</span>
            </button>

            {/* SOS Emergency Button */}
            <button
              type="button"
              onClick={onOpenEmergency}
              className="h-9 px-2.5 bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-300 font-bold text-[11px] rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs shrink-0"
              title={t.sosHelp}
              aria-label={t.sosHelp}
            >
              <div className="w-2 h-2 rounded-full bg-rose-600 animate-pulse shrink-0" />
              <span>{t.sosHelp}</span>
            </button>

            {/* User Profile Button */}
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all cursor-pointer shrink-0 ${
                activeTab === 'profile'
                  ? 'bg-[#6EC6FF]/25 border-[#0369A1] text-[#0369A1]'
                  : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
              }`}
              title={t.profileTitle}
              aria-label={t.profileTitle}
            >
              <User className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
