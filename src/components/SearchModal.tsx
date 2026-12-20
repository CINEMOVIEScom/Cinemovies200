import {Search, Star, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {Movie} from '../types/movie';
import {ArtworkPoster} from './ArtworkPoster';

interface SearchModalProps {
  open: boolean;
  movies: Movie[];
  onClose: () => void;
  onSelectMovie: (movie: Movie) => void;
}

export function SearchModal({
  open,
  movies,
  onClose,
  onSelectMovie,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return movies.slice(0, 6);
    return movies.filter(
      (movie) =>
        movie.title.toLowerCase().includes(trimmed) ||
        movie.director.toLowerCase().includes(trimmed) ||
        movie.genre.toLowerCase().includes(trimmed) ||
        movie.secondaryGenre.toLowerCase().includes(trimmed) ||
        movie.language.toLowerCase().includes(trimmed) ||
        String(movie.year).includes(trimmed) ||
        movie.cast.some((actor) => actor.toLowerCase().includes(trimmed)),
    );
  }, [movies, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-16 pb-8 backdrop-blur-sm sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search films"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-white/12 bg-[#111115] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
          <Search className="h-4 w-4 shrink-0 text-[#9E9DA8]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, director, actor, genre, or year..."
            className="w-full bg-transparent text-sm text-[#F4F3EF] placeholder:text-[#7A7986] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#9E9DA8] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 sm:p-4">
          <p className="mb-2 px-2 text-xs text-[#8C8B96]">
            {query.trim()
              ? `${results.length} ${results.length === 1 ? 'film' : 'films'} found`
              : 'Recommended Titles'}
          </p>

          {results.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-[#C4C3CE]">
                No films match “{query.trim()}”.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-3 cursor-pointer text-xs font-medium text-[#E03131] hover:underline"
              >
                Clear search
              </button>
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((movie) => (
                <li key={movie.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectMovie(movie);
                      onClose();
                    }}
                    className="flex w-full cursor-pointer items-center gap-4 rounded-lg p-2 text-left transition-colors hover:bg-white/[0.06]"
                  >
                    <div className="h-16 w-12 shrink-0 overflow-hidden rounded bg-[#08080A]">
                      <ArtworkPoster
                        movie={movie}
                        variant="poster"
                        showTitleOnFallback={false}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-base font-semibold text-[#F4F3EF]">
                        {movie.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#9E9DA8] tabular-nums">
                        {movie.genre} · {movie.year} · {movie.runtimeLabel} · {movie.director}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 pr-2 text-xs font-medium text-[#F4C462] tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      {movie.rating.toFixed(1)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
