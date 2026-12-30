import { Fragment, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  FileText,
  Lightbulb,
  Play,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import type { ModuleExercise } from '../../content/types';
import { Button } from '../../components/ui/Button';

interface ModuleCheckpointProps {
  topicId: string;
  exercise: ModuleExercise;
  passed: boolean;
  onPass: (topicId: string) => void;
}

function normalizeAnswer(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLowerCase();
}

function isBlankCorrect(
  userValue: string,
  expected: string,
  aliases?: string[],
): boolean {
  const norm = normalizeAnswer(userValue);
  if (!norm) return false;
  if (norm === normalizeAnswer(expected)) return true;
  if (aliases && aliases.some((a) => normalizeAnswer(a) === norm)) return true;
  return false;
}

export function ModuleCheckpoint({
  topicId,
  exercise,
  passed,
  onPass,
}: ModuleCheckpointProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [consoleLog, setConsoleLog] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  useEffect(() => {
    setValues({});
    setChecked(false);
    setShowHint(false);
    setConsoleLog(null);
  }, [topicId]);

  const setField = (id: string, val: string) => {
    setValues((prev) => ({ ...prev, [id]: val }));
    setChecked(false);
  };

  const evaluate = () => {
    const results: Record<string, boolean> = {};
    let allOk = true;
    for (const blank of exercise.blanks) {
      const ok = isBlankCorrect(values[blank.id] ?? '', blank.answer, blank.aliases);
      results[blank.id] = ok;
      if (!ok) allOk = false;
    }
    return { results, allOk };
  };

  const handleRunCode = () => {
    if (exercise.kind !== 'code') return;
    const { results, allOk } = evaluate();
    const emptyIds = exercise.blanks.filter((b) => !(values[b.id] ?? '').trim()).map((b) => b.id);

    if (emptyIds.length > 0) {
      setConsoleLog({
        ok: false,
        text: `SyntaxError: bagian kode masih kosong (${emptyIds.join(', ')}). Lengkapi terlebih dahulu.`,
      });
      return;
    }

    if (allOk) {
      setConsoleLog({
        ok: true,
        text: `Input uji: ${exercise.testInputLabel}\nOutput: ${exercise.expectedOutput}\nStatus: Kode berjalan benar! Klik Submit untuk membuka modul berikutnya.`,
      });
    } else {
      const wrongCount = Object.values(results).filter((v) => !v).length;
      setConsoleLog({
        ok: false,
        text: `Input uji: ${exercise.testInputLabel}\nAssertionError: Output belum sesuai (${wrongCount} bagian masih keliru). Cek kembali logika atau buka petunjuk.`,
      });
    }
  };

  const handleSubmit = () => {
    const { allOk } = evaluate();
    setChecked(true);
    if (exercise.kind === 'code') {
      if (allOk) {
        setConsoleLog({
          ok: true,
          text: `Input uji: ${exercise.testInputLabel}\nOutput: ${exercise.expectedOutput}\nStatus: LULUS! Tombol Lanjut di bawah sudah terbuka.`,
        });
      } else {
        setConsoleLog({
          ok: false,
          text: `Jawaban belum tepat. Periksa bagian bertanda merah lalu Submit ulang.`,
        });
      }
    }
    if (allOk) {
      onPass(topicId);
    }
  };

  const handleReset = () => {
    setValues({});
    setChecked(false);
    setConsoleLog(null);
  };

  const blankStatus = (id: string, answer: string, aliases?: string[]) => {
    if (passed) return 'ok';
    if (!checked) return 'idle';
    return isBlankCorrect(values[id] ?? '', answer, aliases) ? 'ok' : 'bad';
  };

  const inputBorderClass = (status: 'idle' | 'ok' | 'bad') => {
    if (status === 'ok') return 'border-[var(--viz-forward)] bg-[var(--viz-forward-soft)] text-[var(--text)]';
    if (status === 'bad') return 'border-[var(--viz-backward)] bg-[var(--viz-backward-soft)] text-[var(--text)]';
    return 'border-[var(--accent)] bg-[var(--surface)] text-[var(--text)]';
  };

  // Render tokenized text/code containing {{id}} placeholders
  const renderClozePassage = () => {
    if (exercise.kind !== 'cloze') return null;
    const parts = exercise.passage.split(/(\{\{[^}]+\}\})/g);
    return (
      <div className="panel-muted p-5 text-base leading-loose text-[var(--text)]">
        {parts.map((part, idx) => {
          const match = part.match(/^\{\{([^}]+)\}\}$/);
          if (!match) return <Fragment key={idx}>{part}</Fragment>;
          const id = match[1];
          const blank = exercise.blanks.find((b) => b.id === id);
          if (!blank) return null;
          const status = blankStatus(blank.id, blank.answer, blank.aliases);
          const displayVal = passed ? blank.answer : (values[blank.id] ?? '');
          return (
            <input
              key={idx}
              type="text"
              value={displayVal}
              disabled={passed}
              onChange={(e) => setField(blank.id, e.target.value)}
              placeholder={blank.placeholder ?? '...'}
              aria-label={`Isian ${blank.id}`}
              style={{ width: `${Math.max(11, blank.answer.length + 3)}ch` }}
              className={`mx-1 inline-block rounded-[5px] border px-2 py-0.5 font-mono text-sm font-semibold align-baseline focus:outline-none ${inputBorderClass(status)}`}
            />
          );
        })}
      </div>
    );
  };

  const renderCodeEditor = () => {
    if (exercise.kind !== 'code') return null;
    const lines = exercise.codeTemplate.split('\n');
    return (
      <div className="overflow-hidden rounded-[8px] border border-[var(--border)] bg-[var(--bg)]">
        <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-xs">
          <span className="font-mono font-semibold text-[var(--text)]">
            praktikum.py
          </span>
          <span className="text-[var(--text-muted)]">
            Lengkapi bagian kosong (inline)
          </span>
        </div>

        <div className="overflow-x-auto p-4 font-mono text-sm leading-8">
          {lines.map((line, lineIdx) => {
            const parts = line.split(/(\{\{[^}]+\}\})/g);
            return (
              <div key={lineIdx} className="flex items-baseline whitespace-pre">
                <span className="mr-4 inline-block w-6 shrink-0 select-none text-right text-xs text-[var(--text-muted)]">
                  {lineIdx + 1}
                </span>
                <span className="text-[var(--text)]">
                  {parts.map((part, pIdx) => {
                    const match = part.match(/^\{\{([^}]+)\}\}$/);
                    if (!match) return <Fragment key={pIdx}>{part}</Fragment>;
                    const id = match[1];
                    const blank = exercise.blanks.find((b) => b.id === id);
                    if (!blank) return null;
                    const status = blankStatus(blank.id, blank.answer, blank.aliases);
                    const displayVal = passed ? blank.answer : (values[blank.id] ?? '');
                    return (
                      <input
                        key={pIdx}
                        type="text"
                        value={displayVal}
                        disabled={passed}
                        onChange={(e) => setField(blank.id, e.target.value)}
                        placeholder={blank.placeholder ?? '...'}
                        aria-label={`Kode kosong ${blank.id}`}
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        style={{ width: `${Math.max(blank.widthCh ?? 8, blank.answer.length + 2)}ch` }}
                        className={`mx-0.5 inline-block rounded-[4px] border px-1.5 py-0 font-mono text-sm font-semibold leading-6 ${inputBorderClass(status)}`}
                      />
                    );
                  })}
                </span>
              </div>
            );
          })}
        </div>

        {consoleLog && (
          <div
            role="status"
            aria-live="polite"
            className={`border-t border-[var(--border)] px-4 py-3 font-mono text-xs whitespace-pre-wrap ${
              consoleLog.ok
                ? 'bg-[var(--viz-forward-soft)] text-[var(--viz-forward)]'
                : 'bg-[var(--viz-backward-soft)] text-[var(--viz-backward)]'
            }`}
          >
            {consoleLog.text}
          </div>
        )}
      </div>
    );
  };

  const evalNow = checked ? evaluate() : null;

  return (
    <section
      aria-labelledby={`checkpoint-${topicId}`}
      className={`card-surface space-y-4 p-5 sm:p-6 ${
        passed ? 'border-[var(--viz-forward)]' : ''
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {exercise.kind === 'code' ? (
              <Code2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <FileText className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            )}
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
              {exercise.kind === 'code' ? 'Virtual Mini IDE (Wajib)' : 'Wacana Rumpang (Wajib)'}
            </span>
          </div>
          <h2 id={`checkpoint-${topicId}`} className="text-xl font-bold text-[var(--text)]">
            {exercise.title}
          </h2>
          <p className="text-sm text-[var(--text-muted)]">{exercise.instruction}</p>
        </div>

        {passed && (
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--viz-forward-soft)] px-3 py-1 text-xs font-semibold text-[var(--viz-forward)]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Selesai (Lanjut terbuka)
          </span>
        )}
      </div>

      {exercise.kind === 'cloze' ? renderClozePassage() : renderCodeEditor()}

      {exercise.kind === 'cloze' && checked && evalNow && !evalNow.allOk && (
        <div className="flex items-center gap-2 rounded-[6px] border border-[var(--viz-backward)] bg-[var(--viz-backward-soft)] px-3.5 py-2.5 text-sm text-[var(--viz-backward)]">
          <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Masih ada isian yang keliru (ditandai merah). Perbaiki lalu periksa kembali.</span>
        </div>
      )}

      {showHint && (
        <div className="rounded-[6px] border border-[var(--viz-warn)] bg-[var(--viz-warn-soft)] px-3.5 py-2.5 text-sm text-[var(--text)]">
          <strong className="text-[var(--viz-warn)]">Petunjuk:</strong> {exercise.hint}
        </div>
      )}

      {!passed && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-2">
            {exercise.kind === 'code' && (
              <Button variant="secondary" size="sm" onClick={handleRunCode}>
                <Play className="h-4 w-4" aria-hidden="true" />
                Run & Cek Output
              </Button>
            )}
            <Button variant="primary" size="sm" onClick={handleSubmit}>
              <Send className="h-4 w-4" aria-hidden="true" />
              {exercise.kind === 'code' ? 'Submit Jawaban' : 'Periksa Jawaban'}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </Button>
          </div>

          <Button variant="ghost" size="sm" onClick={() => setShowHint((h) => !h)}>
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            {showHint ? 'Tutup petunjuk' : 'Lihat petunjuk'}
          </Button>
        </div>
      )}
    </section>
  );
}
