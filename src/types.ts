export type MoodScore = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface MoodLog {
  id: string;
  timestamp: number;
  date: string; // YYYY-MM-DD
  score: MoodScore;
  emotions: string[];
  note?: string;
  triggers?: string[];
  sleepHours?: number;
  stressLevel?: number; // 1-10
}

export interface JournalEntry {
  id: string;
  timestamp: number;
  date: string;
  title: string;
  content: string;
  gratitudes: string[];
  goals: string[];
  isLocked: boolean;
  tags: string[];
}

export interface Challenge {
  id: string;
  category: 'mouvement' | 'hydratation' | 'sommeil' | 'mindfulness' | 'social';
  title: string;
  description: string;
  iconName: string;
  completed: boolean;
  xpPoints: number;
  durationMinutes?: number;
  targetCount?: number;
  currentCount?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
  suggestions?: string[];
  recommendedExercise?: {
    type: 'breathing' | 'meditation' | 'journal' | 'challenge';
    title: string;
    description: string;
  };
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  note?: string;
}

export interface MeditationTrack {
  id: string;
  title: string;
  category: 'Anxiété' | 'Sommeil' | 'Concentration' | 'Gratitude' | 'Lâcher-prise';
  durationMinutes: number;
  description: string;
  audioType: 'breathing' | 'soundscape' | 'guided';
  isPremium: boolean;
  colorBg: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  language?: string;
  companionName?: string;
  companionVoice?: string;
  backgroundTheme?: string;
  isPremium: boolean;
  subscriptionPlan?: 'monthly' | 'annual';
  subscriptionSource?: 'play_billing' | 'trial_preview';
  playPurchaseToken?: string;
  subscriptionExpiry?: string | null;
  onboardingCompleted?: boolean;
  pinCode?: string;
  pinEnabled: boolean;
  dailyStreak: number;
  totalMeditationMinutes: number;
  completedChallengesCount: number;
}

export type ActiveTab = 'home' | 'mood' | 'relaxation' | 'journal' | 'chat' | 'stats' | 'challenges' | 'profile';
