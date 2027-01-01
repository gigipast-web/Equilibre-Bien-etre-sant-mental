import { Challenge, EmergencyContact, JournalEntry, MeditationTrack, MoodLog, UserProfile } from '../types';

export const INITIAL_USER_PROFILE: UserProfile = {
  name: '',
  avatar: '🌿',
  language: 'fr',
  companionName: 'Équilibre',
  companionVoice: 'Zephyr',
  backgroundTheme: 'weekly',
  isPremium: false,
  onboardingCompleted: false,
  pinCode: '',
  pinEnabled: false,
  dailyStreak: 0,
  totalMeditationMinutes: 0,
  completedChallengesCount: 0,
};

export const COMPANION_VOICES = [
  { id: 'Zephyr', label: 'Zephyr — Douce & apaisante' },
  { id: 'Aoede', label: 'Aoede — Chaleureuse & claire' },
  { id: 'Kore', label: 'Kore — Calme & posée' },
  { id: 'Puck', label: 'Puck — Amicale & légère' },
  { id: 'Charon', label: 'Charon — Profonde & rassurante' },
];

export interface EmergencyServiceItem {
  name: string;
  phone: string;
  description: string;
  badge: string;
}

export interface EmergencyCountryGroup {
  code: string;
  name: string;
  flag: string;
  services: EmergencyServiceItem[];
  directoryUrl?: string;
}

export const EMERGENCY_COUNTRIES: EmergencyCountryGroup[] = [
  {
    code: 'FR',
    name: 'France',
    flag: '🇫🇷',
    services: [
      {
        name: '3114 - Numéro National de Prévention du Suicide',
        phone: '3114',
        description: 'Gratuit, confidentiel et accessible 24/7 en France pour toute personne en souffrance ou pour ses proches.',
        badge: 'Urgence 24/7',
      },
      {
        name: '15 - SAMU / Urgences Médicales',
        phone: '15',
        description: 'Service d\'aide médicale urgente disponible immédiatement en France.',
        badge: 'Urgences',
      },
      {
        name: '112 - Numéro d\'urgence Européen',
        phone: '112',
        description: 'Numéro gratuit pour joindre les secours dans toute l\'Union Européenne.',
        badge: 'Europe',
      },
      {
        name: 'SOS Amitié',
        phone: '09 72 39 40 50',
        description: 'Écoute permanente, anonyme et bénévole pour toute personne traversant une période difficile.',
        badge: 'Écoute 24/7',
      },
      {
        name: 'Fil Santé Jeunes',
        phone: '0 800 235 236',
        description: 'Service gratuit et anonyme dédié aux jeunes de 12 à 25 ans.',
        badge: 'Jeunesse',
      },
    ],
  },
  {
    code: 'BE',
    name: 'Belgique',
    flag: '🇧🇪',
    services: [
      {
        name: '1813 - Zelfmoordlijn / Prévention Suicide',
        phone: '1813',
        description: 'Ligne nationale d\'aide et de prévention du suicide, gratuite et anonyme 24/7.',
        badge: 'Urgence 24/7',
      },
      {
        name: '0800 32 123 - Centre de Prévention du Suicide',
        phone: '0800 32 123',
        description: 'Ligne francophone gratuite, anonyme et disponible 24/7.',
        badge: 'Écoute 24/7',
      },
      {
        name: '107 - Télé-Accueil',
        phone: '107',
        description: 'Service d\'écoute téléphonique anonyme et gratuit 24h/24.',
        badge: 'Écoute',
      },
      {
        name: '112 - Urgences Médicales',
        phone: '112',
        description: 'Numéro d\'urgence européen pour ambulance et pompiers.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'CH',
    name: 'Suisse',
    flag: '🇨🇭',
    services: [
      {
        name: '143 - La Main Tendue',
        phone: '143',
        description: 'Soutien émotionnel confidentiel et anonyme 24/7 dans toute la Suisse.',
        badge: 'Écoute 24/7',
      },
      {
        name: '147 - Pro Juventute',
        phone: '147',
        description: 'Aide gratuite et confidentielle 24/7 pour les enfants et jeunes.',
        badge: 'Jeunesse',
      },
      {
        name: '144 - Urgences Sanitaires (Ambulance)',
        phone: '144',
        description: 'Secours médicaux immédiats en Suisse.',
        badge: 'Urgences',
      },
      {
        name: '112 - Numéro d\'urgence général',
        phone: '112',
        description: 'Numéro d\'appel d\'urgence polyvalent.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'CA',
    name: 'Canada',
    flag: '🇨🇦',
    services: [
      {
        name: '988 - Ligne d\'aide en cas de crise de suicide',
        phone: '988',
        description: 'Soutien bilingue gratuit, confidentiel et 24/7 par appel ou texto partout au Canada.',
        badge: 'Urgence 24/7',
      },
      {
        name: '1 866 277 3553 - Prévention Suicide Québec',
        phone: '18662773553',
        description: 'Intervention de crise gratuite et confidentielle 24/7 au Québec.',
        badge: 'Québec 24/7',
      },
      {
        name: '1 800 668 6868 - Jeunesse, J\'écoute',
        phone: '18006686868',
        description: 'Service d\'écoute gratuit et anonyme pour les jeunes.',
        badge: 'Jeunesse',
      },
      {
        name: '911 - Services d\'urgence',
        phone: '911',
        description: 'Secours médicaux, police et pompiers.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'LU',
    name: 'Luxembourg',
    flag: '🇱🇺',
    services: [
      {
        name: '45 45 45 - SOS Détresse',
        phone: '45 45 45',
        description: 'Aide et écoute anonyme en français, luxembourgeois et allemand.',
        badge: 'Écoute',
      },
      {
        name: '112 - Secours / Ambulance',
        phone: '112',
        description: 'Urgences médicales et secours au Luxembourg.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'MA',
    name: 'Maroc',
    flag: '🇲🇦',
    services: [
      {
        name: '+212 522 25 25 25 - Soutien Psychologique CHU Ibn Rochd',
        phone: '+212522252525',
        description: 'Ligne d\'écoute et de soutien psychologique.',
        badge: 'Soutien',
      },
      {
        name: '15 - SAMU / Protection Civile',
        phone: '15',
        description: 'Secours médicaux et ambulance au Maroc.',
        badge: 'Urgences',
      },
      {
        name: '19 - Police Secours',
        phone: '19',
        description: 'Assistance d\'urgence en zone urbaine.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'TN',
    name: 'Tunisie',
    flag: '🇹🇳',
    services: [
      {
        name: '8010 3666 - ATPS Prévention du Suicide',
        phone: '80103666',
        description: 'Ligne d\'écoute gratuite de l\'Association Tunisienne de Prévention du Suicide.',
        badge: 'Écoute',
      },
      {
        name: '190 - SAMU / Urgences Médicales',
        phone: '190',
        description: 'Service d\'aide médicale urgente en Tunisie.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'GB',
    name: 'Royaume-Uni',
    flag: '🇬🇧',
    services: [
      {
        name: '116 123 - Samaritans',
        phone: '116 123',
        description: 'Écoute confidentielle et gratuite 24/7 pour toute personne en détresse.',
        badge: 'Écoute 24/7',
      },
      {
        name: '111 - NHS Mental Health & Medical Advice',
        phone: '111',
        description: 'Orientation médicale et soutien psychologique d\'urgence.',
        badge: 'Santé 24/7',
      },
      {
        name: '999 - Emergency Services',
        phone: '999',
        description: 'Police, ambulance et pompiers au Royaume-Uni.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'US',
    name: 'États-Unis',
    flag: '🇺🇸',
    services: [
      {
        name: '988 - Suicide & Crisis Lifeline',
        phone: '988',
        description: 'Soutien gratuit et confidentiel 24/7 par appel ou SMS.',
        badge: 'Urgence 24/7',
      },
      {
        name: '911 - Emergency Services',
        phone: '911',
        description: 'Secours médicaux, police et pompiers aux États-Unis.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'ES',
    name: 'Espagne',
    flag: '🇪🇸',
    services: [
      {
        name: '024 - Línea de atención a la conducta suicida',
        phone: '024',
        description: 'Ligne nationale gratuite et confidentielle disponible 24/7.',
        badge: 'Urgence 24/7',
      },
      {
        name: '112 - Emergencias',
        phone: '112',
        description: 'Numéro d\'urgence général en Espagne.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'DE',
    name: 'Allemagne',
    flag: '🇩🇪',
    services: [
      {
        name: '0800 111 0 111 - TelefonSeelsorge',
        phone: '08001110111',
        description: 'Soutien psychologique gratuit et anonyme 24/7 en Allemagne.',
        badge: 'Écoute 24/7',
      },
      {
        name: '112 - Notruf (Urgences Médicales)',
        phone: '112',
        description: 'Ambulance et secours d\'urgence en Allemagne.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'AU',
    name: 'Australie',
    flag: '🇦🇺',
    services: [
      {
        name: '13 11 14 - Lifeline Australia',
        phone: '13 11 14',
        description: 'Soutien de crise et prévention du suicide 24/7.',
        badge: 'Urgence 24/7',
      },
      {
        name: '000 - Emergency Services',
        phone: '000',
        description: 'Urgences médicales, police et pompiers en Australie.',
        badge: 'Urgences',
      },
    ],
  },
  {
    code: 'INTL',
    name: 'Autre pays / International',
    flag: '🌍',
    directoryUrl: 'https://findahelpline.com/',
    services: [
      {
        name: '112 - Numéro d\'urgence international (GSM)',
        phone: '112',
        description: 'Fonctionne dans toute l\'Europe et redirige vers les secours locaux dans de nombreux pays du monde.',
        badge: 'International',
      },
    ],
  },
];

export const EMERGENCY_SERVICES = EMERGENCY_COUNTRIES[0].services;

export const INITIAL_EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: '1',
    name: 'Marie (Proche de confiance)',
    relationship: 'Ami(e)',
    phone: '06 12 34 56 78',
    note: 'Toujours disponible pour discuter',
  },
];

export const INITIAL_MOOD_LOGS: MoodLog[] = [
  {
    id: 'm1',
    timestamp: Date.now() - 86400000 * 6,
    date: new Date(Date.now() - 86400000 * 6).toISOString().split('T')[0],
    score: 6,
    emotions: ['Fatigue', 'Calme'],
    note: 'Journée chargée au travail mais bonne promenade du soir.',
    triggers: ['Travail', 'Sommeil'],
    sleepHours: 6.5,
    stressLevel: 5,
  },
  {
    id: 'm2',
    timestamp: Date.now() - 86400000 * 5,
    date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0],
    score: 8,
    emotions: ['Joie', 'Gratitude', 'Sérénité'],
    note: 'Repas agréable en famille.',
    triggers: ['Famille', 'Amour'],
    sleepHours: 8,
    stressLevel: 2,
  },
  {
    id: 'm3',
    timestamp: Date.now() - 86400000 * 4,
    date: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
    score: 4,
    emotions: ['Anxiété', 'Stress', 'Surcharge'],
    note: 'Sensation de débordement avant la réunion.',
    triggers: ['Travail', 'Santé'],
    sleepHours: 5.5,
    stressLevel: 8,
  },
  {
    id: 'm4',
    timestamp: Date.now() - 86400000 * 3,
    date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
    score: 7,
    emotions: ['Espoir', 'Détente'],
    note: 'Session de respiration très efficace cet après-midi.',
    triggers: ['Soin de soi'],
    sleepHours: 7.5,
    stressLevel: 3,
  },
  {
    id: 'm5',
    timestamp: Date.now() - 86400000 * 2,
    date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    score: 8,
    emotions: ['Joie', 'Energie', 'Confiance'],
    note: 'Belle marche au parc sous le soleil.',
    triggers: ['Météo', 'Sport'],
    sleepHours: 8,
    stressLevel: 2,
  },
  {
    id: 'm6',
    timestamp: Date.now() - 86400000 * 1,
    date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0],
    score: 7,
    emotions: ['Calme', 'Satisfaction'],
    note: 'Lecture inspirante avant de dormir.',
    triggers: ['Loisirs'],
    sleepHours: 7,
    stressLevel: 3,
  },
];

export const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'j1',
    timestamp: Date.now() - 86400000 * 2,
    date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
    title: 'Une journée lumineuse',
    content: 'Aujourd\'hui j\'ai pris le temps d\'écouter le chant des oiseaux pendant ma pause. Cela m\'a rappelé qu\'il est essentiel d\'ancrer ses pensées dans l\'instant présent.',
    gratitudes: [
      'Le soleil du matin',
      'Un bon café chaud',
      'Un message bienveillant d\'un ami'
    ],
    goals: [
      'Boire 2 litres d\'eau',
      'Faire 10 minutes de méditation'
    ],
    isLocked: false,
    tags: ['Sérénité', 'Nature'],
  },
];

export const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: 'c1',
    category: 'mouvement',
    title: 'Marcher 20 minutes',
    description: 'Une marche douce pour aérer votre esprit et stimuler les endorphines.',
    iconName: 'Footprints',
    completed: true,
    xpPoints: 20,
    durationMinutes: 20,
  },
  {
    id: 'c2',
    category: 'hydratation',
    title: 'Boire 1.5L d\'eau',
    description: 'Restez bien hydraté(e) tout au long de la journée.',
    iconName: 'Droplet',
    completed: false,
    xpPoints: 15,
    targetCount: 6,
    currentCount: 3,
  },
  {
    id: 'c3',
    category: 'sommeil',
    title: 'Écran éteint à 22h30',
    description: 'Offrez à votre cerveau 30 min de calme sans lumière bleue avant de dormir.',
    iconName: 'Moon',
    completed: false,
    xpPoints: 25,
  },
  {
    id: 'c4',
    category: 'mindfulness',
    title: 'Pause de respiration 5 min',
    description: 'Réalisez un exercice de Cohérence Cardiaque ou de respiration 4-7-8.',
    iconName: 'Wind',
    completed: true,
    xpPoints: 30,
    durationMinutes: 5,
  },
  {
    id: 'c5',
    category: 'social',
    title: 'Appeler ou écrire à un proche',
    description: 'Partagez un mot chaleureux sans attente particulière.',
    iconName: 'HeartHandshake',
    completed: false,
    xpPoints: 20,
  },
];

export const MEDITATION_TRACKS: MeditationTrack[] = [
  {
    id: 'm1',
    title: 'Ancrage & Calme Immédiat',
    category: 'Anxiété',
    durationMinutes: 5,
    description: 'Guidage rapide pour apaiser la poitrine et calmer les pensées anxieuses.',
    audioType: 'guided',
    isPremium: false,
    colorBg: 'from-blue-500/20 to-sky-400/20',
  },
  {
    id: 'm2',
    title: 'Pluie Apaisante & Forêt',
    category: 'Lâcher-prise',
    durationMinutes: 10,
    description: 'Ambiance sonore immersive de pluie douce et murmures de feuilles.',
    audioType: 'soundscape',
    isPremium: false,
    colorBg: 'from-emerald-500/20 to-teal-400/20',
  },
  {
    id: 'm3',
    title: 'Préparation au Sommeil Profond',
    category: 'Sommeil',
    durationMinutes: 15,
    description: 'Balayage corporel doux pour relâcher les tensions physiques.',
    audioType: 'guided',
    isPremium: false,
    colorBg: 'from-indigo-500/20 to-purple-400/20',
  },
  {
    id: 'm4',
    title: 'Bol Tibétain & Ondes Alpha',
    category: 'Concentration',
    durationMinutes: 20,
    description: 'Vibrations harmoniques synthétisées pour stimuler la clarté mentale.',
    audioType: 'soundscape',
    isPremium: true,
    colorBg: 'from-amber-500/20 to-orange-400/20',
  },
  {
    id: 'm5',
    title: 'Rituel de Gratitude du Matin',
    category: 'Gratitude',
    durationMinutes: 7,
    description: 'Visualisation guidée pour aborder la journée avec douceur et sérénité.',
    audioType: 'guided',
    isPremium: true,
    colorBg: 'from-rose-500/20 to-pink-400/20',
  },
];

export const DAILY_QUOTES = [
  {
    quote: "Le plus grand secret du bonheur est de être bien avec soi-même.",
    author: "Bernard Fontenelle",
  },
  {
    quote: "Respirer profondément, c'est envoyer au cerveau le signal que tout va bien.",
    author: "Dr. Thich Nhat Hanh",
  },
  {
    quote: "Vous n'avez pas besoin de contrôler vos pensées. Vous avez juste besoin d'arrêter de les laisser vous contrôler.",
    author: "Dan Millman",
  },
  {
    quote: "Chaque jour est une nouvelle opportunité de prendre soin de soi.",
    author: "Équilibre",
  },
];
