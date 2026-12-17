import dawnMeadowImg from '../assets/images/pastel_dawn_meadow_1797533896162.jpg';
import coastalHorizonImg from '../assets/images/pastel_coastal_horizon_1797533894950.jpg';
import blossomValleyImg from '../assets/images/pastel_blossom_valley_1797533896578.jpg';
import lakeSunsetImg from '../assets/images/pastel_lake_sunset_1797533897602.jpg';

export interface LandscapeWallpaper {
  id: 'dawn_meadow' | 'coastal_horizon' | 'blossom_valley' | 'lake_sunset';
  titleFr: string;
  titleEn: string;
  subtitleFr: string;
  subtitleEn: string;
  image: string;
  fallbackGradient: string;
}

export const WEEKLY_LANDSCAPES: LandscapeWallpaper[] = [
  {
    id: 'dawn_meadow',
    titleFr: 'Prairie de l’Aube',
    titleEn: 'Dawn Meadow',
    subtitleFr: 'Brume dorée & vert sauge doux',
    subtitleEn: 'Soft golden mist & gentle sage',
    image: dawnMeadowImg,
    fallbackGradient: 'linear-gradient(135deg, #FFF7EC 0%, #FDE8D7 45%, #EBF3E6 100%)',
  },
  {
    id: 'coastal_horizon',
    titleFr: 'Crique Pastel',
    titleEn: 'Pastel Cove',
    subtitleFr: 'Sable chaud & horizon turquoise clair',
    subtitleEn: 'Warm sand & soft seafoam horizon',
    image: coastalHorizonImg,
    fallbackGradient: 'linear-gradient(135deg, #FFF6E8 0%, #FFEAD2 45%, #E4F4F3 100%)',
  },
  {
    id: 'blossom_valley',
    titleFr: 'Vallée en Fleurs',
    titleEn: 'Blossom Valley',
    subtitleFr: 'Cerisiers pâles & lumière printanière',
    subtitleEn: 'Pale cherry blossoms & spring light',
    image: blossomValleyImg,
    fallbackGradient: 'linear-gradient(135deg, #FFF5F5 0%, #FDE6EA 45%, #EAF3E5 100%)',
  },
  {
    id: 'lake_sunset',
    titleFr: 'Lac Serein',
    titleEn: 'Serene Lake',
    subtitleFr: 'Reflets vanille & lavande douce',
    subtitleEn: 'Soft vanilla & pale lavender reflections',
    image: lakeSunsetImg,
    fallbackGradient: 'linear-gradient(135deg, #FFF8EE 0%, #F7E8F3 50%, #E7EFF8 100%)',
  },
];

/**
 * Computes an integer week index aligned to Monday UTC so the soothing landscape
 * rotates automatically once every calendar week.
 */
export function getWeeklyWallpaperIndex(date: Date = new Date()): number {
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  // Jan 5, 1970 was a Monday (offset 4 days)
  const mondayAnchorMs = 4 * 24 * 60 * 60 * 1000;
  const weekCount = Math.floor((date.getTime() - mondayAnchorMs) / msPerWeek);
  const len = WEEKLY_LANDSCAPES.length;
  return ((weekCount % len) + len) % len;
}

export function getWeeklyLandscape(date: Date = new Date()): LandscapeWallpaper {
  return WEEKLY_LANDSCAPES[getWeeklyWallpaperIndex(date)];
}

export function resolveBackgroundTheme(theme?: string): {
  mode: 'pastel' | 'landscape';
  landscape: LandscapeWallpaper;
  isWeeklyAuto: boolean;
} {
  const weeklyLandscape = getWeeklyLandscape();

  if (theme === 'pastel') {
    return {
      mode: 'pastel',
      landscape: weeklyLandscape,
      isWeeklyAuto: false,
    };
  }

  if (!theme || theme === 'weekly') {
    return {
      mode: 'landscape',
      landscape: weeklyLandscape,
      isWeeklyAuto: true,
    };
  }

  const matched = WEEKLY_LANDSCAPES.find((w) => w.id === theme);
  return {
    mode: 'landscape',
    landscape: matched || weeklyLandscape,
    isWeeklyAuto: !matched,
  };
}
