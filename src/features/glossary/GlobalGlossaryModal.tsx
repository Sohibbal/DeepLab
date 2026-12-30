import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { ALL_GLOSSARY, MENU_BY_ID } from '../../content';
import { MathFormula } from '../../components/math/MathFormula';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/States';

export function GlobalGlossaryModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [menuFilter, setMenuFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_GLOSSARY.filter((entry) => {
      if (menuFilter !== 'all' && entry.menuId !== menuFilter) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.english.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.simpleDef.toLowerCase().includes(q) ||
        entry.technicalDef.toLowerCase().includes(q)
      );
    });
  }, [query, menuFilter]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Glosarium Lintas Modul"
      description="Cari istilah AI Klasik, Machine Learning, Deep Learning, dan Generative AI. Pintasan: Ctrl+K atau tombol /."
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Cari istilah</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: backpropagation, heuristic, top-p..."
              className="min-h-[44px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] pr-3 pl-9 text-sm text-[var(--text)]"
              autoFocus
            />
          </label>
          <select
            value={menuFilter}
            onChange={(e) => setMenuFilter(e.target.value)}
            aria-label="Filter modul glosarium"
            className="min-h-[44px] rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
          >
            <option value="all">Semua modul ({ALL_GLOSSARY.length})</option>
            <option value="ai-klasik">AI Klasik</option>
            <option value="machine-learning">Machine Learning</option>
            <option value="deep-learning">Deep Learning</option>
            <option value="generative-ai">Generative AI</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="Istilah tidak ditemukan"
            description="Tidak ada istilah yang cocok dengan kata kunci atau filter modul saat ini."
            actionLabel="Reset pencarian"
            onAction={() => {
              setQuery('');
              setMenuFilter('all');
            }}
          />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((entry) => {
              const menu = MENU_BY_ID[entry.menuId];
              return (
                <article
                  key={entry.id}
                  className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-[var(--text)]">
                        {entry.term}{' '}
                        <span className="font-normal text-[var(--text-muted)]">
                          ({entry.english})
                        </span>
                      </h3>
                    </div>
                    <Link
                      to={`${menu.slug}?tab=glosarium`}
                      onClick={onClose}
                      className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent-text)] hover:underline"
                    >
                      {menu.shortTitle}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                  <p className="mt-1.5 text-sm text-[var(--text)]">{entry.simpleDef}</p>
                  <p className="mt-1 text-sm text-[var(--text-muted)]">{entry.technicalDef}</p>
                  {entry.formulaLatex && (
                    <div className="mt-2 rounded-[6px] bg-[var(--surface-muted)] px-3 py-1.5">
                      <MathFormula latex={entry.formulaLatex} />
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
