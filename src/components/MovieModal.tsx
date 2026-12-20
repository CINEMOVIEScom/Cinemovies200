import {Bookmark, Check, ExternalLink, Pencil, Play, Star, Trash2, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Movie} from '../types/movie';
import {ArtworkPoster} from './ArtworkPoster';

interface MovieModalProps {
  movie: Movie | null;
  relatedMovies: Movie[];
  saved: boolean;
  userRating: number;
  deleting: boolean;
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
  onWatchTrailer: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
  onRateMovie: (movieId: string, rating: number) => void;
  onEditMovie: (movie: Movie) => void;
  onDeleteMovie: (movieId: string) => Promise<void>;
}

export function MovieModal({
  movie,
  relatedMovies,
  saved,
  userRating,
  deleting,
  onClose,
  onSelectMovie,
  onWatchTrailer,
  onToggleWatchlist,
  onRateMovie,
  onEditMovie,
  onDeleteMovie,
}: MovieModalProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    setConfirmingDelete(false);
  }, [movie?.id]);

  useEffect(() => {
    if (!movie) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !deleting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [movie, deleting, onClose]);

  if (!movie) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-modal-title"
      onClick={() => {
        if (!deleting) onClose();
      }}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-white/12 bg-[#111115] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={deleting}
          aria-label="Close movie details"
          className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-[#08080A]/80 text-[#F4F3EF] backdrop-blur-sm transition-colors hover:bg-white/15 disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Widescreen header media */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#08080A] sm:aspect-[21/9]">
          <ArtworkPoster
            movie={movie}
            variant="backdrop"
            showTitleOnFallback={false}
            className="h-full w-full object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#111115] via-[#111115]/35 to-transparent"
          />

          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <div className="mb-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#D4D3DC] tabular-nums">
              <span>{movie.genre}</span>
              {movie.secondaryGenre && (
                <>
                  <span aria-hidden="true" className="text-white/30">·</span>
                  <span>{movie.secondaryGenre}</span>
                </>
              )}
              <span aria-hidden="true" className="text-white/30">·</span>
              <span>{movie.year}</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span>{movie.runtimeLabel}</span>
              {movie.certification && (
                <>
                  <span aria-hidden="true" className="text-white/30">·</span>
                  <span>{movie.certification}</span>
                </>
              )}
            </div>

            <h2
              id="movie-modal-title"
              className="font-display text-3xl font-bold tracking-tight text-[#F4F3EF] text-balance sm:text-4xl"
            >
              {movie.title}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-8 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onWatchTrailer(movie)}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-[#E03131] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C92A2A] whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{movie.videoUrl ? 'Play Cloud Video' : 'Add Cloud Video'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWatchlist(movie.id)}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-[#F4F3EF] transition-colors hover:bg-white/12 whitespace-nowrap shrink-0"
              >
                {saved ? (
                  <>
                    <Check className="h-4 w-4 text-[#F4C462]" aria-hidden="true" />
                    <span>In Watchlist</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                    <span>Add to Watchlist</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onEditMovie(movie)}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md border border-white/15 px-4 py-2.5 text-sm font-medium text-[#D6D5DE] transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0"
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                <span>Edit</span>
              </button>
            </div>

            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 text-lg font-semibold text-[#F4C462] tabular-nums">
                <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{movie.rating.toFixed(1)}</span>
                <span className="text-xs font-normal text-[#9E9DA8]">/ 10</span>
              </div>
              <p className="text-[11px] text-[#9E9DA8]">Library Rating</p>
            </div>
          </div>

          {/* Synopsis & credits split */}
          <div className="grid gap-8 md:grid-cols-3">
            <div className="space-y-4 md:col-span-2">
              {movie.tagline && (
                <p className="text-base font-medium text-[#E4E3EC] italic">
                  “{movie.tagline}”
                </p>
              )}
              <p className="text-[15px] leading-relaxed text-[#C0BFCA]">
                {movie.synopsis || 'No synopsis added yet. Click Edit to add notes or a story summary.'}
              </p>

              {movie.awards ? (
                <p className="pt-1 text-xs font-medium text-[#D9A441]">
                  {movie.awards}
                </p>
              ) : null}

              {movie.videoUrl && (
                <div className="pt-1">
                  <a
                    href={movie.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B8B7C2] underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
                  >
                    <span>Open Original Cloud URL</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              {/* Interactive personal rating */}
              <div className="border-t border-white/10 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#F4F3EF]">Your Rating</p>
                    <p className="text-xs text-[#9E9DA8]">
                      {userRating > 0
                        ? `Saved to cloud as ${userRating} out of 5 stars`
                        : 'Select a score to save your rating'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1" role="group" aria-label="Rate this film">
                    {[1, 2, 3, 4, 5].map((value) => {
                      const active = value <= userRating;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => onRateMovie(movie.id, value === userRating ? 0 : value)}
                          aria-label={`Rate ${value} out of 5 stars`}
                          aria-pressed={active}
                          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-white/10"
                        >
                          <Star
                            className={`h-5 w-5 transition-colors ${
                              active ? 'fill-[#F4C462] text-[#F4C462]' : 'text-white/30'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-xs text-[#8C8B96]">Director</dt>
                <dd className="mt-0.5 font-medium text-[#F4F3EF]">
                  {movie.director || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8C8B96]">Cast</dt>
                <dd className="mt-0.5 leading-relaxed text-[#D4D3DC]">
                  {movie.cast.length > 0 ? movie.cast.join(', ') : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#8C8B96]">Language</dt>
                <dd className="mt-0.5 text-[#D4D3DC]">{movie.language || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#8C8B96]">Origin</dt>
                <dd className="mt-0.5 text-[#D4D3DC]">{movie.country || '—'}</dd>
              </div>

              {/* Safe two-step delete */}
              <div className="border-t border-white/10 pt-4">
                {!confirmingDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#9E9DA8] transition-colors hover:text-[#FF6B6B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete Film</span>
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-[#FFB4B4]">
                      Remove this film permanently?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => onDeleteMovie(movie.id)}
                        className="inline-flex h-8 cursor-pointer items-center rounded bg-[#E03131] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#C92A2A] disabled:opacity-60"
                      >
                        {deleting ? 'Deleting...' : 'Confirm Delete'}
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => setConfirmingDelete(false)}
                        className="inline-flex h-8 cursor-pointer items-center rounded border border-white/15 px-3 text-xs text-[#D6D5DE] hover:bg-white/10"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </dl>
          </div>

          {/* Related films */}
          {relatedMovies.length > 0 && (
            <div className="border-t border-white/10 pt-6">
              <h3 className="mb-4 font-display text-lg font-semibold text-[#F4F3EF]">
                More From Your Library
              </h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {relatedMovies.map((related) => (
                  <button
                    key={related.id}
                    type="button"
                    onClick={() => onSelectMovie(related)}
                    className="group flex cursor-pointer items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] p-2 text-left transition-colors hover:border-white/20 hover:bg-white/[0.05]"
                  >
                    <div className="h-16 w-12 shrink-0 overflow-hidden rounded bg-[#08080A]">
                      <ArtworkPoster
                        movie={related}
                        variant="poster"
                        showTitleOnFallback={false}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F4F3EF] group-hover:text-white">
                        {related.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9E9DA8] tabular-nums">
                        {related.genre} · {related.year}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
