export type Genre =
  | 'All'
  | 'Sci-Fi'
  | 'Drama'
  | 'Thriller'
  | 'Action'
  | 'Mystery'
  | 'Animation';

export type MovieGenre = Exclude<Genre, 'All'>;

export type SortOption = 'newestAdded' | 'rating' | 'year' | 'shortest';

export type PaletteKey = 'obsidian' | 'amber' | 'crimson' | 'coastal' | 'forest' | 'indigo';

export type PosterMotif = 'orbit' | 'cello' | 'wave' | 'aperture' | 'compass' | 'prism';

export interface PalettePreset {
  key: PaletteKey;
  label: string;
  base: string;
  surface: string;
  accent: string;
  ink: string;
}

export interface Movie {
  id: string;
  ownerId: string;
  title: string;
  year: number;
  runtimeMinutes: number;
  runtimeLabel: string;
  genre: MovieGenre;
  secondaryGenre: string;
  rating: number;
  language: string;
  country: string;
  director: string;
  cast: string[];
  certification: string;
  tagline: string;
  synopsis: string;
  videoUrl: string;
  posterUrl: string;
  backdropUrl: string;
  paletteKey: PaletteKey;
  palette: PalettePreset;
  motif: PosterMotif;
  inWatchlist: boolean;
  userRating: number;
  featuredHero: boolean;
  awards: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface MovieFormInput {
  title: string;
  year: number;
  runtimeMinutes: number;
  genre: MovieGenre;
  secondaryGenre: string;
  rating: number;
  language: string;
  country: string;
  director: string;
  cast: string[];
  certification: string;
  tagline: string;
  synopsis: string;
  videoUrl: string;
  posterUrl: string;
  backdropUrl: string;
  paletteKey: PaletteKey;
  motif: PosterMotif;
  inWatchlist: boolean;
  featuredHero: boolean;
  awards: string;
}
