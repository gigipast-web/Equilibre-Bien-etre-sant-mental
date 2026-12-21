import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { EmergencyModal } from './components/EmergencyModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { getLanguageMeta, getTranslations } from './i18n/translations';
import { checkExistingPlaySubscription } from './services/playBilling';

// Screens
import { HomeScreen } from './components/screens/HomeScreen';
import { MoodTrackerScreen } from './components/screens/MoodTrackerScreen';
import { RelaxationScreen } from './components/screens/RelaxationScreen';
import { JournalScreen } from './components/screens/JournalScreen';
import { AssistantScreen } from './components/screens/AssistantScreen';
import { DashboardScreen } from './components/screens/DashboardScreen';
import { ChallengesScreen } from './components/screens/ChallengesScreen';
import { ProfileScreen } from './components/screens/ProfileScreen';

// Types & Initial Data
import { ActiveTab, Challenge, EmergencyContact, JournalEntry, MoodLog, UserProfile } from './types';
import {
  INITIAL_CHALLENGES,
  INITIAL_EMERGENCY_CONTACTS,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_MOOD_LOGS,
  INITIAL_USER_PROFILE,
} from './data/initialData';
import { resolveBackgroundTheme } from './data/wallpapers';

const VALID_TABS: ActiveTab[] = [
  'home',
  'mood',
  'relaxation',
  'journal',
  'chat',
  'stats',
  'challenges',
  'profile',
];

function getInitialTab(): ActiveTab {
  if (typeof window === 'undefined') return 'home';
  const param = new URLSearchParams(window.location.search).get('tab') as ActiveTab | null;
  return param && VALID_TABS.includes(param) ? param : 'home';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(getInitialTab);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [isMobileFrame, setIsMobileFrame] = useState(false);
  const [wallpaperFailed, setWallpaperFailed] = useState(false);

  // App State with localStorage persistence
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('equilibre_user_profile');
    return saved ? JSON.parse(saved) : INITIAL_USER_PROFILE;
  });

  const [moodLogs, setMoodLogs] = useState<MoodLog[]>(() => {
    const saved = localStorage.getItem('equilibre_mood_logs');
    return saved ? JSON.parse(saved) : INITIAL_MOOD_LOGS;
  });

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem('equilibre_journal_entries');
    return saved ? JSON.parse(saved) : INITIAL_JOURNAL_ENTRIES;
  });

  const [challenges, setChallenges] = useState<Challenge[]>(() => {
    const saved = localStorage.getItem('equilibre_challenges');
    return saved ? JSON.parse(saved) : INITIAL_CHALLENGES;
  });

  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(() => {
    const saved = localStorage.getItem('equilibre_emergency_contacts');
    return saved ? JSON.parse(saved) : INITIAL_EMERGENCY_CONTACTS;
  });

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem('equilibre_user_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('equilibre_mood_logs', JSON.stringify(moodLogs));
  }, [moodLogs]);

  useEffect(() => {
    localStorage.setItem('equilibre_journal_entries', JSON.stringify(journalEntries));
  }, [journalEntries]);

  useEffect(() => {
    localStorage.setItem('equilibre_challenges', JSON.stringify(challenges));
  }, [challenges]);

  useEffect(() => {
    localStorage.setItem('equilibre_emergency_contacts', JSON.stringify(emergencyContacts));
  }, [emergencyContacts]);

  // Auto-verify Google Play Store subscription when running inside PWABuilder Android TWA
  useEffect(() => {
    let active = true;
    checkExistingPlaySubscription().then((result) => {
      if (!active || !result.isLivePlayStore) return;
      if (result.activePlan) {
        setUserProfile((prev) => ({
          ...prev,
          isPremium: true,
          subscriptionPlan: result.activePlan ?? undefined,
          subscriptionSource: 'play_billing',
          playPurchaseToken: result.purchaseToken,
        }));
      } else {
        setUserProfile((prev) =>
          prev.subscriptionSource === 'play_billing'
            ? {
                ...prev,
                isPremium: false,
                subscriptionSource: undefined,
                playPurchaseToken: undefined,
              }
            : prev
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Handlers
  const handleAddMoodLog = (newLog: MoodLog) => {
    setMoodLogs([newLog, ...moodLogs]);
    // Increment daily streak if not updated today
    setUserProfile(prev => ({ ...prev, dailyStreak: prev.dailyStreak + 1 }));
  };

  const handleDeleteMoodLog = (id: string) => {
    setMoodLogs(moodLogs.filter(m => m.id !== id));
  };

  const handleAddJournalEntry = (newEntry: JournalEntry) => {
    setJournalEntries([newEntry, ...journalEntries]);
  };

  const handleDeleteJournalEntry = (id: string) => {
    setJournalEntries(journalEntries.filter(j => j.id !== id));
  };

  const handleToggleChallenge = (id: string) => {
    setChallenges(challenges.map(c => {
      if (c.id === id) {
        const nextCompleted = !c.completed;
        if (nextCompleted) {
          setUserProfile(p => ({
            ...p,
            completedChallengesCount: p.completedChallengesCount + 1
          }));
        }
        return { ...c, completed: nextCompleted };
      }
      return c;
    }));
  };

  const handleAddMeditationMinutes = (minutes: number) => {
    setUserProfile(prev => ({
      ...prev,
      totalMeditationMinutes: prev.totalMeditationMinutes + minutes
    }));
  };

  const handleAddEmergencyContact = (contact: EmergencyContact) => {
    setEmergencyContacts([...emergencyContacts, contact]);
  };

  const handleDeleteEmergencyContact = (id: string) => {
    setEmergencyContacts(emergencyContacts.filter(c => c.id !== id));
  };

  const handleUpdateProfile = (updated: Partial<UserProfile>) => {
    setUserProfile(prev => ({ ...prev, ...updated }));
  };

  const handleResetAllData = () => {
    localStorage.clear();
    setUserProfile(INITIAL_USER_PROFILE);
    setMoodLogs(INITIAL_MOOD_LOGS);
    setJournalEntries(INITIAL_JOURNAL_ENTRIES);
    setChallenges(INITIAL_CHALLENGES);
    setEmergencyContacts(INITIAL_EMERGENCY_CONTACTS);
  };

  const latestMoodLog = moodLogs.length > 0 ? moodLogs[0] : undefined;
  const language = userProfile.language || 'fr';
  const langMeta = getLanguageMeta(language);
  const t = getTranslations(language);

  const bgConfig = resolveBackgroundTheme(userProfile.backgroundTheme);
  const wallpaperAlt = language === 'fr' ? bgConfig.landscape.titleFr : bgConfig.landscape.titleEn;

  useEffect(() => {
    setWallpaperFailed(false);
  }, [bgConfig.landscape.id, bgConfig.mode]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = langMeta.rtl ? 'rtl' : 'ltr';
  }, [language, langMeta.rtl]);

  return (
    <div
      dir={langMeta.rtl ? 'rtl' : 'ltr'}
      style={{
        background:
          bgConfig.mode === 'pastel'
            ? 'linear-gradient(145deg, #FFF8F0 0%, #FFEFE3 38%, #FCECF0 72%, #EEF6EA 100%)'
            : bgConfig.landscape.fallbackGradient,
      }}
      className="min-h-screen text-slate-800 font-sans selection:bg-[#6EC6FF]/20 selection:text-slate-900 relative overflow-x-hidden"
    >
      {/* Weekly Rotating Very Light Pastel Landscape Backdrop */}
      {bgConfig.mode === 'landscape' && !wallpaperFailed && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <img
            src={bgConfig.landscape.image}
            alt={wallpaperAlt}
            referrerPolicy="no-referrer"
            onError={() => setWallpaperFailed(true)}
            className="w-full h-full object-cover object-center opacity-95 transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FFFBF6]/55 via-[#FFF8F0]/40 to-[#FDF4EA]/55" />
        </div>
      )}

      {/* Warm Pastel Ambient Glows */}
      <div className="fixed top-0 right-0 w-[520px] h-[520px] bg-[#FFD8C2] opacity-25 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-0 left-0 w-[440px] h-[440px] bg-[#FCE1E4] opacity-30 rounded-full blur-[100px] pointer-events-none z-0" />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] bg-[#FFF0C7] opacity-20 rounded-full blur-[140px] pointer-events-none z-0" />

      {/* Outer Layout Container - Supports Optional Mobile Device Frame */}
      <div
        style={
          isMobileFrame
            ? {
                background:
                  bgConfig.mode === 'pastel'
                    ? 'linear-gradient(145deg, #FFF8F0 0%, #FFEFE3 38%, #FCECF0 72%, #EEF6EA 100%)'
                    : bgConfig.landscape.fallbackGradient,
              }
            : undefined
        }
        className={`mx-auto transition-all duration-300 relative z-10 ${
          isMobileFrame
            ? 'max-w-sm my-6 rounded-[40px] shadow-2xl border-[10px] border-slate-900 overflow-hidden min-h-[820px]'
            : 'max-w-2xl min-h-screen relative bg-[#FFFDF9]/30 border-x border-white/60 shadow-sm'
        }`}
      >
        {/* Landscape Wallpaper Directly Inside Mobile Device Frame */}
        {isMobileFrame && bgConfig.mode === 'landscape' && !wallpaperFailed && (
          <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            <img
              src={bgConfig.landscape.image}
              alt={wallpaperAlt}
              referrerPolicy="no-referrer"
              onError={() => setWallpaperFailed(true)}
              className="w-full h-full object-cover object-center opacity-95"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#FFFBF6]/55 via-[#FFF8F0]/40 to-[#FDF4EA]/55" />
          </div>
        )}

        <div className="relative z-10">
          {/* Top App Bar Header */}
          <Header
            userProfile={userProfile}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onOpenEmergency={() => setIsEmergencyOpen(true)}
            isMobileFrame={isMobileFrame}
            setIsMobileFrame={setIsMobileFrame}
            t={t}
          />

          {/* Main Content Area */}
          <main className="px-4 py-5 min-h-[calc(100vh-120px)]">
          {activeTab === 'home' && (
            <HomeScreen
              userProfile={userProfile}
              latestMoodLog={latestMoodLog}
              activeChallenges={challenges}
              onToggleChallenge={handleToggleChallenge}
              setActiveTab={setActiveTab}
              onOpenEmergency={() => setIsEmergencyOpen(true)}
              t={t}
              language={language}
            />
          )}

          {activeTab === 'mood' && (
            <MoodTrackerScreen
              moodLogs={moodLogs}
              onAddMoodLog={handleAddMoodLog}
              onDeleteMoodLog={handleDeleteMoodLog}
              t={t}
              language={language}
            />
          )}

          {activeTab === 'relaxation' && (
            <RelaxationScreen
              onAddMeditationMinutes={handleAddMeditationMinutes}
              isPremiumUser={userProfile.isPremium}
              t={t}
            />
          )}

          {activeTab === 'journal' && (
            <JournalScreen
              journalEntries={journalEntries}
              userProfile={userProfile}
              onAddEntry={handleAddJournalEntry}
              onDeleteEntry={handleDeleteJournalEntry}
              onUpdatePin={(pin, enabled) => handleUpdateProfile({ pinCode: pin, pinEnabled: enabled })}
              t={t}
              language={language}
            />
          )}

          {activeTab === 'chat' && (
            <AssistantScreen
              latestMoodLog={latestMoodLog}
              userProfile={userProfile}
              onUpdateProfile={handleUpdateProfile}
              setActiveTab={setActiveTab}
              onOpenEmergency={() => setIsEmergencyOpen(true)}
              t={t}
              language={language}
            />
          )}

          {activeTab === 'stats' && (
            <DashboardScreen
              moodLogs={moodLogs}
              userProfile={userProfile}
              t={t}
              language={language}
            />
          )}

          {activeTab === 'challenges' && (
            <ChallengesScreen
              challenges={challenges}
              onToggleChallenge={handleToggleChallenge}
              t={t}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileScreen
              userProfile={userProfile}
              onUpdateProfile={handleUpdateProfile}
              onResetAllData={handleResetAllData}
              t={t}
            />
          )}
        </main>

        {/* Bottom Tab Navigation Bar */}
        <BottomNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          t={t}
        />
        </div>

      </div>

      {/* Emergency Crisis Modal */}
      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
        contacts={emergencyContacts}
        onAddContact={handleAddEmergencyContact}
        onDeleteContact={handleDeleteEmergencyContact}
        onSelectBreathing={() => setActiveTab('relaxation')}
        t={t}
      />

      <OfflineIndicator />
    </div>
  );
}
