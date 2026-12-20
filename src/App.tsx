import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {Film, Plus, SlidersHorizontal} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {AddFilmModal} from './components/AddFilmModal';
import {Header} from './components/Header';
import {HeroSpotlight} from './components/HeroSpotlight';
import {MovieCard} from './components/MovieCard';
import {MovieModal} from './components/MovieModal';
import {SearchModal} from './components/SearchModal';
import {TrailerModal} from './components/TrailerModal';
import {WatchlistDrawer} from './components/WatchlistDrawer';
import {
  GENRES,
  PALETTE_PRESETS,
  formatRuntime,
} from './data/movies';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from './lib/firebase';
import {
  Genre,
  Movie,
  MovieFormInput,
  MovieGenre,
  PaletteKey,
  PosterMotif,
  SortOption,
} from './types/movie';

function createSafeDocId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `film-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function mapDocToMovie(id: string, data: Record<string, unknown>): Movie {
  const paletteKey = (
    typeof data.paletteKey === 'string' && data.paletteKey in PALETTE_PRESETS
      ? data.paletteKey
      : 'obsidian'
  ) as PaletteKey;
  const runtimeMinutes =
    typeof data.runtimeMinutes === 'number' && Number.isFinite(data.runtimeMinutes)
      ? data.runtimeMinutes
      : 120;
  const createdAt = data.createdAt as {toMillis?: () => number} | undefined;
  const updatedAt = data.updatedAt as {toMillis?: () => number} | undefined;

  return {
    id,
    ownerId: typeof data.ownerId === 'string' ? data.ownerId : '',
    title: typeof data.title === 'string' ? data.title : 'Untitled',
    year: typeof data.year === 'number' ? data.year : new Date().getFullYear(),
    runtimeMinutes,
    runtimeLabel: formatRuntime(runtimeMinutes),
    genre: (typeof data.genre === 'string' ? data.genre : 'Drama') as MovieGenre,
    secondaryGenre: typeof data.secondaryGenre === 'string' ? data.secondaryGenre : '',
    rating: typeof data.rating === 'number' ? data.rating : 0,
    language: typeof data.language === 'string' ? data.language : '',
    country: typeof data.country === 'string' ? data.country : '',
    director: typeof data.director === 'string' ? data.director : '',
    cast: Array.isArray(data.cast)
      ? data.cast.filter((item): item is string => typeof item === 'string')
      : [],
    certification: typeof data.certification === 'string' ? data.certification : '',
    tagline: typeof data.tagline === 'string' ? data.tagline : '',
    synopsis: typeof data.synopsis === 'string' ? data.synopsis : '',
    videoUrl: typeof data.videoUrl === 'string' ? data.videoUrl : '',
    posterUrl: typeof data.posterUrl === 'string' ? data.posterUrl : '',
    backdropUrl: typeof data.backdropUrl === 'string' ? data.backdropUrl : '',
    paletteKey,
    palette: PALETTE_PRESETS[paletteKey],
    motif: (typeof data.motif === 'string' ? data.motif : 'aperture') as PosterMotif,
    inWatchlist: Boolean(data.inWatchlist),
    userRating: typeof data.userRating === 'number' ? data.userRating : 0,
    featuredHero: Boolean(data.featuredHero),
    awards: typeof data.awards === 'string' ? data.awards : '',
    createdAtMs: typeof createdAt?.toMillis === 'function' ? createdAt.toMillis() : Date.now(),
    updatedAtMs: typeof updatedAt?.toMillis === 'function' ? updatedAt.toMillis() : Date.now(),
  };
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [movies, setMovies] = useState<Movie[]>([]);
  const [moviesLoading, setMoviesLoading] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  const [heroIndex, setHeroIndex] = useState(0);
  const [selectedGenre, setSelectedGenre] = useState<Genre>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newestAdded');

  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);
  const [trailerMovieId, setTrailerMovieId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [watchlistOpen, setWatchlistOpen] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [savingFilm, setSavingFilm] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deletingFilm, setDeletingFilm] = useState(false);

  // Track Firebase authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setMovies([]);
        setSelectedMovieId(null);
        setTrailerMovieId(null);
        setWatchlistOpen(false);
        setAddModalOpen(false);
      }
    });
    return unsubscribe;
  }, []);

  // Subscribe to owner-scoped Firestore movies collection
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) return;
    setMoviesLoading(true);
    setLibraryError(null);

    const path = `users/${uid}/movies`;
    const moviesQuery = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(100),
    );

    const unsubscribe = onSnapshot(
      moviesQuery,
      (snapshot) => {
        const items = snapshot.docs.map((docSnap) =>
          mapDocToMovie(docSnap.id, docSnap.data() as Record<string, unknown>),
        );
        items.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMovies(items);
        setMoviesLoading(false);
      },
      (error) => {
        setMoviesLoading(false);
        setLibraryError('Unable to load your cloud library right now.');
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [authReady, uid]);

  // Quick search keyboard shortcut ("/")
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (
        e.key === '/' &&
        uid &&
        !isEditable &&
        !selectedMovieId &&
        !trailerMovieId &&
        !watchlistOpen &&
        !addModalOpen
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [uid, selectedMovieId, trailerMovieId, watchlistOpen, addModalOpen]);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Sign-in cancelled.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Google sign-in failed. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign-out failed:', error);
    }
  };

  const handleOpenAddModal = () => {
    setEditingMovie(null);
    setSaveError(null);
    setAddModalOpen(true);
  };

  const handleOpenEditModal = (movie: Movie) => {
    setSelectedMovieId(null);
    setEditingMovie(movie);
    setSaveError(null);
    setAddModalOpen(true);
  };

  const handleSaveFilm = async (input: MovieFormInput, editingId?: string) => {
    if (!uid) return;
    setSavingFilm(true);
    setSaveError(null);

    const movieId = editingId || createSafeDocId();
    const docPath = `users/${uid}/movies/${movieId}`;

    try {
      if (editingId) {
        await updateDoc(doc(db, 'users', uid, 'movies', editingId), {
          title: input.title,
          year: input.year,
          runtimeMinutes: input.runtimeMinutes,
          genre: input.genre,
          secondaryGenre: input.secondaryGenre,
          rating: input.rating,
          language: input.language,
          country: input.country,
          director: input.director,
          cast: input.cast,
          certification: input.certification,
          tagline: input.tagline,
          synopsis: input.synopsis,
          videoUrl: input.videoUrl,
          posterUrl: input.posterUrl,
          backdropUrl: input.backdropUrl,
          paletteKey: input.paletteKey,
          motif: input.motif,
          inWatchlist: input.inWatchlist,
          featuredHero: input.featuredHero,
          awards: input.awards,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'users', uid, 'movies', movieId), {
          ownerId: uid,
          title: input.title,
          year: input.year,
          runtimeMinutes: input.runtimeMinutes,
          genre: input.genre,
          secondaryGenre: input.secondaryGenre,
          rating: input.rating,
          language: input.language,
          country: input.country,
          director: input.director,
          cast: input.cast,
          certification: input.certification,
          tagline: input.tagline,
          synopsis: input.synopsis,
          videoUrl: input.videoUrl,
          posterUrl: input.posterUrl,
          backdropUrl: input.backdropUrl,
          paletteKey: input.paletteKey,
          motif: input.motif,
          inWatchlist: input.inWatchlist,
          userRating: 0,
          featuredHero: input.featuredHero,
          awards: input.awards,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      setAddModalOpen(false);
      setEditingMovie(null);
    } catch (error) {
      setSaveError('Could not save this film. Check your links and try again.');
      handleFirestoreError(
        error,
        editingId ? OperationType.UPDATE : OperationType.CREATE,
        docPath,
      );
    } finally {
      setSavingFilm(false);
    }
  };

  const handleToggleWatchlist = async (movieId: string) => {
    if (!uid) return;
    const target = movies.find((m) => m.id === movieId);
    if (!target) return;

    const docPath = `users/${uid}/movies/${movieId}`;
    try {
      await updateDoc(doc(db, 'users', uid, 'movies', movieId), {
        inWatchlist: !target.inWatchlist,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  };

  const handleRateMovie = async (movieId: string, rating: number) => {
    if (!uid) return;
    const docPath = `users/${uid}/movies/${movieId}`;
    try {
      await updateDoc(doc(db, 'users', uid, 'movies', movieId), {
        userRating: Math.max(0, Math.min(5, Math.round(rating))),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  };

  const handleDeleteMovie = async (movieId: string) => {
    if (!uid) return;
    setDeletingFilm(true);
    const docPath = `users/${uid}/movies/${movieId}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'movies', movieId));
      setSelectedMovieId(null);
      if (trailerMovieId === movieId) setTrailerMovieId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    } finally {
      setDeletingFilm(false);
    }
  };

  const heroMovies = useMemo(() => {
    const pinned = movies.filter((m) => m.featuredHero);
    return pinned.length > 0 ? pinned : movies.slice(0, 1);
  }, [movies]);

  const filteredMovies = useMemo(() => {
    const base = movies.filter(
      (movie) =>
        selectedGenre === 'All' ||
        movie.genre === selectedGenre ||
        movie.secondaryGenre.toLowerCase() === selectedGenre.toLowerCase(),
    );

    return [...base].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'year') return b.year - a.year || b.rating - a.rating;
      if (sortBy === 'shortest') return a.runtimeMinutes - b.runtimeMinutes;
      return b.createdAtMs - a.createdAtMs;
    });
  }, [movies, selectedGenre, sortBy]);

  const watchlistMovies = useMemo(
    () => movies.filter((m) => m.inWatchlist),
    [movies],
  );

  const selectedMovie = useMemo(
    () => movies.find((m) => m.id === selectedMovieId) ?? null,
    [movies, selectedMovieId],
  );

  const trailerMovie = useMemo(
    () => movies.find((m) => m.id === trailerMovieId) ?? null,
    [movies, trailerMovieId],
  );

  const relatedMovies = useMemo(() => {
    if (!selectedMovie) return [];
    return movies
      .filter((m) => m.id !== selectedMovie.id && m.genre === selectedMovie.genre)
      .slice(0, 3);
  }, [movies, selectedMovie]);

  const handleWatchTrailer = (movie: Movie) => {
    setSelectedMovieId(null);
    setTrailerMovieId(movie.id);
  };

  return (
    <div className="min-h-screen bg-[#08080A] text-[#F4F3EF]">
      <Header
        signedIn={Boolean(user)}
        watchlistCount={watchlistMovies.length}
        onOpenAddFilm={handleOpenAddModal}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWatchlist={() => setWatchlistOpen(true)}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main>
        {!authReady ? (
          <section className="flex min-h-[75vh] items-center justify-center px-6 pt-20">
            <p className="text-sm text-[#9E9DA8]">Loading Cinemovies…</p>
          </section>
        ) : !user ? (
          /* Clean sign-in empty theatre state */
          <section
            id="discover"
            className="mx-auto flex min-h-[82vh] max-w-[1440px] flex-col items-center justify-center px-5 pt-28 pb-20 text-center sm:px-8"
          >
            <div className="max-w-xl space-y-6">
              <p className="text-xs font-medium tracking-wide text-[#F4C462]">
                Personal Cloud Cinema Library
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#F4F3EF] text-balance"
                style={{fontSize: 'clamp(2.4rem, 5vw, 3.75rem)', lineHeight: 1.06}}
              >
                Build your own Cinemovies collection
              </h1>
              <p className="mx-auto max-w-[52ch] text-[15px] leading-relaxed text-[#A9A8B3]">
                Sign in with Google to add films, attach cloud video links from Google Drive, YouTube, Vimeo, Dropbox, or direct MP4 URLs, and keep your watchlist synced everywhere.
              </p>

              {authError && (
                <p role="alert" className="text-sm text-[#FF8787]">
                  {authError}
                </p>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={signingIn}
                  className="inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-md bg-[#E03131] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#C92A2A] disabled:opacity-60"
                >
                  <span>{signingIn ? 'Signing in…' : 'Sign In with Google'}</span>
                </button>
              </div>
            </div>
          </section>
        ) : (
          <>
            {/* Hero Spotlight when films exist */}
            {heroMovies.length > 0 ? (
              <HeroSpotlight
                movies={heroMovies}
                activeIndex={heroIndex}
                onSelectIndex={setHeroIndex}
                onWatchTrailer={handleWatchTrailer}
                onOpenDetails={(movie) => setSelectedMovieId(movie.id)}
                onToggleWatchlist={handleToggleWatchlist}
              />
            ) : (
              <section
                id="discover"
                className="mx-auto flex min-h-[60vh] max-w-[1440px] flex-col items-center justify-center px-5 pt-28 pb-16 text-center sm:px-8"
              >
                <div className="flex max-w-lg flex-col items-center space-y-5">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/12 bg-[#121217] text-[#E03131]">
                    <Film className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h1 className="font-display text-3xl font-bold tracking-tight text-[#F4F3EF] text-balance sm:text-4xl">
                    {moviesLoading ? 'Loading your library…' : 'Your film library is empty'}
                  </h1>
                  <p className="text-sm leading-relaxed text-[#A9A8B3]">
                    All default films have been removed. Add your first film with details and a cloud video or poster URL to start watching.
                  </p>
                  {!moviesLoading && (
                    <button
                      type="button"
                      onClick={handleOpenAddModal}
                      className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-[#E03131] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#C92A2A]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add Your First Film</span>
                    </button>
                  )}
                </div>
              </section>
            )}

            {/* Filterable Library Grid */}
            {movies.length > 0 && (
              <section
                id="browse"
                aria-labelledby="browse-heading"
                className="mx-auto max-w-[1440px] scroll-mt-20 px-5 pt-16 pb-24 sm:px-8 lg:px-12"
              >
                <div className="flex flex-col gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
                  <div className="space-y-2">
                    <h2
                      id="browse-heading"
                      className="font-display text-3xl font-bold tracking-tight text-[#F4F3EF] sm:text-4xl"
                    >
                      Your Library
                    </h2>
                    <p className="max-w-[60ch] text-sm text-[#9E9DA8]">
                      Films you added to Cinemovies, synced to your cloud account.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex h-9 items-center gap-2 rounded-md border border-white/12 bg-[#121216] px-3 text-xs text-[#B8B7C2]">
                      <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="sr-only">Sort films</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        className="cursor-pointer bg-transparent text-xs font-medium text-[#F4F3EF] focus:outline-none"
                      >
                        <option value="newestAdded" className="bg-[#121216] text-[#F4F3EF]">
                          Recently Added
                        </option>
                        <option value="rating" className="bg-[#121216] text-[#F4F3EF]">
                          Highest Rated
                        </option>
                        <option value="year" className="bg-[#121216] text-[#F4F3EF]">
                          Release Year
                        </option>
                        <option value="shortest" className="bg-[#121216] text-[#F4F3EF]">
                          Shortest Runtime
                        </option>
                      </select>
                    </label>

                    <button
                      type="button"
                      onClick={handleOpenAddModal}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-[#F4F3EF] transition-colors hover:bg-white/12 whitespace-nowrap shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Film</span>
                    </button>
                  </div>
                </div>

                {libraryError && (
                  <p role="alert" className="mt-4 text-sm text-[#FF8787]">
                    {libraryError}
                  </p>
                )}

                {/* Genre filter tabs */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div
                    role="tablist"
                    aria-label="Filter films by genre"
                    className="flex flex-wrap items-center gap-1 rounded-lg bg-[#121216] p-1"
                  >
                    {GENRES.map((genre) => {
                      const active = selectedGenre === genre;
                      return (
                        <button
                          key={genre}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedGenre(genre)}
                          className={`cursor-pointer rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#F4F3EF] text-[#08080A]'
                              : 'text-[#A9A8B3] hover:text-[#F4F3EF]'
                          }`}
                        >
                          {genre}
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-xs text-[#9E9DA8] tabular-nums">
                    Showing {filteredMovies.length}{' '}
                    {filteredMovies.length === 1 ? 'title' : 'titles'}
                  </p>
                </div>

                {filteredMovies.length === 0 ? (
                  <div className="mt-12 rounded-xl border border-white/10 bg-[#111115] py-16 text-center">
                    <p className="font-display text-lg font-semibold text-[#F4F3EF]">
                      No films in {selectedGenre}
                    </p>
                    <p className="mt-1.5 text-sm text-[#9E9DA8]">
                      Switch back to All or add a new {selectedGenre} film.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedGenre('All')}
                      className="mt-5 inline-flex h-10 cursor-pointer items-center rounded-md bg-[#E03131] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#C92A2A]"
                    >
                      Show All Films
                    </button>
                  </div>
                ) : (
                  <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-7">
                    {filteredMovies.map((movie) => (
                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        onOpenDetails={(m) => setSelectedMovieId(m.id)}
                        onToggleWatchlist={handleToggleWatchlist}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-white/10 bg-[#08080A]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-[#F4F3EF]">
              Cinemovies
            </p>
            <p className="mt-1 text-xs text-[#8C8B96]">
              Personal cloud film library and watchlists.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#A9A8B3]">
            {user && (
              <>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="cursor-pointer transition-colors hover:text-[#F4F3EF]"
                >
                  Add Film
                </button>
                <button
                  type="button"
                  onClick={() => setWatchlistOpen(true)}
                  className="cursor-pointer transition-colors hover:text-[#F4F3EF]"
                >
                  Watchlist
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="cursor-pointer transition-colors hover:text-[#F4F3EF]"
                >
                  Search
                </button>
              </>
            )}
            <span className="text-[#6F6E79]">© 2026 Cinemovies</span>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <AddFilmModal
        open={addModalOpen}
        editingMovie={editingMovie}
        saving={savingFilm}
        errorMessage={saveError}
        onClose={() => {
          setAddModalOpen(false);
          setEditingMovie(null);
        }}
        onSubmit={handleSaveFilm}
      />

      <MovieModal
        movie={selectedMovie}
        relatedMovies={relatedMovies}
        saved={selectedMovie ? selectedMovie.inWatchlist : false}
        userRating={selectedMovie ? selectedMovie.userRating : 0}
        deleting={deletingFilm}
        onClose={() => setSelectedMovieId(null)}
        onSelectMovie={(m) => setSelectedMovieId(m.id)}
        onWatchTrailer={handleWatchTrailer}
        onToggleWatchlist={handleToggleWatchlist}
        onRateMovie={handleRateMovie}
        onEditMovie={handleOpenEditModal}
        onDeleteMovie={handleDeleteMovie}
      />

      <TrailerModal
        movie={trailerMovie}
        onClose={() => setTrailerMovieId(null)}
        onEditFilm={handleOpenEditModal}
      />

      <SearchModal
        open={searchOpen}
        movies={movies}
        onClose={() => setSearchOpen(false)}
        onSelectMovie={(m) => setSelectedMovieId(m.id)}
      />

      <WatchlistDrawer
        open={watchlistOpen}
        movies={watchlistMovies}
        onClose={() => setWatchlistOpen(false)}
        onSelectMovie={(m) => setSelectedMovieId(m.id)}
        onWatchTrailer={handleWatchTrailer}
        onRemove={handleToggleWatchlist}
        onAddFilm={handleOpenAddModal}
      />
    </div>
  );
}
