import {Bookmark, Check, ChevronLeft, ChevronRight, Info, Play, Star} from 'lucide-react';
import {Movie} from '../types/movie';
import {ArtworkPoster} from './ArtworkPoster';

interface HeroSpotlightProps {
  movies: Movie[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onWatchTrailer: (movie: Movie) => void;
  onOpenDetails: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
}

export function HeroSpotlight({
  movies,
  activeIndex,
  onSelectIndex,
  onWatchTrailer,
  onOpenDetails,
  onToggleWatchlist,
}: HeroSpotlightProps) {
  const safeIndex = activeIndex >= movies.length ? 0 : activeIndex;
  const movie = movies[safeIndex];
  if (!movie) return null;

  const handlePrev = () => {
    onSelectIndex((safeIndex - 1 + movies.length) % movies.length);
  };

  const handleNext = () => {
    onSelectIndex((safeIndex + 1) % movies.length);
  };

  return (
    <section
      id="discover"
      aria-label="Featured film spotlight"
      className="relative flex min-h-[540px] w-full items-end overflow-hidden bg-[#08080A] sm:min-h-[600px] lg:min-h-[660px]"
    >
      {movies.map((item, idx) => (
        <div
          key={item.id}
          aria-hidden={idx !== safeIndex}
          className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ease-out ${
            idx === safeIndex ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <ArtworkPoster
            movie={item}
            variant="backdrop"
            showTitleOnFallback={false}
            className="h-full w-full object-center"
          />
        </div>
      ))}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08080A]/94 via-[#08080A]/64 to-[#08080A]/14"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080A] via-[#08080A]/28 to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-5 pt-28 pb-14 sm:px-8 sm:pb-16 lg:flex-row lg:items-end lg:justify-between lg:px-12 lg:pb-20">
        <div className="max-w-2xl space-y-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-wide text-[#D4D3DC]">
            <span>Featured</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span>{movie.genre}</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="tabular-nums">{movie.year}</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="tabular-nums">{movie.runtimeLabel}</span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="inline-flex items-center gap-1 text-[#F4C462] tabular-nums">
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {movie.rating.toFixed(1)}
            </span>
          </div>

          <h1
            className="font-display font-bold tracking-tight text-[#F4F3EF] text-balance"
            style={{fontSize: 'clamp(2.5rem, 5vw, 4.25rem)', lineHeight: 1.04}}
          >
            {movie.title}
          </h1>

          {(movie.synopsis || movie.tagline) && (
            <p className="max-w-[58ch] text-[15px] leading-relaxed text-[#C9C8D3] sm:text-base">
              {movie.synopsis || movie.tagline}
            </p>
          )}

          {(movie.director || movie.awards) && (
            <p className="text-xs text-[#9E9DA8]">
              {movie.director ? (
                <>
                  Directed by <span className="text-[#E4E3EC]">{movie.director}</span>
                </>
              ) : null}
              {movie.director && movie.awards ? (
                <span aria-hidden="true" className="mx-2 text-white/30">·</span>
              ) : null}
              {movie.awards ? <span>{movie.awards}</span> : null}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onWatchTrailer(movie)}
              className="inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-md bg-[#E03131] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C92A2A] whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{movie.videoUrl ? 'Play Film' : 'Add Cloud URL'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist(movie.id)}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-[#F4F3EF] backdrop-blur-sm transition-colors hover:bg-white/12 whitespace-nowrap shrink-0"
            >
              {movie.inWatchlist ? (
                <>
                  <Check className="h-4 w-4 text-[#F4C462]" aria-hidden="true" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  <span>Save to Watchlist</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenDetails(movie)}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium text-[#D6D5DE] transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0"
            >
              <Info className="h-4 w-4" aria-hidden="true" />
              <span>Details</span>
            </button>
          </div>
        </div>

        {movies.length > 1 && (
          <div className="flex items-center gap-4 self-start lg:self-end">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium tabular-nums">
              {movies.slice(0, 4).map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-label={`Show featured film ${idx + 1}: ${item.title}`}
                  aria-current={idx === safeIndex ? 'true' : undefined}
                  className={`max-w-[160px] cursor-pointer truncate border-b pb-1 transition-colors whitespace-nowrap shrink-0 ${
                    idx === safeIndex
                      ? 'border-[#E03131] text-[#F4F3EF]'
                      : 'border-white/15 text-[#9E9DA8] hover:border-white/40 hover:text-white'
                  }`}
                >
                  0{idx + 1}. {item.title}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured film"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-black/30 text-[#F4F3EF] transition-colors hover:bg-white/15"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured film"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-black/30 text-[#F4F3EF] transition-colors hover:bg-white/15"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
