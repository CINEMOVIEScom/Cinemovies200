import {Link2, X} from 'lucide-react';
import {FormEvent, useEffect, useMemo, useState} from 'react';
import {
  MOTIF_OPTIONS,
  MOVIE_GENRES,
  MOVIE_LIMITS,
  PALETTE_LIST,
  PALETTE_PRESETS,
} from '../data/movies';
import {
  isValidHttpUrl,
  resolveCloudImageUrl,
  resolveCloudVideo,
} from '../lib/cloudMedia';
import {
  Movie,
  MovieFormInput,
  MovieGenre,
  PaletteKey,
  PosterMotif,
} from '../types/movie';

interface AddFilmModalProps {
  open: boolean;
  editingMovie: Movie | null;
  saving: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (data: MovieFormInput, editingId?: string) => Promise<void>;
}

const currentYear = new Date().getFullYear();

export function AddFilmModal({
  open,
  editingMovie,
  saving,
  errorMessage,
  onClose,
  onSubmit,
}: AddFilmModalProps) {
  const [title, setTitle] = useState('');
  const [year, setYear] = useState(String(currentYear));
  const [runtimeMinutes, setRuntimeMinutes] = useState('120');
  const [genre, setGenre] = useState<MovieGenre>('Drama');
  const [secondaryGenre, setSecondaryGenre] = useState('');
  const [rating, setRating] = useState('8.0');
  const [language, setLanguage] = useState('');
  const [country, setCountry] = useState('');
  const [director, setDirector] = useState('');
  const [castInput, setCastInput] = useState('');
  const [certification, setCertification] = useState('PG-13');
  const [tagline, setTagline] = useState('');
  const [synopsis, setSynopsis] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [backdropUrl, setBackdropUrl] = useState('');
  const [paletteKey, setPaletteKey] = useState<PaletteKey>('obsidian');
  const [motif, setMotif] = useState<PosterMotif>('aperture');
  const [inWatchlist, setInWatchlist] = useState(false);
  const [featuredHero, setFeaturedHero] = useState(false);
  const [awards, setAwards] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLocalError(null);
    setPreviewError(false);

    if (editingMovie) {
      setTitle(editingMovie.title);
      setYear(String(editingMovie.year));
      setRuntimeMinutes(String(editingMovie.runtimeMinutes));
      setGenre(editingMovie.genre);
      setSecondaryGenre(editingMovie.secondaryGenre);
      setRating(String(editingMovie.rating));
      setLanguage(editingMovie.language);
      setCountry(editingMovie.country);
      setDirector(editingMovie.director);
      setCastInput(editingMovie.cast.join(', '));
      setCertification(editingMovie.certification);
      setTagline(editingMovie.tagline);
      setSynopsis(editingMovie.synopsis);
      setVideoUrl(editingMovie.videoUrl);
      setPosterUrl(editingMovie.posterUrl);
      setBackdropUrl(editingMovie.backdropUrl);
      setPaletteKey(editingMovie.paletteKey);
      setMotif(editingMovie.motif);
      setInWatchlist(editingMovie.inWatchlist);
      setFeaturedHero(editingMovie.featuredHero);
      setAwards(editingMovie.awards);
    } else {
      setTitle('');
      setYear(String(currentYear));
      setRuntimeMinutes('120');
      setGenre('Drama');
      setSecondaryGenre('');
      setRating('8.0');
      setLanguage('');
      setCountry('');
      setDirector('');
      setCastInput('');
      setCertification('PG-13');
      setTagline('');
      setSynopsis('');
      setVideoUrl('');
      setPosterUrl('');
      setBackdropUrl('');
      setPaletteKey('obsidian');
      setMotif('aperture');
      setInWatchlist(false);
      setFeaturedHero(true);
      setAwards('');
    }
  }, [open, editingMovie]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, saving, onClose]);

  const detectedVideo = useMemo(() => resolveCloudVideo(videoUrl), [videoUrl]);
  const resolvedPosterPreview = useMemo(
    () => resolveCloudImageUrl(posterUrl),
    [posterUrl],
  );

  useEffect(() => {
    setPreviewError(false);
  }, [resolvedPosterPreview]);

  if (!open) return null;

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setLocalError('Please enter a film title.');
      return;
    }
    if (trimmedTitle.length > MOVIE_LIMITS.titleMax) {
      setLocalError(`Title must be ${MOVIE_LIMITS.titleMax} characters or fewer.`);
      return;
    }

    const parsedYear = Number.parseInt(year, 10);
    if (
      !Number.isInteger(parsedYear) ||
      parsedYear < MOVIE_LIMITS.yearMin ||
      parsedYear > MOVIE_LIMITS.yearMax
    ) {
      setLocalError(
        `Year must be between ${MOVIE_LIMITS.yearMin} and ${MOVIE_LIMITS.yearMax}.`,
      );
      return;
    }

    const parsedRuntime = Number.parseInt(runtimeMinutes, 10);
    if (
      !Number.isInteger(parsedRuntime) ||
      parsedRuntime < MOVIE_LIMITS.runtimeMin ||
      parsedRuntime > MOVIE_LIMITS.runtimeMax
    ) {
      setLocalError(
        `Runtime must be between ${MOVIE_LIMITS.runtimeMin} and ${MOVIE_LIMITS.runtimeMax} minutes.`,
      );
      return;
    }

    const parsedRating = Number.parseFloat(rating);
    if (
      !Number.isFinite(parsedRating) ||
      parsedRating < MOVIE_LIMITS.ratingMin ||
      parsedRating > MOVIE_LIMITS.ratingMax
    ) {
      setLocalError('Rating must be a number between 0 and 10.');
      return;
    }

    if (!isValidHttpUrl(videoUrl)) {
      setLocalError('Cloud video URL must start with https:// or http://.');
      return;
    }
    if (!isValidHttpUrl(posterUrl)) {
      setLocalError('Poster image URL must start with https:// or http://.');
      return;
    }
    if (!isValidHttpUrl(backdropUrl)) {
      setLocalError('Backdrop image URL must start with https:// or http://.');
      return;
    }

    const cast = castInput
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean)
      .slice(0, MOVIE_LIMITS.castMaxCount)
      .map((name) => name.slice(0, MOVIE_LIMITS.castItemMax));

    await onSubmit(
      {
        title: trimmedTitle,
        year: parsedYear,
        runtimeMinutes: parsedRuntime,
        genre,
        secondaryGenre: secondaryGenre.trim().slice(0, MOVIE_LIMITS.secondaryGenreMax),
        rating: Math.round(parsedRating * 10) / 10,
        language: language.trim().slice(0, MOVIE_LIMITS.languageMax),
        country: country.trim().slice(0, MOVIE_LIMITS.countryMax),
        director: director.trim().slice(0, MOVIE_LIMITS.directorMax),
        cast,
        certification: certification.trim().slice(0, MOVIE_LIMITS.certificationMax),
        tagline: tagline.trim().slice(0, MOVIE_LIMITS.taglineMax),
        synopsis: synopsis.trim().slice(0, MOVIE_LIMITS.synopsisMax),
        videoUrl: videoUrl.trim().slice(0, MOVIE_LIMITS.urlMax),
        posterUrl: posterUrl.trim().slice(0, MOVIE_LIMITS.urlMax),
        backdropUrl: backdropUrl.trim().slice(0, MOVIE_LIMITS.urlMax),
        paletteKey,
        motif,
        inWatchlist,
        featuredHero,
        awards: awards.trim().slice(0, MOVIE_LIMITS.awardsMax),
      },
      editingMovie?.id,
    );
  };

  const displayError = localError || errorMessage;
  const activePalette = PALETTE_PRESETS[paletteKey];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-film-modal-title"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-white/12 bg-[#111115] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#111115]/95 px-6 py-4 backdrop-blur-sm">
          <div>
            <h2
              id="add-film-modal-title"
              className="font-display text-xl font-bold tracking-tight text-[#F4F3EF]"
            >
              {editingMovie ? 'Edit Film' : 'Add Film'}
            </h2>
            <p className="mt-0.5 text-xs text-[#9E9DA8]">
              Add details and paste cloud links for video, poster, or backdrop.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close form"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#C9C8D3] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-6 p-6">
          {displayError && (
            <div
              role="alert"
              className="rounded-lg border border-[#E03131]/40 bg-[#E03131]/10 px-4 py-3 text-sm text-[#FFB4B4]"
            >
              {displayError}
            </div>
          )}

          {/* Cloud URLs Section */}
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#0C0C10] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F4F3EF]">
              <Link2 className="h-4 w-4 text-[#E03131]" aria-hidden="true" />
              <span>Cloud Media URLs</span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="film-video-url" className="text-xs font-medium text-[#D4D3DC]">
                  Cloud Video / Stream URL
                </label>
                {detectedVideo && (
                  <span className="text-xs text-[#F4C462]">
                    Detected: {detectedVideo.label}
                  </span>
                )}
              </div>
              <input
                id="film-video-url"
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                maxLength={MOVIE_LIMITS.urlMax}
                placeholder="https://drive.google.com/file/d/... or YouTube, Vimeo, Dropbox, direct .mp4"
                className="h-11 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
              />
              <p className="text-xs text-[#8C8B96]">
                Supports Google Drive share links, YouTube, Vimeo, Dropbox, or direct MP4/WebM cloud storage URLs.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_92px]">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="film-poster-url" className="text-xs font-medium text-[#D4D3DC]">
                    Poster Image URL (optional)
                  </label>
                  <input
                    id="film-poster-url"
                    type="url"
                    value={posterUrl}
                    onChange={(e) => setPosterUrl(e.target.value)}
                    maxLength={MOVIE_LIMITS.urlMax}
                    placeholder="https://... (vertical 3:4 poster image or Drive link)"
                    className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="film-backdrop-url" className="text-xs font-medium text-[#D4D3DC]">
                    Backdrop Image URL (optional)
                  </label>
                  <input
                    id="film-backdrop-url"
                    type="url"
                    value={backdropUrl}
                    onChange={(e) => setBackdropUrl(e.target.value)}
                    maxLength={MOVIE_LIMITS.urlMax}
                    placeholder="https://... (widescreen 16:9 image for Hero banner)"
                    className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
                  />
                </div>
              </div>

              {/* Live poster preview */}
              <div className="flex flex-col justify-end">
                <div
                  className="relative aspect-[3/4] w-[92px] overflow-hidden rounded-md border border-white/12"
                  style={{
                    background: `radial-gradient(120% 90% at 72% 18%, ${activePalette.accent}28 0%, ${activePalette.surface} 46%, ${activePalette.base} 100%)`,
                  }}
                >
                  {resolvedPosterPreview && !previewError ? (
                    <img
                      src={resolvedPosterPreview}
                      alt="Poster preview"
                      referrerPolicy="no-referrer"
                      onError={() => setPreviewError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-end p-2">
                      <span className="line-clamp-2 text-[10px] font-medium leading-tight text-white/75">
                        {title.trim() || 'Preview'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Core details */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label htmlFor="film-title" className="text-xs font-medium text-[#D4D3DC]">
                Film Title *
              </label>
              <input
                id="film-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={MOVIE_LIMITS.titleMax}
                placeholder="Enter film title"
                className="h-11 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="film-genre" className="text-xs font-medium text-[#D4D3DC]">
                Primary Genre
              </label>
              <select
                id="film-genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value as MovieGenre)}
                className="h-10 w-full cursor-pointer rounded-md border border-white/12 bg-[#14141A] px-3 text-sm text-[#F4F3EF] focus:border-[#E03131] focus:outline-none"
              >
                {MOVIE_GENRES.map((g) => (
                  <option key={g} value={g} className="bg-[#14141A] text-[#F4F3EF]">
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="film-secondary-genre" className="text-xs font-medium text-[#D4D3DC]">
                Secondary Genre (optional)
              </label>
              <input
                id="film-secondary-genre"
                type="text"
                value={secondaryGenre}
                onChange={(e) => setSecondaryGenre(e.target.value)}
                maxLength={MOVIE_LIMITS.secondaryGenreMax}
                placeholder="e.g. Romance, Adventure"
                className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <label htmlFor="film-year" className="text-xs font-medium text-[#D4D3DC]">
                Year
              </label>
              <input
                id="film-year"
                type="number"
                min={MOVIE_LIMITS.yearMin}
                max={MOVIE_LIMITS.yearMax}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3 text-sm text-[#F4F3EF] tabular-nums focus:border-[#E03131] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="film-runtime" className="text-xs font-medium text-[#D4D3DC]">
                Runtime (min)
              </label>
              <input
                id="film-runtime"
                type="number"
                min={MOVIE_LIMITS.runtimeMin}
                max={MOVIE_LIMITS.runtimeMax}
                value={runtimeMinutes}
                onChange={(e) => setRuntimeMinutes(e.target.value)}
                className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3 text-sm text-[#F4F3EF] tabular-nums focus:border-[#E03131] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="film-rating" className="text-xs font-medium text-[#D4D3DC]">
                Rating (0–10)
              </label>
              <input
                id="film-rating"
                type="number"
                step="0.1"
                min={MOVIE_LIMITS.ratingMin}
                max={MOVIE_LIMITS.ratingMax}
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3 text-sm text-[#F4F3EF] tabular-nums focus:border-[#E03131] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="film-cert" className="text-xs font-medium text-[#D4D3DC]">
                Rating Label
              </label>
              <input
                id="film-cert"
                type="text"
                value={certification}
                onChange={(e) => setCertification(e.target.value)}
                maxLength={MOVIE_LIMITS.certificationMax}
                placeholder="PG-13"
                className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="film-director" className="text-xs font-medium text-[#D4D3DC]">
                Director
              </label>
              <input
                id="film-director"
                type="text"
                value={director}
                onChange={(e) => setDirector(e.target.value)}
                maxLength={MOVIE_LIMITS.directorMax}
                placeholder="Director name"
                className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="film-language" className="text-xs font-medium text-[#D4D3DC]">
                Language
              </label>
              <input
                id="film-language"
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                maxLength={MOVIE_LIMITS.languageMax}
                placeholder="e.g. Sinhala, English"
                className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="film-country" className="text-xs font-medium text-[#D4D3DC]">
                Country
              </label>
              <input
                id="film-country"
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                maxLength={MOVIE_LIMITS.countryMax}
                placeholder="e.g. Sri Lanka"
                className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="film-awards" className="text-xs font-medium text-[#D4D3DC]">
                Awards / Notes (optional)
              </label>
              <input
                id="film-awards"
                type="text"
                value={awards}
                onChange={(e) => setAwards(e.target.value)}
                maxLength={MOVIE_LIMITS.awardsMax}
                placeholder="e.g. 4K Remaster, Director's Cut"
                className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="film-cast" className="text-xs font-medium text-[#D4D3DC]">
              Cast (comma-separated, up to 10)
            </label>
            <input
              id="film-cast"
              type="text"
              value={castInput}
              onChange={(e) => setCastInput(e.target.value)}
              placeholder="Actor One, Actor Two, Actor Three"
              className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="film-tagline" className="text-xs font-medium text-[#D4D3DC]">
              Tagline (optional)
            </label>
            <input
              id="film-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              maxLength={MOVIE_LIMITS.taglineMax}
              placeholder="One-line hook or subtitle"
              className="h-10 w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 text-sm text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="film-synopsis" className="text-xs font-medium text-[#D4D3DC]">
              Synopsis / Personal Notes
            </label>
            <textarea
              id="film-synopsis"
              rows={3}
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              maxLength={MOVIE_LIMITS.synopsisMax}
              placeholder="Write a short description or notes about this film..."
              className="w-full rounded-md border border-white/12 bg-[#14141A] px-3.5 py-2.5 text-sm leading-relaxed text-[#F4F3EF] placeholder:text-[#6D6C78] focus:border-[#E03131] focus:outline-none"
            />
          </div>

          {/* Fallback poster visual theme */}
          <div className="grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-medium text-[#D4D3DC]">
                Fallback Poster Color
              </p>
              <div className="flex flex-wrap gap-2">
                {PALETTE_LIST.map((preset) => (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => setPaletteKey(preset.key)}
                    aria-label={preset.label}
                    aria-pressed={paletteKey === preset.key}
                    className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs transition-colors ${
                      paletteKey === preset.key
                        ? 'border-[#F4F3EF] bg-white/12 text-white'
                        : 'border-white/12 bg-white/[0.02] text-[#A9A8B3] hover:text-white'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{backgroundColor: preset.accent}}
                    />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-[#D4D3DC]">
                Fallback Artwork Motif
              </p>
              <div className="flex flex-wrap gap-2">
                {MOTIF_OPTIONS.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setMotif(option.key)}
                    aria-pressed={motif === option.key}
                    className={`inline-flex h-8 cursor-pointer items-center rounded-md border px-2.5 text-xs transition-colors ${
                      motif === option.key
                        ? 'border-[#F4F3EF] bg-white/12 text-white'
                        : 'border-white/12 bg-white/[0.02] text-[#A9A8B3] hover:text-white'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-6 border-t border-white/10 pt-5">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#D4D3DC]">
              <input
                type="checkbox"
                checked={featuredHero}
                onChange={(e) => setFeaturedHero(e.target.checked)}
                className="h-4 w-4 accent-[#E03131]"
              />
              <span>Feature in Hero Spotlight</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#D4D3DC]">
              <input
                type="checkbox"
                checked={inWatchlist}
                onChange={(e) => setInWatchlist(e.target.checked)}
                className="h-4 w-4 accent-[#E03131]"
              />
              <span>Save to Watchlist</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="inline-flex h-10 cursor-pointer items-center rounded-md border border-white/15 px-5 text-sm font-medium text-[#D6D5DE] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 cursor-pointer items-center rounded-md bg-[#E03131] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C92A2A] disabled:opacity-60"
            >
              {saving
                ? 'Saving...'
                : editingMovie
                  ? 'Save Changes'
                  : 'Add Film'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
