import {Play, Star, Trash2, X} from 'lucide-react';
import {useEffect} from 'react';
import {Movie} from '../types/movie';
import {ArtworkPoster} from './ArtworkPoster';

interface WatchlistDrawerProps {
  open: boolean;
  movies: Movie[];
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
  onWatchTrailer: (movie: Movie) => void;
  onRemove: (movieId: string) => void;
  onAddFilm: () => void;
}

export function WatchlistDrawer({
  open,
  movies,
  onClose,
  onSelectMovie,
  onWatchTrailer,
  onRemove,
  onAddFilm,
}: WatchlistDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Your Watchlist"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0E0E12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F4F3EF]">
              Watchlist
            </h2>
            <p className="mt-0.5 text-xs text-[#9E9DA8] tabular-nums">
              {movies.length} {movies.length === 1 ? 'film saved' : 'films saved'} in your cloud library
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close watchlist"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-[#C9C8D3] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {movies.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <p className="font-display text-lg font-semibold text-[#F4F3EF]">
                Your watchlist is empty
              </p>
              <p className="mt-2 max-w-[32ch] text-sm leading-relaxed text-[#9E9DA8]">
                Bookmark any film from your library or add a new one with a cloud link.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAddFilm();
                }}
                className="mt-6 inline-flex h-10 cursor-pointer items-center rounded-md bg-[#E03131] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#C92A2A]"
              >
                Add Film
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {movies.map((movie) => (
                <li key={movie.id} className="flex gap-4 py-4 first:pt-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectMovie(movie);
                    }}
                    className="h-24 w-[68px] shrink-0 cursor-pointer overflow-hidden rounded-md bg-[#18181D]"
                    aria-label={`Open ${movie.title}`}
                  >
                    <ArtworkPoster
                      movie={movie}
                      variant="poster"
                      showTitleOnFallback={false}
                    />
                  </button>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectMovie(movie);
                        }}
                        className="cursor-pointer truncate text-left font-display text-base font-semibold text-[#F4F3EF] hover:text-white"
                      >
                        {movie.title}
                      </button>
                      <p className="mt-0.5 text-xs text-[#9E9DA8] tabular-nums">
                        {movie.genre} · {movie.year} · {movie.runtimeLabel}
                      </p>
                      <div className="mt-1 flex items-center gap-3 text-xs tabular-nums">
                        <span className="inline-flex items-center gap-1 text-[#F4C462]">
                          <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                          {movie.rating.toFixed(1)}
                        </span>
                        {movie.userRating > 0 && (
                          <span className="text-[#C9C8D3]">
                            Your score: {movie.userRating}/5
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onWatchTrailer(movie);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#E03131] transition-colors hover:text-[#FF5C5C]"
                      >
                        <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>{movie.videoUrl ? 'Play' : 'Add URL'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemove(movie.id)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs text-[#9E9DA8] transition-colors hover:text-white"
                        aria-label={`Remove ${movie.title} from watchlist`}
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
