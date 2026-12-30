import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from './AppContext';
import { Button } from '../components/ui/Button';
import { GlobalSearchModal } from '../features/search/GlobalSearchModal';
import { LabCursor } from '../components/ui/LabCursor';

const NAV_ITEMS = [
  { to: '/ai-klasik', label: 'AI Klasik' },
  { to: '/machine-learning', label: 'Machine Learning' },
  { to: '/deep-learning', label: 'Deep Learning' },
  { to: '/generative-ai', label: 'Generative AI' },
];

const HOME_SECTION_LINKS = [
  { id: 'modul-pembelajaran', label: 'Modul Pembelajaran' },
  { id: 'cara-kerja-algoritma', label: 'Cara Kerja Algoritma' },
  { id: 'tim-pengembang', label: 'Tim Pengembang' },
];

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
}

export function Layout({ children }: { children: ReactNode }) {
  const {
    theme,
    toggleTheme,
    glossaryOpen,
    setGlossaryOpen,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isWorkspaceRoute = NAV_ITEMS.some((item) => location.pathname.startsWith(item.to));
  const isHomeRoute = location.pathname === '/';

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]">
        <div
          className={`flex h-[72px] items-center justify-between gap-4 ${
            isWorkspaceRoute
              ? 'w-full px-4 sm:px-6 lg:px-8'
              : 'mx-auto w-full max-w-[1540px] px-4 sm:px-6 lg:px-10'
          }`}
        >
          <div className="flex items-center gap-7 lg:gap-9">
            <Link
              to="/"
              className="flex min-h-[44px] items-center text-[22px] font-bold tracking-[-0.03em] text-[var(--text)]"
              onClick={() => {
                setMobileOpen(false);
                if (isHomeRoute) window.scrollTo?.({ top: 0, behavior: 'smooth' });
              }}
            >
              Deep<span className="text-[var(--accent)]">Lab</span>
            </Link>

            <nav aria-label="Navigasi utama" className="hidden items-center gap-1.5 lg:flex">
              {isHomeRoute
                ? HOME_SECTION_LINKS.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => scrollToSection(sec.id)}
                      className="inline-flex min-h-[40px] items-center rounded-[6px] px-3.5 py-2 text-[14.5px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--text)] cursor-pointer"
                    >
                      {sec.label}
                    </button>
                  ))
                : NAV_ITEMS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `inline-flex min-h-[40px] items-center rounded-[6px] px-3.5 py-2 text-[14.5px] font-medium transition-colors ${
                          isActive
                            ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                            : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {isWorkspaceRoute && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setGlossaryOpen(true)}
                aria-label="Cari seluruh halaman"
                className="min-h-[44px] px-3"
              >
                <Search className="h-[18px] w-[18px]" aria-hidden="true" />
                <span className="hidden sm:inline">Cari</span>
              </Button>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
              className="tap-target px-2.5"
            >
              {theme === 'light' ? (
                <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </Button>

            {!isWorkspaceRoute && (
              <Link
                to="/ai-klasik"
                className="hidden min-h-[42px] items-center justify-center rounded-[6px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)] sm:inline-flex"
              >
                Mulai Belajar
              </Link>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              className="tap-target px-2.5 lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile / Tablet Translucent Overlay Scrim */}
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className={`fixed inset-x-0 top-[72px] bottom-0 z-30 bg-black/35 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden ${
            mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
        />

        {/* Mobile / Tablet Overlay Navigation (tidak menggeser hero section) */}
        <nav
          aria-label="Navigasi mobile"
          aria-hidden={!mobileOpen}
          {...(!mobileOpen ? { inert: true } : {})}
          className={`absolute top-full right-0 left-0 z-40 origin-top border-b border-[var(--border)] bg-[var(--surface)]/92 px-4 py-3 shadow-lg backdrop-blur-md transition-all duration-200 ease-out lg:hidden ${
            mobileOpen
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'pointer-events-none -translate-y-2 opacity-0'
          }`}
        >
          <div className="flex flex-col gap-1">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-2 rounded-[6px] px-3 text-sm font-medium ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : 'text-[var(--text)] hover:bg-[var(--surface-muted)]'
                }`
              }
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Beranda (Peta Belajar)
            </NavLink>
            {isHomeRoute
              ? HOME_SECTION_LINKS.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      scrollToSection(sec.id);
                    }}
                    className="flex min-h-[44px] items-center rounded-[6px] px-3 text-left text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    {sec.label}
                  </button>
                ))
              : NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center rounded-[6px] px-3 text-sm font-medium ${
                        isActive
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'text-[var(--text)] hover:bg-[var(--surface-muted)]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
          </div>
        </nav>
      </header>

      <main className={isWorkspaceRoute || isHomeRoute ? 'w-full flex-1' : 'mx-auto w-full max-w-[1320px] flex-1 px-4 py-8 sm:px-6 lg:px-8'}>
        {children}
      </main>

      <footer className="relative w-full border-t border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text-muted)]">
        <div
          className={`relative mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-4 py-6 text-center sm:flex-row sm:px-6 sm:text-left lg:px-14 ${
            isHomeRoute ? 'border-[var(--border)] lg:border-x' : ''
          }`}
        >
          {isHomeRoute && (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[5px] -left-[5px] z-20 hidden h-[9px] w-[9px] border border-[var(--accent)] bg-[var(--surface)] lg:block"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[5px] -right-[5px] z-20 hidden h-[9px] w-[9px] border border-[var(--accent)] bg-[var(--surface)] lg:block"
              />
            </>
          )}
          <p className="text-xs sm:text-sm">
            &copy; {new Date().getFullYear()} <strong className="text-[var(--text)]">DeepLab</strong>. Seluruh hak cipta dilindungi.
          </p>
          <p className="text-xs">
            Tim Asisten Praktikum Kecerdasan Buatan
          </p>
        </div>
      </footer>

      <GlobalSearchModal open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
      <LabCursor />
    </div>
  );
}
