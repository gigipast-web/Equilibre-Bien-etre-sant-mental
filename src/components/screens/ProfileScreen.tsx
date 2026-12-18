import React, { useState } from 'react';
import { User, Lock, Crown, Shield, Download, RefreshCw, CheckCircle2, Sparkles, Heart, Globe, Bot, Volume2, Sun, Calendar } from 'lucide-react';
import { UserProfile } from '../../types';
import { COMPANION_VOICES } from '../../data/initialData';
import { WEEKLY_LANDSCAPES, getWeeklyLandscape } from '../../data/wallpapers';
import { FULL_UI_LANGUAGE_CODES, TranslationStrings, WORLD_LANGUAGES } from '../../i18n/translations';
import { PWAInstallButton } from '../PWAInstallButton';

interface ProfileScreenProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
  onResetAllData: () => void;
  t: TranslationStrings;
}

const AVATAR_OPTIONS = ['🌿', '🌸', '🌊', '☀️', '🧘', '🕊️', '✨'];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  userProfile,
  onUpdateProfile,
  onResetAllData,
  t,
}) => {
  const [name, setName] = useState(userProfile.name);
  const [avatar, setAvatar] = useState(userProfile.avatar);
  const [language, setLanguage] = useState(userProfile.language || 'fr');
  const [companionName, setCompanionName] = useState(userProfile.companionName || 'Équilibre');
  const [companionVoice, setCompanionVoice] = useState(userProfile.companionVoice || 'Zephyr');
  const [backgroundTheme, setBackgroundTheme] = useState(userProfile.backgroundTheme || 'weekly');
  const [langSearch, setLangSearch] = useState('');

  // PIN Lock setup
  const [pinEnabled, setPinEnabled] = useState(userProfile.pinEnabled);
  const [pinCode, setPinCode] = useState(userProfile.pinCode || '');

  const [savedSuccess, setSavedSuccess] = useState(false);
  const thisWeekLandscape = getWeeklyLandscape();

  const filteredLanguages = WORLD_LANGUAGES.filter((l) => {
    const q = langSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      l.name.toLowerCase().includes(q) ||
      l.frenchName.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    );
  });

  const handleLanguageChange = (nextLang: string) => {
    setLanguage(nextLang);
    onUpdateProfile({ language: nextLang });
  };

  const handleBackgroundChange = (nextTheme: string) => {
    setBackgroundTheme(nextTheme);
    onUpdateProfile({ backgroundTheme: nextTheme });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name,
      avatar,
      language,
      companionName: companionName.trim() || 'Équilibre',
      companionVoice,
      backgroundTheme,
      pinEnabled,
      pinCode: pinEnabled ? pinCode : '',
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleTogglePremium = () => {
    onUpdateProfile({
      isPremium: !userProfile.isPremium,
    });
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(
      JSON.stringify(localStorage.getItem('equilibre_state') || {}, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `equilibre_sauvegarde_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      {/* Header */}
      <div className="pt-1">
        <div className="bg-white/75 backdrop-blur-sm px-3.5 py-2 rounded-2xl border border-white/80">
          <h2 className="text-2xl font-serif font-semibold text-slate-950 tracking-tight">{t.profileTitle}</h2>
          <p className="text-xs text-slate-800 font-medium mt-0.5">{t.profileSubtitle}</p>
        </div>
      </div>

      {/* Profile Card Form */}
      <form onSubmit={handleSaveProfile} className="bg-white/92 backdrop-blur-md rounded-[32px] p-6 border border-white shadow-xs space-y-5">
        <div className="flex items-center gap-3.5 border-b border-slate-200/70 pb-4">
          <div className="w-14 h-14 rounded-2xl bg-[#6EC6FF]/20 border border-[#6EC6FF]/35 flex items-center justify-center text-2xl shrink-0">
            {avatar}
          </div>
          <div>
            <h3 className="font-bold text-slate-950 text-sm font-serif">{name}</h3>
            <span className="text-[11px] text-slate-700 font-medium">
              {userProfile.isPremium ? t.premiumMember : t.freeAccount}
            </span>
          </div>
        </div>

        {/* Avatar Picker */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-700">{t.chooseAvatar}</label>
          <div className="flex gap-2">
            {AVATAR_OPTIONS.map((a) => (
              <button
                type="button"
                key={a}
                onClick={() => setAvatar(a)}
                className={`w-9 h-9 rounded-2xl border flex items-center justify-center text-lg cursor-pointer transition-all ${
                  avatar === a ? 'bg-[#6EC6FF]/20 border-[#6EC6FF] scale-105 shadow-2xs' : 'bg-white/80 border-slate-200 hover:bg-white'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        {/* Name Input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">{t.yourName}</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full text-xs font-semibold p-3 rounded-2xl border border-slate-200 bg-white focus:ring-2 focus:ring-[#6EC6FF]"
          />
        </div>

        {/* Companion Nickname & Voice */}
        <div className="p-4 bg-sky-50/70 rounded-2xl border border-[#6EC6FF]/30 space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="companion-nickname-input" className="text-xs font-semibold text-slate-700 flex items-center gap-2">
              <Bot className="w-4 h-4 text-[#0369A1]" />
              <span>{t.companionNicknameLabel}</span>
            </label>
            <input
              id="companion-nickname-input"
              type="text"
              value={companionName}
              onChange={(e) => setCompanionName(e.target.value)}
              placeholder={t.companionNicknamePlaceholder}
              maxLength={32}
              className="w-full text-xs font-semibold p-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="companion-voice-select" className="text-xs font-semibold text-slate-700 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-[#0369A1]" />
              <span>{t.companionVoiceLabel}</span>
            </label>
            <select
              id="companion-voice-select"
              value={companionVoice}
              onChange={(e) => {
                setCompanionVoice(e.target.value);
                onUpdateProfile({ companionVoice: e.target.value });
              }}
              className="w-full text-xs font-semibold p-3 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0369A1] cursor-pointer"
            >
              {COMPANION_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Language Selector (All World Languages) */}
        <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="profile-language-select" className="text-xs font-semibold text-slate-700 flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#0369A1]" />
              <span>{t.appLanguage}</span>
            </label>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#6EC6FF]/15 text-[#0369A1]">
              {WORLD_LANGUAGES.length} langues
            </span>
          </div>

          <input
            type="text"
            value={langSearch}
            onChange={(e) => setLangSearch(e.target.value)}
            placeholder="Rechercher une langue (ex: English, Español, العربية, 日本語...)"
            className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#0369A1]"
          />

          <select
            id="profile-language-select"
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="w-full text-xs font-semibold p-3 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0369A1] cursor-pointer"
          >
            {filteredLanguages.length === 0 ? (
              <option value={language}>Aucun résultat — {language}</option>
            ) : (
              filteredLanguages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name} — {lang.frenchName} ({lang.code.toUpperCase()})
                </option>
              ))
            )}
          </select>

          <p className="text-[11px] text-slate-700 font-medium">
            {FULL_UI_LANGUAGE_CODES.has(language) ? t.languageHintFull : t.languageHintAi}
          </p>
        </div>

        {/* Soothing Weekly Landscape & Warm Pastel Background Selector */}
        <div className="p-4 bg-[#FFF8F0]/95 rounded-2xl border border-[#F5DFC9] space-y-3">
          <div className="space-y-0.5">
            <label className="text-xs font-bold text-slate-900 flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-700" />
              <span>{t.backgroundThemeLabel}</span>
            </label>
            <p className="text-[11px] text-slate-700 font-normal">{t.backgroundWeeklyHint}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleBackgroundChange('weekly')}
              className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                backgroundTheme === 'weekly'
                  ? 'bg-white border-[#0369A1] shadow-xs'
                  : 'bg-white/90 border-amber-200/80 hover:bg-white'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <Calendar className="w-3.5 h-3.5 text-[#0369A1] shrink-0" />
                  <span className="truncate">{t.backgroundWeeklyAuto}</span>
                </div>
                <p className="text-[10px] text-slate-700 font-medium truncate mt-0.5">
                  {language === 'fr' ? thisWeekLandscape.titleFr : thisWeekLandscape.titleEn}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleBackgroundChange('pastel')}
              className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                backgroundTheme === 'pastel'
                  ? 'bg-white border-[#0369A1] shadow-xs'
                  : 'bg-white/75 border-amber-200/70 hover:bg-white'
              }`}
            >
              <span
                className="w-7 h-7 rounded-lg border border-amber-200 shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #FFF8F0 0%, #FFE6D4 50%, #FCE6EB 100%)',
                }}
              />
              <span className="text-xs font-semibold text-slate-800 truncate">
                {t.backgroundWarmPastel}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            {WEEKLY_LANDSCAPES.map((item) => {
              const isSelected = backgroundTheme === item.id;
              const isThisWeek = thisWeekLandscape.id === item.id;
              const title = language === 'fr' ? item.titleFr : item.titleEn;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleBackgroundChange(item.id)}
                  className={`relative rounded-xl overflow-hidden border-2 text-left transition-all cursor-pointer group ${
                    isSelected
                      ? 'border-[#0369A1] ring-2 ring-[#6EC6FF]/35 shadow-xs'
                      : 'border-white/90 hover:border-amber-200'
                  }`}
                >
                  <div
                    className="h-16 w-full relative"
                    style={{ background: item.fallbackGradient }}
                  >
                    <img
                      src={item.image}
                      alt={title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {isThisWeek && (
                      <span className="absolute top-1.5 right-1.5 bg-white/90 text-slate-800 text-[9px] font-bold px-1.5 py-0.5 rounded-md shadow-2xs">
                        {t.backgroundThisWeekBadge}
                      </span>
                    )}
                  </div>
                  <div className="bg-white/95 px-2.5 py-1.5">
                    <p className="text-[11px] font-semibold text-slate-800 truncate">{title}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* PIN Security Toggle */}
        <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#DCC6E0]/40 text-purple-900">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-xs">{t.journalSecurity}</h4>
                <p className="text-[11px] text-slate-700 font-normal">{t.journalSecurityDesc}</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={pinEnabled}
              onChange={(e) => setPinEnabled(e.target.checked)}
              className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
            />
          </div>

          {pinEnabled && (
            <div className="space-y-1 pt-1">
              <label className="text-[11px] font-semibold text-slate-700">{t.pinCodeLabel}</label>
              <input
                type="password"
                maxLength={4}
                placeholder="1234"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                className="w-full text-center text-base font-bold tracking-widest p-2.5 rounded-xl border border-slate-200 bg-white"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3.5 rounded-2xl cursor-pointer transition-colors shadow-sm"
        >
          {savedSuccess ? t.savedChanges : t.saveProfile}
        </button>
      </form>

      {/* Premium Plan Card */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-[32px] p-6 shadow-md space-y-5 border border-white/10 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-6 -mr-6 w-32 h-32 bg-[#6EC6FF]/20 rounded-full blur-2xl pointer-events-none" />

        {/* Pricing Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-400/20 text-amber-300 rounded-2xl border border-amber-400/30 shrink-0">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg font-serif">{t.proTitle}</h3>
                <span className="bg-[#8BC34A] text-slate-950 font-bold text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {t.free30Days}
                </span>
              </div>
              <p className="text-xs text-[#6EC6FF] font-medium mt-0.5">
                {t.pricingSubtitle}
              </p>
            </div>
          </div>

          <button
            onClick={handleTogglePremium}
            type="button"
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer shrink-0 shadow-sm ${
              userProfile.isPremium
                ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                : 'bg-gradient-to-r from-[#6EC6FF] to-[#8BC34A] text-slate-950 hover:opacity-95'
            }`}
          >
            {userProfile.isPremium ? t.manageSub : t.activateTrial}
          </button>
        </div>

        {/* Pricing Highlight Box */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 space-y-1">
            <p className="text-[10px] text-slate-200 uppercase tracking-wider font-semibold">{t.trialPeriod}</p>
            <p className="text-lg font-bold text-[#A3E635]">{t.trialZero}</p>
            <p className="text-[11px] text-slate-100 font-normal">{t.trialDesc}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 space-y-1">
            <p className="text-[10px] text-slate-200 uppercase tracking-wider font-semibold">{t.priceAfterTrial}</p>
            <p className="text-lg font-bold text-[#7DD3FC]">{t.priceValue}</p>
            <p className="text-[11px] text-slate-100 font-normal">{t.priceDesc}</p>
          </div>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center justify-between text-xs p-3 rounded-2xl bg-white/10 border border-white/15">
          <span className="text-slate-100 font-medium">{t.currentStatus}</span>
          <span className={`font-bold px-3 py-1 rounded-full text-[11px] ${
            userProfile.isPremium
              ? 'bg-[#8BC34A]/25 text-[#A3E635] border border-[#8BC34A]/40'
              : 'bg-slate-800 text-slate-100 border border-slate-600'
          }`}>
            {userProfile.isPremium ? t.statusActive : t.statusFree}
          </span>
        </div>

        {/* Included Features List */}
        <div className="space-y-2 pt-1">
          <p className="text-xs font-bold text-white">{t.includedFeatures}</p>
          <ul className="text-xs space-y-2 text-slate-100 font-normal">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#A3E635] shrink-0" />
              <span>Assistant virtuel Équilibre illimité 24/7 (Soutien & Conseils)</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#A3E635] shrink-0" />
              <span>Générateur de sons apaisants (Pluie, Vagues, Bols tibétains, Sons binauraux)</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#A3E635] shrink-0" />
              <span>Journal intime sécurisé par code PIN & gratitude quotidienne</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#A3E635] shrink-0" />
              <span>Suivi d'humeur interactif et graphiques d'évolution émotionnelle</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white/92 backdrop-blur-md rounded-[32px] p-6 border border-white shadow-xs space-y-3">
        <h3 className="font-bold text-slate-950 text-sm font-serif">{t.dataManagement}</h3>

        <div className="flex gap-2.5">
          <button
            onClick={handleExportData}
            className="flex-1 p-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-900 text-xs font-bold border border-slate-300 flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
          >
            <Download className="w-4 h-4 text-[#0369A1]" />
            <span>{t.exportData}</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm(t.resetConfirm)) {
                onResetAllData();
              }
            }}
            className="p-3.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{t.resetData}</span>
          </button>
        </div>
      </div>

      <PWAInstallButton />

      {/* Creator / Brand Attribution */}
      <div className="bg-white/92 backdrop-blur-md rounded-[28px] px-6 py-4 border border-white shadow-xs flex items-center justify-center gap-2.5 text-center">
        <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200/80 flex items-center justify-center shrink-0">
          <Heart className="w-4 h-4 text-rose-600 fill-rose-200" />
        </div>
        <p className="text-xs font-semibold text-slate-900">
          Une application de <span className="font-bold text-[#0369A1] tracking-wide">L'ESCAPADE DE JOS</span>
        </p>
      </div>
    </div>
  );
};
