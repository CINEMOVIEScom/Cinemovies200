import {Bookmark, Check, Star} from 'lucide-react';
import {Movie} from '../types/movie';
import {ArtworkPoster} from './ArtworkPoster';

interface MovieCardProps {
  movie: Movie;
  onOpenDetails: (movie: Movie) => void;
  onToggleWatchlist: (movieId: string) => void;
}

export function MovieCard({
  movie,
  onOpenDetails,
  onToggleWatchlist,
}: MovieCardProps) {
  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-white/[0.06] bg-[#141419] transition-colors duration-200 group-hover:border-white/20">
        <button
          type="button"
          onClick={() => onOpenDetails(movie)}
          aria-label={`View details for ${movie.title}`}
          className="block h-full w-full cursor-pointer text-left focus-visible:outline-offset-0"
        >
          <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.035]">
            <ArtworkPoster movie={movie} variant="poster" />
          </div>
        </button>

        {/* Quiet corner bookmark affordance */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatchlist(movie.id);
          }}
          aria-label={
            movie.inWatchlist
              ? `Remove ${movie.title} from watchlist`
              : `Save ${movie.title} to watchlist`
          }
          aria-pressed={movie.inWatchlist}
          className={`absolute top-3 right-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border backdrop-blur-md transition-colors duration-150 ${
            movie.inWatchlist
              ? 'border-[#E03131] bg-[#E03131] text-white'
              : 'border-white/15 bg-[#08080A]/65 text-white/90 hover:bg-[#08080A]/90'
          }`}
        >
          {movie.inWatchlist ? (
            <Check className="h-4 w-4" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Unboxed editorial metadata below poster */}
      <div className="mt-3 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenDetails(movie)}
            className="cursor-pointer truncate text-left font-display text-[17px] font-semibold tracking-tight text-[#F4F3EF] transition-colors hover:text-white"
          >
            {movie.title}
          </button>

          <span className="inline-flex shrink-0 items-center gap-1 pt-0.5 text-xs font-medium text-[#F4C462] tabular-nums">
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {movie.rating.toFixed(1)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#9E9DA8] tabular-nums">
          <span>{movie.genre}</span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span>{movie.year}</span>
          <span aria-hidden="true" className="text-white/25">·</span>
          <span>{movie.runtimeLabel}</span>
          {movie.videoUrl && (
            <>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span className="text-[#D4D3DC]">Cloud</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
