import { useMemo } from 'react';
import type { GlossaryEntry } from '../../content/types';
import { MathFormula } from '../../components/math/MathFormula';

export function MenuGlossaryTab({ entries }: { entries: GlossaryEntry[] }) {
  const sorted = useMemo(
    () => [...entries].sort((a, b) => a.term.localeCompare(b.term, 'id')),
    [entries],
  );

  return (
    <div className="space-y-3">
      {sorted.map((entry) => (
        <article key={entry.id} className="card-surface flex flex-col gap-2 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[var(--text)]">
                {entry.term}{' '}
                <span className="text-sm font-normal text-[var(--text-muted)]">
                  ({entry.english})
                </span>
              </h2>
            </div>
            <span className="shrink-0 rounded-[4px] bg-[var(--surface-muted)] px-2 py-0.5 text-xs font-medium text-[var(--text-muted)]">
              {entry.category}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text)]">{entry.simpleDef}</p>
          <p className="text-sm leading-relaxed text-[var(--text-muted)]">{entry.technicalDef}</p>
          {entry.formulaLatex && (
            <div className="mt-1 rounded-[6px] bg-[var(--surface-muted)] px-3.5 py-2">
              <MathFormula latex={entry.formulaLatex} />
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
