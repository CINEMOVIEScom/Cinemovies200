import {ExternalLink, Pencil, X} from 'lucide-react';
import {useEffect, useMemo} from 'react';
import {resolveCloudImageUrl, resolveCloudVideo} from '../lib/cloudMedia';
import {Movie} from '../types/movie';
import {ArtworkPoster} from './ArtworkPoster';

interface TrailerModalProps {
  movie: Movie | null;
  onClose: () => void;
  onEditFilm: (movie: Movie) => void;
}

export function TrailerModal({movie, onClose, onEditFilm}: TrailerModalProps) {
  useEffect(() => {
    if (!movie) return;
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
  }, [movie, onClose]);

  const videoSource = useMemo(
    () => (movie ? resolveCloudVideo(movie.videoUrl) : null),
    [movie],
  );
  const posterThumb = useMemo(
    () =>
      movie
        ? resolveCloudImageUrl(movie.backdropUrl || movie.posterUrl)
        : undefined,
    [movie],
  );

  if (!movie) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl overflow-hidden rounded-xl border border-white/15 bg-[#08080A] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="min-w-0">
            <h2
              id="player-modal-title"
              className="truncate font-display text-base font-semibold text-[#F4F3EF]"
            >
              {movie.title}
            </h2>
            <p className="text-xs text-[#9E9DA8] tabular-nums">
              {movie.year} · {movie.genre} · {movie.runtimeLabel}
              {videoSource ? ` · ${videoSource.label}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video player"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#D4D3DC] transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Video stage */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
          {videoSource?.kind === 'video' ? (
            <video
              key={videoSource.src}
              src={videoSource.src}
              poster={posterThumb}
              controls
              autoPlay
              playsInline
              className="h-full w-full bg-black object-contain"
            />
          ) : videoSource?.kind === 'iframe' ? (
            <iframe
              key={videoSource.src}
              src={videoSource.src}
              title={movie.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className="h-full w-full border-0 bg-black"
            />
          ) : videoSource?.kind === 'external' ? (
            <div className="relative flex h-full w-full items-center justify-center">
              <div className="absolute inset-0 opacity-45">
                <ArtworkPoster
                  movie={movie}
                  variant="backdrop"
                  showTitleOnFallback={false}
                />
              </div>
              <div className="relative z-10 flex max-w-md flex-col items-center rounded-xl border border-white/15 bg-[#0C0C10]/90 p-8 text-center backdrop-blur-md">
                <p className="font-display text-xl font-semibold text-[#F4F3EF]">
                  Open Cloud Stream
                </p>
                <p className="mt-2 text-sm text-[#A9A8B3]">
                  This cloud host plays best in its native player. Open the original link to stream.
                </p>
                <a
                  href={videoSource.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex h-11 items-center gap-2 rounded-md bg-[#E03131] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C92A2A]"
                >
                  <span>Open Cloud Link</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <div className="relative flex h-full w-full items-center justify-center">
              <div className="absolute inset-0 opacity-45">
                <ArtworkPoster
                  movie={movie}
                  variant="backdrop"
                  showTitleOnFallback={false}
                />
              </div>
              <div className="relative z-10 flex max-w-md flex-col items-center rounded-xl border border-white/15 bg-[#0C0C10]/90 p-8 text-center backdrop-blur-md">
                <p className="font-display text-xl font-semibold text-[#F4F3EF]">
                  No cloud video URL added yet
                </p>
                <p className="mt-2 text-sm text-[#A9A8B3]">
                  Add a Google Drive, YouTube, Vimeo, Dropbox, or direct MP4 link to play this film here.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEditFilm(movie);
                  }}
                  className="mt-6 inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-[#E03131] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#C92A2A]"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Add Cloud URL</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0D0D11] px-5 py-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditFilm(movie);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#C9C8D3] transition-colors hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit Film & Cloud URL</span>
          </button>

          {videoSource && (
            <a
              href={movie.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4C462] transition-colors hover:text-white"
            >
              <span>Open Original Cloud Link</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
