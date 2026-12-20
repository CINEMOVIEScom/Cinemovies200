import {useEffect, useState} from 'react';
import {resolveCloudImageUrl} from '../lib/cloudMedia';
import {Movie, PosterMotif} from '../types/movie';

interface ArtworkPosterProps {
  movie: Movie;
  variant?: 'poster' | 'backdrop';
  className?: string;
  showTitleOnFallback?: boolean;
}

function MotifSvg({motif, color}: {motif: PosterMotif; color: string}) {
  switch (motif) {
    case 'orbit':
      return (
        <svg viewBox="0 0 300 400" className="h-full w-full opacity-90" aria-hidden="true">
          <circle cx="150" cy="185" r="96" fill="none" stroke={color} strokeWidth="0.8" opacity="0.35" />
          <circle cx="150" cy="185" r="64" fill="none" stroke={color} strokeWidth="1.2" opacity="0.55" />
          <ellipse
            cx="150"
            cy="185"
            rx="132"
            ry="34"
            fill="none"
            stroke={color}
            strokeWidth="1.2"
            transform="rotate(-18 150 185)"
            opacity="0.8"
          />
          <circle cx="150" cy="185" r="24" fill={color} opacity="0.18" />
          <circle cx="240" cy="153" r="4" fill={color} />
          <line x1="150" y1="62" x2="150" y2="308" stroke={color} strokeWidth="0.5" opacity="0.25" />
        </svg>
      );
    case 'cello':
      return (
        <svg viewBox="0 0 300 400" className="h-full w-full opacity-90" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <line
              key={i}
              x1={126 + i * 16}
              y1="40"
              x2={126 + i * 16}
              y2="360"
              stroke={color}
              strokeWidth="0.9"
              opacity={0.35 + i * 0.14}
            />
          ))}
          <circle cx="150" cy="195" r="78" fill="none" stroke={color} strokeWidth="1.1" opacity="0.55" />
          <line x1="56" y1="242" x2="244" y2="142" stroke={color} strokeWidth="1.8" opacity="0.85" />
          <circle cx="150" cy="195" r="10" fill={color} opacity="0.3" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 300 400" className="h-full w-full opacity-90" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M -20 ${130 + i * 32} Q 75 ${105 + i * 32}, 150 ${130 + i * 32} T 320 ${130 + i * 32}`}
              fill="none"
              stroke={color}
              strokeWidth={i === 2 ? '1.8' : '0.9'}
              opacity={0.22 + i * 0.1}
            />
          ))}
          <circle cx="150" cy="116" r="28" fill={color} opacity="0.2" />
          <circle cx="150" cy="116" r="10" fill={color} opacity="0.7" />
        </svg>
      );
    case 'aperture':
      return (
        <svg viewBox="0 0 300 400" className="h-full w-full opacity-90" aria-hidden="true">
          <rect x="64" y="88" width="172" height="224" fill="none" stroke={color} strokeWidth="1" opacity="0.45" />
          <rect x="88" y="112" width="124" height="176" fill="none" stroke={color} strokeWidth="0.8" opacity="0.3" />
          <circle cx="150" cy="200" r="56" fill="none" stroke={color} strokeWidth="1.2" opacity="0.7" />
          <line x1="150" y1="70" x2="150" y2="330" stroke={color} strokeWidth="0.6" opacity="0.3" />
          <line x1="48" y1="200" x2="252" y2="200" stroke={color} strokeWidth="0.6" opacity="0.3" />
          <circle cx="150" cy="200" r="8" fill={color} />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 300 400" className="h-full w-full opacity-90" aria-hidden="true">
          <polygon
            points="150,78 176,196 150,312 124,196"
            fill="none"
            stroke={color}
            strokeWidth="1.2"
            opacity="0.7"
          />
          <polygon points="150,78 164,196 150,196" fill={color} opacity="0.4" />
          <circle cx="150" cy="196" r="88" fill="none" stroke={color} strokeWidth="0.8" opacity="0.35" />
          <line x1="50" y1="196" x2="250" y2="196" stroke={color} strokeWidth="0.6" opacity="0.35" />
          <circle cx="150" cy="196" r="5" fill={color} />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 300 400" className="h-full w-full opacity-90" aria-hidden="true">
          <polygon points="150,82 246,274 54,274" fill="none" stroke={color} strokeWidth="1.2" opacity="0.75" />
          <polygon points="150,126 210,256 90,256" fill={color} opacity="0.1" />
          <circle cx="150" cy="208" r="34" fill="none" stroke={color} strokeWidth="1" opacity="0.55" />
          <line x1="32" y1="226" x2="150" y2="178" stroke={color} strokeWidth="1" opacity="0.45" />
          <line x1="150" y1="178" x2="268" y2="198" stroke={color} strokeWidth="1.5" opacity="0.85" />
        </svg>
      );
  }
}

export function ArtworkPoster({
  movie,
  variant = 'poster',
  className = '',
  showTitleOnFallback = true,
}: ArtworkPosterProps) {
  const [imgError, setImgError] = useState(false);

  const rawUrl =
    variant === 'backdrop'
      ? movie.backdropUrl || movie.posterUrl
      : movie.posterUrl || movie.backdropUrl;
  const imageUrl = resolveCloudImageUrl(rawUrl);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  if (imageUrl && !imgError) {
    return (
      <img
        src={imageUrl}
        alt={`${movie.title} (${movie.year}) ${variant === 'backdrop' ? 'film backdrop' : 'poster'}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative h-full w-full overflow-hidden film-grain ${className}`}
      style={{
        background: `radial-gradient(120% 90% at 72% 18%, ${movie.palette.accent}26 0%, ${movie.palette.surface} 46%, ${movie.palette.base} 100%)`,
      }}
    >
      <div className="pointer-events-none absolute inset-0">
        <MotifSvg motif={movie.motif} color={movie.palette.accent} />
      </div>

      {showTitleOnFallback && variant === 'poster' && (
        <div className="relative flex h-full w-full flex-col justify-between p-5">
          <div className="flex items-center justify-between text-[11px] font-medium tracking-wide text-white/60 tabular-nums">
            <span>{movie.year}</span>
            <span>{movie.genre}</span>
          </div>

          <div className="space-y-1.5">
            {movie.director ? (
              <p className="text-[11px] text-white/60">Dir. {movie.director}</p>
            ) : null}
            <h4
              className="font-display text-2xl font-semibold leading-[1.08] tracking-tight text-balance"
              style={{color: movie.palette.ink}}
            >
              {movie.title}
            </h4>
          </div>
        </div>
      )}
    </div>
  );
}
