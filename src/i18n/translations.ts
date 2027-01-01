export interface WorldLanguage {
  code: string;
  name: string;       // Native name
  frenchName: string; // Name in French for easy lookup
  rtl?: boolean;
}

export const WORLD_LANGUAGES: WorldLanguage[] = [
  { code: 'fr', name: 'Français', frenchName: 'Français' },
  { code: 'en', name: 'English', frenchName: 'Anglais' },
  { code: 'es', name: 'Español', frenchName: 'Espagnol' },
  { code: 'de', name: 'Deutsch', frenchName: 'Allemand' },
  { code: 'it', name: 'Italiano', frenchName: 'Italien' },
  { code: 'pt', name: 'Português', frenchName: 'Portugais' },
  { code: 'ar', name: 'العربية', frenchName: 'Arabe', rtl: true },
  { code: 'nl', name: 'Nederlands', frenchName: 'Néerlandais' },
  { code: 'tr', name: 'Türkçe', frenchName: 'Turc' },
  { code: 'zh', name: '中文', frenchName: 'Chinois' },
  { code: 'ja', name: '日本語', frenchName: 'Japonais' },
  { code: 'ko', name: '한국어', frenchName: 'Coréen' },
  { code: 'ru', name: 'Русский', frenchName: 'Russe' },
  { code: 'uk', name: 'Українська', frenchName: 'Ukrainien' },
  { code: 'pl', name: 'Polski', frenchName: 'Polonais' },
  { code: 'ro', name: 'Română', frenchName: 'Roumain' },
  { code: 'el', name: 'Ελληνικά', frenchName: 'Grec' },
  { code: 'sv', name: 'Svenska', frenchName: 'Suédois' },
  { code: 'no', name: 'Norsk', frenchName: 'Norvégien' },
  { code: 'da', name: 'Dansk', frenchName: 'Danois' },
  { code: 'fi', name: 'Suomi', frenchName: 'Finnois' },
  { code: 'cs', name: 'Čeština', frenchName: 'Tchèque' },
  { code: 'sk', name: 'Slovenčina', frenchName: 'Slovaque' },
  { code: 'hu', name: 'Magyar', frenchName: 'Hongrois' },
  { code: 'bg', name: 'Български', frenchName: 'Bulgare' },
  { code: 'hr', name: 'Hrvatski', frenchName: 'Croate' },
  { code: 'sr', name: 'Српски', frenchName: 'Serbe' },
  { code: 'sl', name: 'Slovenščina', frenchName: 'Slovène' },
  { code: 'ca', name: 'Català', frenchName: 'Catalan' },
  { code: 'eu', name: 'Euskara', frenchName: 'Basque' },
  { code: 'gl', name: 'Galego', frenchName: 'Galicien' },
  { code: 'ga', name: 'Gaeilge', frenchName: 'Irlandais' },
  { code: 'cy', name: 'Cymraeg', frenchName: 'Gallois' },
  { code: 'is', name: 'Íslenska', frenchName: 'Islandais' },
  { code: 'et', name: 'Eesti', frenchName: 'Estonien' },
  { code: 'lv', name: 'Latviešu', frenchName: 'Letton' },
  { code: 'lt', name: 'Lietuvių', frenchName: 'Lituanien' },
  { code: 'he', name: 'עברית', frenchName: 'Hébreu', rtl: true },
  { code: 'fa', name: 'فارسی', frenchName: 'Persan', rtl: true },
  { code: 'ur', name: 'اردو', frenchName: 'Ourdou', rtl: true },
  { code: 'hi', name: 'हिन्दी', frenchName: 'Hindi' },
  { code: 'bn', name: 'বাংলা', frenchName: 'Bengali' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ', frenchName: 'Pendjabi' },
  { code: 'ta', name: 'தமிழ்', frenchName: 'Tamoul' },
  { code: 'te', name: 'తెలుగు', frenchName: 'Télougou' },
  { code: 'vi', name: 'Tiếng Việt', frenchName: 'Vietnamien' },
  { code: 'th', name: 'ไทย', frenchName: 'Thaï' },
  { code: 'id', name: 'Bahasa Indonesia', frenchName: 'Indonésien' },
  { code: 'ms', name: 'Bahasa Melayu', frenchName: 'Malais' },
  { code: 'tl', name: 'Tagalog', frenchName: 'Tagalog' },
  { code: 'sw', name: 'Kiswahili', frenchName: 'Swahili' },
  { code: 'am', name: 'አማርኛ', frenchName: 'Amharique' },
  { code: 'ha', name: 'Hausa', frenchName: 'Haoussa' },
  { code: 'yo', name: 'Yorùbá', frenchName: 'Yoruba' },
  { code: 'zu', name: 'isiZulu', frenchName: 'Zoulou' },
  { code: 'af', name: 'Afrikaans', frenchName: 'Afrikaans' },
  { code: 'ka', name: 'ქართული', frenchName: 'Géorgien' },
  { code: 'hy', name: 'Հայերեն', frenchName: 'Arménien' },
  { code: 'az', name: 'Azərbaycanca', frenchName: 'Azéri' },
  { code: 'kk', name: 'Қазақша', frenchName: 'Kazakh' },
  { code: 'uz', name: 'Oʻzbekcha', frenchName: 'Ouzbek' },
  { code: 'mn', name: 'Монгол', frenchName: 'Mongol' },
  { code: 'ne', name: 'नेपाली', frenchName: 'Népalais' },
  { code: 'si', name: 'සිංහල', frenchName: 'Cingalais' },
  { code: 'my', name: 'မြန်မာ', frenchName: 'Birman' },
  { code: 'km', name: 'ភាសាខ្មែរ', frenchName: 'Khmer' },
  { code: 'lo', name: 'ລາວ', frenchName: 'Lao' },
];

export interface TranslationStrings {
  // Header
  appSubtitle: string;
  streakShort: string;
  mobileView: string;
  fullScreen: string;
  sosHelp: string;

  // BottomNav
  navHome: string;
  navMood: string;
  navRelax: string;
  navJournal: string;
  navChat: string;
  navStats: string;
  navChallenges: string;

  // HomeScreen
  hello: string;
  homeSubtitle: string;
  streakDays: string;
  logMoodBtn: string;
  dailyThought: string;
  howDoYouFeel: string;
  lastEntry: string;
  today: string;
  fullJournal: string;
  currentEmotions: string;
  moodSad: string;
  moodNeutral: string;
  moodGood: string;
  moodHappy: string;
  moodRadiant: string;
  mindflowSubtitle: string;
  mindflowQuote: string;
  aiSuggestion: string;
  mindflowAction: string;
  chatBtn: string;
  meditationPause: string;
  seeAll: string;
  dailyChallenges: string;

  // ProfileScreen
  profileTitle: string;
  profileSubtitle: string;
  premiumMember: string;
  freeAccount: string;
  chooseAvatar: string;
  yourName: string;
  appLanguage: string;
  languageHintFull: string;
  languageHintAi: string;
  backgroundThemeLabel: string;
  backgroundWeeklyAuto: string;
  backgroundWeeklyHint: string;
  backgroundWarmPastel: string;
  backgroundThisWeekBadge: string;
  journalSecurity: string;
  journalSecurityDesc: string;
  pinCodeLabel: string;
  saveProfile: string;
  savedChanges: string;
  proTitle: string;
  free30Days: string;
  pricingSubtitle: string;
  manageSub: string;
  activateTrial: string;
  trialPeriod: string;
  trialZero: string;
  trialDesc: string;
  priceAfterTrial: string;
  priceValue: string;
  priceDesc: string;
  currentStatus: string;
  statusActive: string;
  statusFree: string;
  includedFeatures: string;
  dataManagement: string;
  exportData: string;
  resetData: string;
  resetConfirm: string;

  // Screens headers & common
  moodTitle: string;
  moodSubtitle: string;
  relaxTitle: string;
  relaxSubtitle: string;
  journalTitle: string;
  journalSubtitle: string;
  statsTitle: string;
  statsSubtitle: string;
  challengesTitle: string;
  challengesSubtitle: string;
  assistantTitle: string;
  assistantStatus: string;
  assistantDisclaimer: string;
  emergencyQuestion: string;
  assistantWelcome: string;
  assistantPlaceholder: string;
  assistantThinking: string;
  companionNicknameLabel: string;
  companionNicknamePlaceholder: string;
  companionVoiceLabel: string;
  liveCallStart: string;
  liveCallStop: string;
  liveConnecting: string;
  liveListening: string;
  liveSpeaking: string;
  liveMuted: string;
  liveMicUnmute: string;
  liveMicMute: string;
  renameCompanion: string;
  sosTitle: string;
  sosSubtitle: string;
  sosLinesTab: string;
  sosGroundingTab: string;
  sosContactsTab: string;
  sosCountryLabel: string;
  close: string;

  // Relaxation, Challenges, PRO gating, Legal, Backup & Onboarding
  relaxTabBreathing: string;
  relaxTabMeditation: string;
  relaxTabSounds: string;
  relaxReady: string;
  relaxInhale: string;
  relaxHold: string;
  relaxExhale: string;
  relaxStartSession: string;
  relaxPauseSession: string;
  relaxListenBtn: string;
  relaxStopSounds: string;
  relaxSoundsTitle: string;
  proBadge: string;
  proUnlockBtn: string;
  challengesAll: string;
  challengesMovement: string;
  challengesHydration: string;
  challengesSleep: string;
  challengesCompletedToday: string;
  challengesXpSuffix: string;
  challengesNextLevel: string;
  liveVoiceUnavailable: string;
  assistantFreeRemaining: string;
  assistantFreeLimitTitle: string;
  assistantFreeLimitDesc: string;
  importData: string;
  importSuccess: string;
  importError: string;
  legalTitle: string;
  privacyPolicy: string;
  termsOfUse: string;
  onboardingTitle: string;
  onboardingSubtitle: string;
  onboardingNamePlaceholder: string;
  onboardingStartBtn: string;
  onboardingSkipBtn: string;
}

const FR: TranslationStrings = {
  appSubtitle: 'Santé & Bien-être Mental',
  streakShort: 'Série :',
  mobileView: 'Vue Mobile',
  fullScreen: 'Plein Écran',
  sosHelp: 'Aide SOS',
  navHome: 'Accueil',
  navMood: 'Humeur',
  navRelax: 'Relaxation',
  navJournal: 'Journal',
  navChat: 'MindFlow',
  navStats: 'Bilan',
  navChallenges: 'Défis',
  hello: 'Bonjour,',
  homeSubtitle: "Prenez un moment pour respirer aujourd'hui.",
  streakDays: 'jours',
  logMoodBtn: "Noter l'humeur",
  dailyThought: 'Pensée du jour',
  howDoYouFeel: 'Comment vous sentez-vous ?',
  lastEntry: 'Dernier relevé :',
  today: "Aujourd'hui",
  fullJournal: 'Journal complet',
  currentEmotions: 'Émotions actuelles :',
  moodSad: 'Triste',
  moodNeutral: 'Neutre',
  moodGood: 'Bien',
  moodHappy: 'Heureux',
  moodRadiant: 'Radieux',
  mindflowSubtitle: 'Accompagnement Équilibre',
  mindflowQuote: '"Vous semblez avoir besoin d\'une pause apaisante. Et si nous explorions un exercice de respiration ensemble ?"',
  aiSuggestion: 'Suggestion IA',
  mindflowAction: 'Écrire 3 gratitudes du jour',
  chatBtn: 'Discuter',
  meditationPause: 'Méditation & Pause',
  seeAll: 'Voir tout',
  dailyChallenges: 'Défis Hebdo & Quotidiens',
  profileTitle: 'Profil & Paramètres',
  profileSubtitle: 'Personnalisez votre expérience et gérez vos données',
  premiumMember: 'Membre Premium Équilibre',
  freeAccount: 'Compte Gratuit',
  chooseAvatar: 'Choisissez votre avatar :',
  yourName: 'Votre prénom :',
  appLanguage: "Langue de l'application & de l'assistant :",
  languageHintFull: 'Interface complète et Assistant IA disponibles dans cette langue.',
  languageHintAi: "L'Assistant IA et les dates s'adaptent à cette langue (interface en anglais).",
  backgroundThemeLabel: 'Fond d’écran apaisant :',
  backgroundWeeklyAuto: 'Paysage de la semaine (Auto)',
  backgroundWeeklyHint: 'Un paysage pastel très clair différent chaque semaine pour apaiser les yeux.',
  backgroundWarmPastel: 'Pastel chaleureux uni',
  backgroundThisWeekBadge: 'Cette semaine',
  journalSecurity: 'Sécurité du Journal',
  journalSecurityDesc: 'Protéger votre journal par un code PIN à 4 chiffres',
  pinCodeLabel: 'Code PIN (4 chiffres) :',
  saveProfile: 'Enregistrer le profil',
  savedChanges: '✅ Modifications enregistrées',
  proTitle: 'Abonnement Équilibre PRO',
  free30Days: '30 jours gratuits',
  pricingSubtitle: '30 jours gratuits, puis Mensuel (4,99 €/mois) ou Annuel (39,99 €/an)',
  manageSub: 'Gérer mon abonnement',
  activateTrial: "Activer l'essai gratuit (30 jours)",
  trialPeriod: "Période d'essai",
  trialZero: '0 € pendant 30 jours',
  trialDesc: 'Accès complet et illimité à toutes les fonctionnalités',
  priceAfterTrial: 'Tarif après essai',
  priceValue: '4,99 € / mois',
  priceDesc: 'Sans engagement • Annulable en 1 clic à tout moment',
  currentStatus: 'Statut actuel :',
  statusActive: '✨ Essai gratuit 30 jours actif',
  statusFree: 'Compte Découverte Gratuit',
  includedFeatures: 'Ce qui est inclus dans le mode gratuit 30 jours :',
  dataManagement: 'Gestion des données',
  exportData: 'Exporter mes données',
  resetData: 'Réinitialiser',
  resetConfirm: 'Êtes-vous sûr(e) de vouloir réinitialiser toutes les données ?',
  moodTitle: 'Suivi des Émotions',
  moodSubtitle: 'Mieux comprendre ce que vous ressentez au quotidien',
  relaxTitle: 'Espace Relaxation',
  relaxSubtitle: 'Exercices de respiration, méditations et ambiances apaisantes',
  journalTitle: 'Journal Personnel',
  journalSubtitle: 'Écriture libre, gratitude quotidienne & objectifs',
  statsTitle: 'Tableau de Bord & Analyses',
  statsSubtitle: 'Aperçu global de votre équilibre mental et physique',
  challengesTitle: 'Défis Bien-être',
  challengesSubtitle: 'De petites habitudes quotidiennes pour un grand impact positif',
  assistantTitle: 'Assistant Équilibre',
  assistantStatus: 'Écoute bienveillante activée',
  assistantDisclaimer: '💡 Cet assistant offre une écoute et des conseils de bien-être, mais ne remplace pas un suivi médical.',
  emergencyQuestion: 'Urgence ?',
  assistantWelcome: "Bonjour ! Je suis Équilibre Bot, votre compagnon virtuel d'écoute et de bien-être. Je suis là pour vous accompagner sans jugement, vous proposer des exercices personnalisés et vous aider à apaiser votre esprit. Comment vous sentez-vous en ce moment ?",
  assistantPlaceholder: 'Exprimez vos sentiments ou posez une question...',
  assistantThinking: 'Équilibre réfléchit...',
  companionNicknameLabel: 'Petit nom de votre compagnon :',
  companionNicknamePlaceholder: 'Ex : Lumi, Sacha, Soleil...',
  companionVoiceLabel: 'Voix du compagnon (mode vocal) :',
  liveCallStart: 'Parler en direct',
  liveCallStop: 'Terminer',
  liveConnecting: 'Connexion vocale...',
  liveListening: 'À l’écoute — parlez librement',
  liveSpeaking: 'vous répond...',
  liveMuted: 'Micro coupé',
  liveMicUnmute: 'Réactiver le micro',
  liveMicMute: 'Couper le micro',
  renameCompanion: 'Changer son petit nom',
  sosTitle: 'Soutien & Urgence',
  sosSubtitle: "Vous n'êtes pas seul(e). De l'aide est disponible.",
  sosLinesTab: "Lignes d'urgence",
  sosGroundingTab: 'Apaisement Immédiat',
  sosContactsTab: 'Mes Proches',
  sosCountryLabel: 'Pays / Région :',
  close: 'Fermer',
  relaxTabBreathing: 'Respiration',
  relaxTabMeditation: 'Méditation Guidée',
  relaxTabSounds: 'Sons Relaxants',
  relaxReady: 'Prêt(e)',
  relaxInhale: 'Inspirez...',
  relaxHold: 'Maintenez...',
  relaxExhale: 'Expirez...',
  relaxStartSession: 'Commencer la session',
  relaxPauseSession: 'Mettre en pause',
  relaxListenBtn: 'Écouter',
  relaxStopSounds: 'Couper tous les sons',
  relaxSoundsTitle: "Générateur d'ambiances sonores apaisantes",
  proBadge: 'PRO',
  proUnlockBtn: 'Débloquer avec Équilibre PRO',
  challengesAll: 'Tous les défis',
  challengesMovement: 'Mouvement',
  challengesHydration: 'Hydratation',
  challengesSleep: 'Sommeil & Pause',
  challengesCompletedToday: "des défis réussis aujourd'hui",
  challengesXpSuffix: 'XP cumulés',
  challengesNextLevel: '+50 XP au niveau suivant',
  liveVoiceUnavailable: 'Appel vocal disponible uniquement sur serveur dédié (le mode texte reste actif).',
  assistantFreeRemaining: 'messages gratuits restants aujourd’hui',
  assistantFreeLimitTitle: 'Limite quotidienne gratuite atteinte',
  assistantFreeLimitDesc: 'Passez à Équilibre PRO (essai 30 jours gratuit) pour échanger en illimité avec votre compagnon IA.',
  importData: 'Importer une sauvegarde',
  importSuccess: 'Sauvegarde restaurée avec succès !',
  importError: 'Fichier de sauvegarde invalide.',
  legalTitle: 'Informations légales',
  privacyPolicy: 'Politique de confidentialité',
  termsOfUse: "Conditions d'utilisation & Abonnements",
  onboardingTitle: 'Bienvenue sur Équilibre',
  onboardingSubtitle: 'Votre espace privé de bien-être, enregistré localement sur votre appareil.',
  onboardingNamePlaceholder: 'Votre prénom ou pseudo',
  onboardingStartBtn: 'Commencer',
  onboardingSkipBtn: 'Plus tard',
};

const EN: TranslationStrings = {
  appSubtitle: 'Mental Health & Wellbeing',
  streakShort: 'Streak:',
  mobileView: 'Mobile View',
  fullScreen: 'Full Screen',
  sosHelp: 'SOS Help',
  navHome: 'Home',
  navMood: 'Mood',
  navRelax: 'Relax',
  navJournal: 'Journal',
  navChat: 'MindFlow',
  navStats: 'Stats',
  navChallenges: 'Challenges',
  hello: 'Hello,',
  homeSubtitle: 'Take a moment to breathe today.',
  streakDays: 'days',
  logMoodBtn: 'Log mood',
  dailyThought: 'Thought of the day',
  howDoYouFeel: 'How are you feeling?',
  lastEntry: 'Latest entry:',
  today: 'Today',
  fullJournal: 'Full journal',
  currentEmotions: 'Current emotions:',
  moodSad: 'Sad',
  moodNeutral: 'Neutral',
  moodGood: 'Good',
  moodHappy: 'Happy',
  moodRadiant: 'Radiant',
  mindflowSubtitle: 'Équilibre Companion',
  mindflowQuote: '"You seem to need a calming break. Shall we explore a breathing exercise together?"',
  aiSuggestion: 'AI Suggestion',
  mindflowAction: 'Write 3 daily gratitudes',
  chatBtn: 'Chat',
  meditationPause: 'Meditation & Break',
  seeAll: 'See all',
  dailyChallenges: 'Weekly & Daily Challenges',
  profileTitle: 'Profile & Settings',
  profileSubtitle: 'Customize your experience and manage your data',
  premiumMember: 'Équilibre Premium Member',
  freeAccount: 'Free Account',
  chooseAvatar: 'Choose your avatar:',
  yourName: 'Your first name:',
  appLanguage: 'App & assistant language:',
  languageHintFull: 'Full interface and AI Assistant available in this language.',
  languageHintAi: 'AI Assistant and dates adapt to this language (interface in English).',
  backgroundThemeLabel: 'Soothing wallpaper:',
  backgroundWeeklyAuto: 'Weekly landscape (Auto)',
  backgroundWeeklyHint: 'A different ultra-light pastel landscape every week.',
  backgroundWarmPastel: 'Warm solid pastel',
  backgroundThisWeekBadge: 'This week',
  journalSecurity: 'Journal Security',
  journalSecurityDesc: 'Protect your journal with a 4-digit PIN code',
  pinCodeLabel: 'PIN Code (4 digits):',
  saveProfile: 'Save profile',
  savedChanges: '✅ Changes saved',
  proTitle: 'Équilibre PRO Subscription',
  free30Days: '30 days free',
  pricingSubtitle: '30-day free trial, then Monthly (€4.99/mo) or Annual (€39.99/yr)',
  manageSub: 'Manage subscription',
  activateTrial: 'Start free trial (30 days)',
  trialPeriod: 'Trial period',
  trialZero: '€0 for 30 days',
  trialDesc: 'Full unlimited access to all features',
  priceAfterTrial: 'Price after trial',
  priceValue: '€4.99 / month',
  priceDesc: 'No commitment • Cancel in 1 click anytime',
  currentStatus: 'Current status:',
  statusActive: '✨ 30-day free trial active',
  statusFree: 'Free Discovery Account',
  includedFeatures: 'Included in the 30-day free mode:',
  dataManagement: 'Data Management',
  exportData: 'Export my data',
  resetData: 'Reset',
  resetConfirm: 'Are you sure you want to reset all data?',
  moodTitle: 'Emotion Tracker',
  moodSubtitle: 'Better understand what you feel every day',
  relaxTitle: 'Relaxation Space',
  relaxSubtitle: 'Breathing exercises, meditations, and calming soundscapes',
  journalTitle: 'Personal Journal',
  journalSubtitle: 'Free writing, daily gratitude & goals',
  statsTitle: 'Dashboard & Insights',
  statsSubtitle: 'Overview of your mental and physical balance',
  challengesTitle: 'Wellbeing Challenges',
  challengesSubtitle: 'Small daily habits for a big positive impact',
  assistantTitle: 'Équilibre Assistant',
  assistantStatus: 'Compassionate listening active',
  assistantDisclaimer: '💡 This assistant offers support and wellness tips, but does not replace medical care.',
  emergencyQuestion: 'Emergency?',
  assistantWelcome: 'Hello! I am Équilibre Bot, your virtual listening and wellbeing companion. I am here to support you without judgment, suggest personalized exercises, and help calm your mind. How are you feeling right now?',
  assistantPlaceholder: 'Share your feelings or ask a question...',
  assistantThinking: 'Équilibre is thinking...',
  companionNicknameLabel: "Companion's nickname:",
  companionNicknamePlaceholder: 'E.g., Lumi, Sunny, Sam...',
  companionVoiceLabel: 'Companion voice (live mode):',
  liveCallStart: 'Talk live',
  liveCallStop: 'End call',
  liveConnecting: 'Connecting voice...',
  liveListening: 'Listening — speak freely',
  liveSpeaking: 'is speaking...',
  liveMuted: 'Mic muted',
  liveMicUnmute: 'Unmute mic',
  liveMicMute: 'Mute mic',
  renameCompanion: 'Rename companion',
  sosTitle: 'Support & Emergency',
  sosSubtitle: 'You are not alone. Help is available.',
  sosLinesTab: 'Helplines',
  sosGroundingTab: 'Immediate Calm',
  sosContactsTab: 'Trusted Contacts',
  sosCountryLabel: 'Country / Region:',
  close: 'Close',
  relaxTabBreathing: 'Breathing',
  relaxTabMeditation: 'Guided Meditation',
  relaxTabSounds: 'Relaxing Sounds',
  relaxReady: 'Ready',
  relaxInhale: 'Inhale...',
  relaxHold: 'Hold...',
  relaxExhale: 'Exhale...',
  relaxStartSession: 'Start session',
  relaxPauseSession: 'Pause session',
  relaxListenBtn: 'Listen',
  relaxStopSounds: 'Stop all sounds',
  relaxSoundsTitle: 'Calming soundscape generator',
  proBadge: 'PRO',
  proUnlockBtn: 'Unlock with Équilibre PRO',
  challengesAll: 'All challenges',
  challengesMovement: 'Movement',
  challengesHydration: 'Hydration',
  challengesSleep: 'Sleep & Rest',
  challengesCompletedToday: 'of challenges completed today',
  challengesXpSuffix: 'XP earned',
  challengesNextLevel: '+50 XP to next level',
  liveVoiceUnavailable: 'Live voice call requires a dedicated server (text chat remains available).',
  assistantFreeRemaining: 'free messages left today',
  assistantFreeLimitTitle: 'Daily free limit reached',
  assistantFreeLimitDesc: 'Upgrade to Équilibre PRO (30-day free trial) for unlimited chats with your AI companion.',
  importData: 'Import backup',
  importSuccess: 'Backup restored successfully!',
  importError: 'Invalid backup file.',
  legalTitle: 'Legal & Privacy',
  privacyPolicy: 'Privacy Policy',
  termsOfUse: 'Terms of Use & Subscriptions',
  onboardingTitle: 'Welcome to Équilibre',
  onboardingSubtitle: 'Your private wellbeing space, stored locally on your device.',
  onboardingNamePlaceholder: 'Your first name or nickname',
  onboardingStartBtn: 'Get started',
  onboardingSkipBtn: 'Later',
};

const ES: TranslationStrings = {
  ...EN,
  appSubtitle: 'Salud y Bienestar Mental',
  streakShort: 'Racha:',
  mobileView: 'Vista Móvil',
  fullScreen: 'Pantalla Completa',
  sosHelp: 'Ayuda SOS',
  navHome: 'Inicio',
  navMood: 'Ánimo',
  navRelax: 'Relajación',
  navJournal: 'Diario',
  navChat: 'MindFlow',
  navStats: 'Balance',
  navChallenges: 'Retos',
  hello: 'Hola,',
  homeSubtitle: 'Tómate un momento para respirar hoy.',
  streakDays: 'días',
  logMoodBtn: 'Registrar ánimo',
  dailyThought: 'Pensamiento del día',
  howDoYouFeel: '¿Cómo te sientes?',
  lastEntry: 'Último registro:',
  today: 'Hoy',
  fullJournal: 'Diario completo',
  currentEmotions: 'Emociones actuales:',
  moodSad: 'Triste',
  moodNeutral: 'Neutral',
  moodGood: 'Bien',
  moodHappy: 'Feliz',
  moodRadiant: 'Radiante',
  mindflowSubtitle: 'Acompañamiento Équilibre',
  aiSuggestion: 'Sugerencia IA',
  mindflowAction: 'Escribir 3 gratitudes del día',
  chatBtn: 'Conversar',
  meditationPause: 'Meditación y Pausa',
  seeAll: 'Ver todo',
  dailyChallenges: 'Retos Diarios y Semanales',
  profileTitle: 'Perfil y Ajustes',
  profileSubtitle: 'Personaliza tu experiencia y gestiona tus datos',
  premiumMember: 'Miembro Premium Équilibre',
  freeAccount: 'Cuenta Gratuita',
  chooseAvatar: 'Elige tu avatar:',
  yourName: 'Tu nombre:',
  appLanguage: 'Idioma de la app y del asistente:',
  languageHintFull: 'Interfaz completa y Asistente IA disponibles en este idioma.',
  journalSecurity: 'Seguridad del Diario',
  journalSecurityDesc: 'Protege tu diario con un código PIN de 4 dígitos',
  pinCodeLabel: 'Código PIN (4 dígitos):',
  saveProfile: 'Guardar perfil',
  savedChanges: '✅ Cambios guardados',
  proTitle: 'Suscripción Équilibre PRO',
  free30Days: '30 días gratis',
  pricingSubtitle: 'Prueba gratuita de 30 días, luego 4,99 € / mes',
  manageSub: 'Gestionar suscripción',
  activateTrial: 'Activar prueba gratuita (30 días)',
  dataManagement: 'Gestión de datos',
  exportData: 'Exportar mis datos',
  resetData: 'Restablecer',
  moodTitle: 'Seguimiento Emocional',
  moodSubtitle: 'Comprende mejor lo que sientes cada día',
  relaxTitle: 'Espacio de Relajación',
  relaxSubtitle: 'Respiración, meditaciones y sonidos relajantes',
  journalTitle: 'Diario Personal',
  journalSubtitle: 'Escritura libre, gratitud diaria y objetivos',
  statsTitle: 'Panel y Análisis',
  statsSubtitle: 'Resumen global de tu equilibrio mental y físico',
  challengesTitle: 'Retos de Bienestar',
  challengesSubtitle: 'Pequeños hábitos diarios para un gran impacto positivo',
  assistantTitle: 'Asistente Équilibre',
  assistantStatus: 'Escucha empática activada',
  emergencyQuestion: '¿Urgencia?',
  assistantPlaceholder: 'Expresa tus sentimientos o haz una pregunta...',
  assistantThinking: 'Équilibre está pensando...',
  sosTitle: 'Apoyo y Urgencia',
  sosSubtitle: 'No estás solo/a. Hay ayuda disponible.',
  sosLinesTab: 'Líneas de ayuda',
  sosGroundingTab: 'Calma Inmediata',
  sosContactsTab: 'Contactos',
  sosCountryLabel: 'País / Región:',
  close: 'Cerrar',
};

const DE: TranslationStrings = {
  ...EN,
  appSubtitle: 'Mentale Gesundheit & Wohlbefinden',
  streakShort: 'Serie:',
  mobileView: 'Mobilansicht',
  fullScreen: 'Vollbild',
  sosHelp: 'SOS-Hilfe',
  navHome: 'Start',
  navMood: 'Stimmung',
  navRelax: 'Entspannung',
  navJournal: 'Tagebuch',
  navChat: 'MindFlow',
  navStats: 'Statistik',
  navChallenges: 'Ziele',
  hello: 'Hallo,',
  homeSubtitle: 'Nimm dir heute einen Moment zum Durchatmen.',
  streakDays: 'Tage',
  logMoodBtn: 'Stimmung erfassen',
  dailyThought: 'Gedanke des Tages',
  howDoYouFeel: 'Wie fühlst du dich?',
  lastEntry: 'Letzter Eintrag:',
  today: 'Heute',
  fullJournal: 'Zum Tagebuch',
  currentEmotions: 'Aktuelle Emotionen:',
  moodSad: 'Traurig',
  moodNeutral: 'Neutral',
  moodGood: 'Gut',
  moodHappy: 'Glücklich',
  moodRadiant: 'Strahlend',
  chatBtn: 'Chatten',
  meditationPause: 'Meditation & Pause',
  seeAll: 'Alle ansehen',
  dailyChallenges: 'Tägliche Herausforderungen',
  profileTitle: 'Profil & Einstellungen',
  profileSubtitle: 'Personalisiere dein Erlebnis und verwalte deine Daten',
  chooseAvatar: 'Wähle deinen Avatar:',
  yourName: 'Dein Vorname:',
  appLanguage: 'App- & Assistentensprache:',
  languageHintFull: 'Vollständige Oberfläche und KI-Assistent in dieser Sprache verfügbar.',
  journalSecurity: 'Tagebuch-Sicherheit',
  journalSecurityDesc: 'Schütze dein Tagebuch mit einem 4-stelligen PIN-Code',
  saveProfile: 'Profil speichern',
  savedChanges: '✅ Änderungen gespeichert',
  proTitle: 'Équilibre PRO Abo',
  free30Days: '30 Tage kostenlos',
  pricingSubtitle: '30 Tage kostenlos testen, danach 4,99 € / Monat',
  dataManagement: 'Datenverwaltung',
  exportData: 'Daten exportieren',
  resetData: 'Zurücksetzen',
  moodTitle: 'Emotions-Tracker',
  relaxTitle: 'Entspannungsbereich',
  journalTitle: 'Persönliches Tagebuch',
  statsTitle: 'Dashboard & Analysen',
  challengesTitle: 'Wohlbefinden-Ziele',
  assistantTitle: 'Équilibre Assistent',
  emergencyQuestion: 'Notfall?',
  assistantPlaceholder: 'Teile deine Gefühle mit oder stelle eine Frage...',
  assistantThinking: 'Équilibre denkt nach...',
  sosTitle: 'Hilfe & Notfall',
  sosSubtitle: 'Du bist nicht allein. Hilfe ist verfügbar.',
  sosLinesTab: 'Notrufnummern',
  sosGroundingTab: 'Sofort-Beruhigung',
  sosContactsTab: 'Kontakte',
  sosCountryLabel: 'Land / Region:',
  close: 'Schließen',
};

const IT: TranslationStrings = {
  ...EN,
  appSubtitle: 'Salute e Benessere Mentale',
  streakShort: 'Serie:',
  mobileView: 'Vista Mobile',
  fullScreen: 'Schermo Intero',
  sosHelp: 'Aiuto SOS',
  navHome: 'Home',
  navMood: 'Umore',
  navRelax: 'Relax',
  navJournal: 'Diario',
  navChat: 'MindFlow',
  navStats: 'Analisi',
  navChallenges: 'Sfide',
  hello: 'Ciao,',
  homeSubtitle: 'Prenditi un momento per respirare oggi.',
  streakDays: 'giorni',
  logMoodBtn: 'Registra umore',
  dailyThought: 'Pensiero del giorno',
  howDoYouFeel: 'Come ti senti?',
  today: 'Oggi',
  fullJournal: 'Diario completo',
  profileTitle: 'Profilo e Impostazioni',
  profileSubtitle: 'Personalizza la tua esperienza e gestisci i tuoi dati',
  chooseAvatar: 'Scegli il tuo avatar:',
  yourName: 'Il tuo nome:',
  appLanguage: "Lingua dell'app e dell'assistente:",
  languageHintFull: 'Interfaccia completa e Assistente IA disponibili in questa lingua.',
  saveProfile: 'Salva profilo',
  savedChanges: '✅ Modifiche salvate',
  free30Days: '30 giorni gratis',
  pricingSubtitle: '30 giorni gratis, poi 4,99 € / mese',
  exportData: 'Esporta i miei dati',
  resetData: 'Ripristina',
  moodTitle: 'Monitoraggio Emozioni',
  relaxTitle: 'Spazio Relax',
  journalTitle: 'Diario Personale',
  statsTitle: 'Dashboard e Analisi',
  challengesTitle: 'Sfide Benessere',
  assistantTitle: 'Assistente Équilibre',
  sosTitle: 'Supporto & Emergenza',
  sosLinesTab: 'Numeri utili',
  sosGroundingTab: 'Calma Immediata',
  sosContactsTab: 'Contatti',
  sosCountryLabel: 'Paese / Regione:',
  close: 'Chiudi',
};

const PT: TranslationStrings = {
  ...EN,
  appSubtitle: 'Saúde e Bem-estar Mental',
  streakShort: 'Série:',
  mobileView: 'Modo Celular',
  fullScreen: 'Tela Cheia',
  sosHelp: 'Ajuda SOS',
  navHome: 'Início',
  navMood: 'Humor',
  navRelax: 'Relaxar',
  navJournal: 'Diário',
  navChat: 'MindFlow',
  navStats: 'Balanço',
  navChallenges: 'Desafios',
  hello: 'Olá,',
  homeSubtitle: 'Tire um momento para respirar hoje.',
  streakDays: 'dias',
  logMoodBtn: 'Registrar humor',
  dailyThought: 'Pensamento do dia',
  howDoYouFeel: 'Como você se sente?',
  today: 'Hoje',
  profileTitle: 'Perfil e Configurações',
  profileSubtitle: 'Personalize sua experiência e gerencie seus dados',
  chooseAvatar: 'Escolha seu avatar:',
  yourName: 'Seu nome:',
  appLanguage: 'Idioma do aplicativo e do assistente:',
  languageHintFull: 'Interface completa e Assistente de IA disponíveis neste idioma.',
  saveProfile: 'Salvar perfil',
  savedChanges: '✅ Alterações salvas',
  free30Days: '30 dias grátis',
  pricingSubtitle: '30 dias grátis, depois 4,99 € / mês',
  exportData: 'Exportar dados',
  resetData: 'Redefinir',
  moodTitle: 'Acompanhamento Emocional',
  relaxTitle: 'Espaço de Relaxamento',
  journalTitle: 'Diário Pessoal',
  statsTitle: 'Painel e Análises',
  challengesTitle: 'Desafios de Bem-estar',
  assistantTitle: 'Assistente Équilibre',
  sosTitle: 'Apoio e Emergência',
  sosLinesTab: 'Linhas de apoio',
  sosGroundingTab: 'Calma Imediata',
  sosContactsTab: 'Contatos',
  sosCountryLabel: 'País / Região:',
  close: 'Fechar',
};

const AR: TranslationStrings = {
  ...EN,
  appSubtitle: 'الصحة النفسية والرفاهية',
  streakShort: 'سلسلة:',
  mobileView: 'عرض الجوال',
  fullScreen: 'ملء الشاشة',
  sosHelp: 'طوارئ SOS',
  navHome: 'الرئيسية',
  navMood: 'المزاج',
  navRelax: 'الاسترخاء',
  navJournal: 'اليوميات',
  navChat: 'MindFlow',
  navStats: 'الإحصاءات',
  navChallenges: 'التحديات',
  hello: 'مرحباً،',
  homeSubtitle: 'خذ لحظة للتنفس بعمق اليوم.',
  streakDays: 'أيام',
  logMoodBtn: 'تسجيل المزاج',
  dailyThought: 'فكرة اليوم',
  howDoYouFeel: 'كيف تشعر الآن؟',
  today: 'اليوم',
  fullJournal: 'اليوميات الكاملة',
  chatBtn: 'تحدث',
  seeAll: 'عرض الكل',
  profileTitle: 'الملف الشخصي والإعدادات',
  profileSubtitle: 'خصص تجربتك وأدر بياناتك',
  chooseAvatar: 'اختر صورتك الرمزية:',
  yourName: 'الاسم:',
  appLanguage: 'لغة التطبيق والمساعد:',
  languageHintFull: 'الواجهة الكاملة والمساعد الذكي متاحان بهذه اللغة.',
  journalSecurity: 'حماية اليوميات',
  saveProfile: 'حفظ الملف الشخصي',
  savedChanges: '✅ تم حفظ التغييرات',
  free30Days: '30 يوماً مجاناً',
  pricingSubtitle: '30 يوماً مجاناً، ثم 4.99 يورو / شهرياً',
  exportData: 'تصدير بياناتي',
  resetData: 'إعادة ضبط',
  moodTitle: 'تتبع المشاعر',
  relaxTitle: 'مساحة الاسترخاء',
  journalTitle: 'اليوميات الشخصية',
  statsTitle: 'لوحة التحكم والتحليلات',
  challengesTitle: 'تحديات الرفاهية',
  assistantTitle: 'مساعد Équilibre',
  assistantPlaceholder: 'شارك مشاعرك أو اطرح سؤالاً...',
  assistantThinking: 'Équilibre يفكر...',
  sosTitle: 'الدعم والطوارئ',
  sosSubtitle: 'لست وحدك. المساعدة متوفرة دائماً.',
  sosLinesTab: 'خطوط الطوارئ',
  sosGroundingTab: 'تهدئة فورية',
  sosContactsTab: 'جهات الاتصال',
  sosCountryLabel: 'الدولة / المنطقة:',
  close: 'إغلاق',
};

const NL: TranslationStrings = {
  ...EN,
  appSubtitle: 'Mentale Gezondheid & Welzijn',
  navHome: 'Home',
  navMood: 'Stemming',
  navRelax: 'Ontspanning',
  navJournal: 'Dagboek',
  navChat: 'MindFlow',
  navStats: 'Overzicht',
  navChallenges: 'Doelen',
  hello: 'Hallo,',
  homeSubtitle: 'Neem vandaag een moment om adem te halen.',
  profileTitle: 'Profiel & Instellingen',
  appLanguage: 'Taal van app & assistent:',
  languageHintFull: 'Volledige interface en AI-assistent beschikbaar in deze taal.',
  saveProfile: 'Profiel opslaan',
  savedChanges: '✅ Wijzigingen opgeslagen',
  close: 'Sluiten',
};

const TR: TranslationStrings = {
  ...EN,
  appSubtitle: 'Ruh Sağlığı ve İyi Oluş',
  navHome: 'Ana Sayfa',
  navMood: 'Ruh Hali',
  navRelax: 'Rahatlama',
  navJournal: 'Günlük',
  navChat: 'MindFlow',
  navStats: 'Özet',
  navChallenges: 'Hedefler',
  hello: 'Merhaba,',
  homeSubtitle: 'Bugün nefes almak için bir an ayır.',
  profileTitle: 'Profil ve Ayarlar',
  appLanguage: 'Uygulama ve asistan dili:',
  languageHintFull: 'Tam arayüz ve Yapay Zeka Asistanı bu dilde kullanılabilir.',
  saveProfile: 'Profili kaydet',
  savedChanges: '✅ Değişiklikler kaydedildi',
  close: 'Kapat',
};

const ZH: TranslationStrings = {
  ...EN,
  appSubtitle: '心理健康与幸福感',
  navHome: '首页',
  navMood: '心情',
  navRelax: '放松',
  navJournal: '日记',
  navChat: 'MindFlow',
  navStats: '统计',
  navChallenges: '挑战',
  hello: '你好，',
  homeSubtitle: '今天给自己一点呼吸的时间。',
  profileTitle: '个人资料与设置',
  appLanguage: '应用与助手语言：',
  languageHintFull: '完整界面和 AI 助手均支持此语言。',
  saveProfile: '保存设置',
  savedChanges: '✅ 已保存更改',
  close: '关闭',
};

const JA: TranslationStrings = {
  ...EN,
  appSubtitle: 'メンタルヘルスとウェルビーイング',
  navHome: 'ホーム',
  navMood: '気分',
  navRelax: 'リラックス',
  navJournal: '日記',
  navChat: 'MindFlow',
  navStats: '分析',
  navChallenges: 'チャレンジ',
  hello: 'こんにちは、',
  homeSubtitle: '今日は深呼吸する時間をつくりましょう。',
  profileTitle: 'プロフィールと設定',
  appLanguage: 'アプリとアシスタントの言語：',
  languageHintFull: 'この言語でインターフェースとAIアシスタントを利用できます。',
  saveProfile: '保存する',
  savedChanges: '✅ 保存しました',
  close: '閉じる',
};

const TRANSLATIONS: Record<string, TranslationStrings> = {
  fr: FR,
  en: EN,
  es: ES,
  de: DE,
  it: IT,
  pt: PT,
  ar: AR,
  nl: NL,
  tr: TR,
  zh: ZH,
  ja: JA,
};

export const FULL_UI_LANGUAGE_CODES = new Set(Object.keys(TRANSLATIONS));

export function getTranslations(langCode?: string): TranslationStrings {
  if (!langCode) return FR;
  return TRANSLATIONS[langCode] || EN;
}

export function getLanguageMeta(langCode?: string): WorldLanguage {
  return WORLD_LANGUAGES.find(l => l.code === langCode) || WORLD_LANGUAGES[0];
}
