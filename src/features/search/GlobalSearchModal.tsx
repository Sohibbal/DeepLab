import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Cpu, Layers, Search } from 'lucide-react';
import { ALL_GLOSSARY, MENU_BY_ID, MENU_LIST } from '../../content';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/States';

type ResultKind = 'all' | 'materi' | 'simulator' | 'glosarium';

interface SearchResultItem {
  id: string;
  kind: Exclude<ResultKind, 'all'>;
  moduleTitle: string;
  title: string;
  snippet: string;
  to: string;
}

const KIND_LABELS: Record<Exclude<ResultKind, 'all'>, string> = {
  materi: 'Materi',
  simulator: 'Simulator',
  glosarium: 'Glosarium',
};

export function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<ResultKind>('all');

  const allItems = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];

    for (const menu of MENU_LIST) {
      items.push({
        id: `prep-${menu.id}`,
        kind: 'materi',
        moduleTitle: menu.title,
        title: `Persiapan Belajar ${menu.title}`,
        snippet: menu.prep.summary,
        to: `${menu.slug}?tab=persiapan&item=${menu.id}-prep`,
      });

      menu.theory.forEach((topic, idx) => {
        const subText = topic.subSections
          ?.map((s) => `${s.title} ${s.summary}`)
          .join(' ') ?? '';
        items.push({
          id: `topic-${topic.id}`,
          kind: 'materi',
          moduleTitle: menu.title,
          title: `Materi ${idx + 1}: ${topic.title}`,
          snippet: `${topic.summary} ${subText}`.trim(),
          to: `${menu.slug}?tab=teori&item=${topic.id}`,
        });
      });

      menu.simulators
        .filter((s) => s.status === 'ready')
        .forEach((sim) => {
          items.push({
            id: `sim-${sim.id}`,
            kind: 'simulator',
            moduleTitle: menu.title,
            title: sim.title,
            snippet: sim.summary,
            to: `${menu.slug}?tab=simulator&sim=${sim.id}`,
          });
        });
    }

    for (const entry of ALL_GLOSSARY) {
      const menu = MENU_BY_ID[entry.menuId];
      items.push({
        id: `gl-${entry.id}`,
        kind: 'glosarium',
        moduleTitle: menu.title,
        title: `${entry.term} (${entry.english})`,
        snippet: entry.simpleDef,
        to: `${menu.slug}?tab=glosarium&item=${menu.id}-glossary`,
      });
    }

    return items;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems
      .filter((item) => {
        if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.snippet.toLowerCase().includes(q) ||
          item.moduleTitle.toLowerCase().includes(q)
        );
      })
      .slice(0, 40);
  }, [allItems, query, kindFilter]);

  const iconFor = (kind: Exclude<ResultKind, 'all'>) => {
    if (kind === 'simulator') return Cpu;
    if (kind === 'glosarium') return BookOpen;
    return Layers;
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Pencarian Seluruh Halaman"
      description="Cari materi, persiapan belajar, simulator interaktif, atau istilah glosarium di seluruh modul. Pintasan: Ctrl+K atau /."
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Cari materi, simulator, atau istilah</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Contoh: A*, KNN, Backpropagation, Self-Attention, RAG..."
              className="min-h-[44px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] pr-3 pl-9 text-sm text-[var(--text)]"
              autoFocus
            />
          </label>
          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as ResultKind)}
            aria-label="Filter jenis hasil"
            className="min-h-[44px] rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
          >
            <option value="all">Semua ({allItems.length})</option>
            <option value="materi">Materi</option>
            <option value="simulator">Simulator</option>
            <option value="glosarium">Glosarium</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="Hasil tidak ditemukan"
            description="Tidak ada materi, simulator, atau istilah yang cocok dengan kata kunci saat ini."
            actionLabel="Reset pencarian"
            onAction={() => {
              setQuery('');
              setKindFilter('all');
            }}
          />
        ) : (
          <ul className="max-h-[55vh] space-y-2 overflow-y-auto pr-1">
            {filtered.map((item) => {
              const Icon = iconFor(item.kind);
              return (
                <li key={item.id}>
                  <Link
                    to={item.to}
                    onClick={onClose}
                    className="card-surface flex items-start justify-between gap-3 p-3.5 transition-colors hover:border-[var(--accent)]"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[var(--accent-soft)] text-[var(--accent-text)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                          <span className="font-mono text-[var(--accent)]">
                            {KIND_LABELS[item.kind]}
                          </span>
                          <span className="text-[var(--text-muted)]">| {item.moduleTitle}</span>
                        </div>
                        <p className="text-sm font-bold text-[var(--text)]">{item.title}</p>
                        <p className="line-clamp-2 text-xs text-[var(--text-muted)]">
                          {item.snippet}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Modal>
  );
}
