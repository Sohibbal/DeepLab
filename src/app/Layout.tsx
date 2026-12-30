import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from './AppContext';
import { Button } from '../components/ui/Button';
import { GlobalGlossaryModal } from '../features/glossary/GlobalGlossaryModal';

const NAV_ITEMS = [
  { to: '/ai-klasik', label: 'AI Klasik' },
  { to: '/machine-learning', label: 'Machine Learning' },
  { to: '/deep-learning', label: 'Deep Learning' },
  { to: '/generative-ai', label: 'Generative AI' },
];

export function Layout({ children }: { children: ReactNode }) {
  const {
    theme,
    toggleTheme,
    projectorMode,
    toggleProjectorMode,
    glossaryOpen,
    setGlossaryOpen,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isWorkspaceRoute = NAV_ITEMS.some((item) => location.pathname.startsWith(item.to));

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]">
        <div
          className={`flex h-16 items-center justify-between gap-3 px-4 sm:px-6 ${
            isWorkspaceRoute ? 'w-full' : 'mx-auto max-w-7xl'
          }`}
        >
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="flex min-h-[44px] items-center text-xl font-bold tracking-[-0.025em] text-[var(--text)]"
              onClick={() => setMobileOpen(false)}
            >
              Deep<span className="text-[var(--accent)]">Lab</span>
            </Link>

            {!projectorMode && (
              <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `inline-flex min-h-[40px] items-center rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors ${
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
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setGlossaryOpen(true)}
              aria-label="Cari glosarium"
              className="min-h-[44px] px-3"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Glosarium</span>
            </Button>

            <Button
              variant={projectorMode ? 'primary' : 'secondary'}
              size="sm"
              onClick={toggleProjectorMode}
              aria-pressed={projectorMode}
              aria-label={projectorMode ? 'Keluar mode proyektor' : 'Aktifkan mode proyektor'}
              className="min-h-[44px] px-3"
              title="Perbesar teks untuk proyektor kelas"
            >
              {projectorMode ? (
                <Minimize2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden xl:inline">
                {projectorMode ? 'Normal' : 'Proyektor'}
              </span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
              className="tap-target px-2.5"
            >
              {theme === 'light' ? (
                <Moon className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>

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

        {mobileOpen && (
          <nav
            aria-label="Navigasi mobile"
            className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3 lg:hidden"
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
              {NAV_ITEMS.map((item) => (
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
        )}
      </header>

      <main
        className={
          isWorkspaceRoute
            ? 'w-full flex-1'
            : `mx-auto w-full flex-1 px-4 py-6 sm:px-6 ${projectorMode ? 'max-w-[1440px]' : 'max-w-7xl'}`
        }
      >
        {children}
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)] py-5 text-sm text-[var(--text-muted)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            <strong className="text-[var(--text)]">DeepLab</strong>: Media praktikum Kecerdasan Buatan (Silabus AI TI-2025, TIS31233) dan AI modern.
          </p>
          <p className="text-xs">
            Perhitungan berjalan lokal di browser (offline-ready PWA, tanpa server).
          </p>
        </div>
      </footer>

      <GlobalGlossaryModal open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
    </div>
  );
}
