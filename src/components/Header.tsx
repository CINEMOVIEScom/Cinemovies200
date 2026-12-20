import {Menu, Plus, X} from 'lucide-react';
import {useEffect, useState} from 'react';

interface HeaderProps {
  signedIn: boolean;
  watchlistCount: number;
  onOpenAddFilm: () => void;
  onOpenSearch: () => void;
  onOpenWatchlist: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  signedIn,
  watchlistCount,
  onOpenAddFilm,
  onOpenSearch,
  onOpenWatchlist,
  onSignIn,
  onSignOut,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    handleScroll();
    window.addEventListener('scroll', handleScroll, {passive: true});
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled || mobileMenuOpen
          ? 'border-b border-white/10 bg-[#08080A]/92 backdrop-blur-md'
          : 'bg-gradient-to-b from-[#08080A]/85 via-[#08080A]/45 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#discover"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('discover');
          }}
          className="font-display text-xl font-bold tracking-tight text-[#F4F3EF] whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
        >
          Cinemovies
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#B8B7C2] md:flex"
        >
          <a
            href="#discover"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('discover');
            }}
            className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-white/50 hover:text-[#F4F3EF]"
          >
            Discover
          </a>
          <a
            href="#browse"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('browse');
            }}
            className="whitespace-nowrap shrink-0 border-b border-transparent py-1 transition-colors hover:border-white/50 hover:text-[#F4F3EF]"
          >
            Library
          </a>
          {signedIn && (
            <>
              <button
                type="button"
                onClick={onOpenWatchlist}
                className="whitespace-nowrap shrink-0 cursor-pointer border-b border-transparent py-1 transition-colors hover:border-white/50 hover:text-[#F4F3EF]"
              >
                Watchlist{watchlistCount > 0 ? ` (${watchlistCount})` : ''}
              </button>
              <button
                type="button"
                onClick={onOpenSearch}
                className="whitespace-nowrap shrink-0 cursor-pointer border-b border-transparent py-1 transition-colors hover:border-white/50 hover:text-[#F4F3EF]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="whitespace-nowrap shrink-0 cursor-pointer border-b border-transparent py-1 text-[#9E9DA8] transition-colors hover:border-white/40 hover:text-[#F4F3EF]"
              >
                Sign Out
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {signedIn ? (
            <button
              type="button"
              onClick={onOpenAddFilm}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md bg-[#E03131] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#C92A2A] whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Film</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex h-10 cursor-pointer items-center rounded-md bg-[#E03131] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#C92A2A] whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-white/15 text-[#F4F3EF] transition-colors hover:bg-white/10 md:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#08080A] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1 text-sm font-medium text-[#D6D5DE]">
            <button
              type="button"
              onClick={() => handleNavClick('discover')}
              className="flex h-11 cursor-pointer items-center text-left transition-colors hover:text-white"
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('browse')}
              className="flex h-11 cursor-pointer items-center text-left transition-colors hover:text-white"
            >
              Library
            </button>
            {signedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenWatchlist();
                  }}
                  className="flex h-11 cursor-pointer items-center text-left transition-colors hover:text-white"
                >
                  Watchlist{watchlistCount > 0 ? ` (${watchlistCount})` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSearch();
                  }}
                  className="flex h-11 cursor-pointer items-center text-left transition-colors hover:text-white"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="flex h-11 cursor-pointer items-center text-left text-[#9E9DA8] transition-colors hover:text-white"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignIn();
                }}
                className="flex h-11 cursor-pointer items-center text-left transition-colors hover:text-white"
              >
                Sign In with Google
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
