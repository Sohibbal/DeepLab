import katex from 'katex';
import { useMemo } from 'react';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export function MathFormula({ latex, display = false, className = '' }: MathFormulaProps) {
  const rendered = useMemo(() => {
    try {
      return {
        ok: true as const,
        html: katex.renderToString(latex, {
          displayMode: display,
          throwOnError: true,
          strict: 'ignore',
        }),
      };
    } catch {
      return { ok: false as const, raw: latex };
    }
  }, [latex, display]);

  if (!rendered.ok) {
    return (
      <code
        className={`inline-block max-w-full overflow-x-auto rounded-[4px] bg-[var(--surface-muted)] px-2 py-1 text-sm text-[var(--text)] ${className}`}
      >
        {rendered.raw}
      </code>
    );
  }

  if (display) {
    return (
      <div
        className={`max-w-full overflow-x-auto ${className}`}
        dangerouslySetInnerHTML={{ __html: rendered.html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: rendered.html }}
    />
  );
}
