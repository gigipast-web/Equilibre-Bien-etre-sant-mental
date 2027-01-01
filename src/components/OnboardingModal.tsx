import React, { useState } from 'react';
import { Sparkles, Globe } from 'lucide-react';
import { TranslationStrings, WORLD_LANGUAGES } from '../i18n/translations';
import { UserProfile } from '../types';

const AVATAR_OPTIONS = ['🌿', '🌸', '🌊', '☀️', '🧘', '🕊️', '✨'];

interface OnboardingModalProps {
  isOpen: boolean;
  initialLanguage: string;
  onComplete: (profileUpdate: Partial<UserProfile>) => void;
  t: TranslationStrings;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  initialLanguage,
  onComplete,
  t,
}) => {
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('🌿');
  const [language, setLanguage] = useState(initialLanguage || 'fr');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      name: name.trim() || 'Ami(e)',
      avatar,
      language,
      onboardingCompleted: true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-4 animate-fade-in">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white/95 rounded-[36px] p-7 border border-white shadow-2xl space-y-5"
      >
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#6EC6FF]/20 border border-[#6EC6FF]/35 flex items-center justify-center mx-auto text-2xl">
            {avatar}
          </div>
          <h2 className="text-2xl font-serif font-bold text-slate-950 tracking-tight">
            {t.onboardingTitle}
          </h2>
          <p className="text-xs text-slate-700 leading-relaxed">
            {t.onboardingSubtitle}
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-800">{t.yourName}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.onboardingNamePlaceholder}
            maxLength={40}
            className="w-full text-sm font-semibold p-3.5 rounded-2xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-800">{t.chooseAvatar}</label>
          <div className="flex justify-between gap-1.5">
            {AVATAR_OPTIONS.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => setAvatar(a)}
                className={`w-10 h-10 rounded-2xl border flex items-center justify-center text-lg cursor-pointer transition-all ${
                  avatar === a
                    ? 'bg-[#6EC6FF]/20 border-[#0369A1] scale-105 shadow-2xs'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-[#0369A1]" />
            <span>{t.appLanguage}</span>
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full text-xs font-semibold p-3 rounded-2xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0369A1] cursor-pointer"
          >
            {WORLD_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name} — {lang.frenchName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={() =>
              onComplete({
                name: name.trim() || 'Ami(e)',
                avatar,
                language,
                onboardingCompleted: true,
              })
            }
            className="px-4 py-3.5 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            {t.onboardingSkipBtn}
          </button>
          <button
            type="submit"
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-[#A3E635]" />
            <span>{t.onboardingStartBtn}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
