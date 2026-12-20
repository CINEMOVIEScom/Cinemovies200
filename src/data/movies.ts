import {Genre, MovieGenre, PaletteKey, PalettePreset, PosterMotif} from '../types/movie';

export const GENRES: Genre[] = [
  'All',
  'Sci-Fi',
  'Drama',
  'Thriller',
  'Action',
  'Mystery',
  'Animation',
];

export const MOVIE_GENRES: MovieGenre[] = [
  'Sci-Fi',
  'Drama',
  'Thriller',
  'Action',
  'Mystery',
  'Animation',
];

export const PALETTE_PRESETS: Record<PaletteKey, PalettePreset> = {
  obsidian: {
    key: 'obsidian',
    label: 'Obsidian',
    base: '#0B0D14',
    surface: '#171C2B',
    accent: '#C9B393',
    ink: '#F4F3EF',
  },
  amber: {
    key: 'amber',
    label: 'Amber',
    base: '#16100C',
    surface: '#2A1D13',
    accent: '#E89B4C',
    ink: '#F8F3ED',
  },
  crimson: {
    key: 'crimson',
    label: 'Crimson',
    base: '#140C0E',
    surface: '#261419',
    accent: '#E03131',
    ink: '#F7F3F3',
  },
  coastal: {
    key: 'coastal',
    label: 'Coastal',
    base: '#0D1318',
    surface: '#1A2630',
    accent: '#8CA7C4',
    ink: '#F0F3F5',
  },
  forest: {
    key: 'forest',
    label: 'Forest',
    base: '#0C1411',
    surface: '#15251E',
    accent: '#77BFA3',
    ink: '#F1F6F3',
  },
  indigo: {
    key: 'indigo',
    label: 'Indigo',
    base: '#111122',
    surface: '#1C1E38',
    accent: '#F09D75',
    ink: '#F5F2EC',
  },
};

export const PALETTE_LIST: PalettePreset[] = Object.values(PALETTE_PRESETS);

export const MOTIF_OPTIONS: {key: PosterMotif; label: string}[] = [
  {key: 'orbit', label: 'Orbit'},
  {key: 'aperture', label: 'Frame'},
  {key: 'wave', label: 'Horizon'},
  {key: 'compass', label: 'Compass'},
  {key: 'prism', label: 'Prism'},
  {key: 'cello', label: 'Strings'},
];

/**
 * Shared validation bounds synced with firebase-blueprint.json & firestore.rules.
 */
export const MOVIE_LIMITS = {
  titleMax: 120,
  secondaryGenreMax: 40,
  languageMax: 60,
  countryMax: 60,
  directorMax: 100,
  castMaxCount: 10,
  castItemMax: 80,
  certificationMax: 16,
  taglineMax: 200,
  synopsisMax: 2000,
  urlMax: 1000,
  awardsMax: 160,
  yearMin: 1888,
  yearMax: 2035,
  runtimeMin: 1,
  runtimeMax: 999,
  ratingMin: 0,
  ratingMax: 10,
} as const;

export function formatRuntime(minutes: number): string {
  const safe = Math.max(1, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}
