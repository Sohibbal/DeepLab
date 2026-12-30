import { useMemo, useState } from 'react';
import {
  buildRagPrompt,
  DEFAULT_RAG_CORPUS,
  parseCorpusToChunks,
  RAG_SAMPLE_QUERIES,
  retrieveTopChunks,
} from '../../../core/algorithms/genai/rag';

export function RagFlowSimulator() {
  const [query, setQuery] = useState(RAG_SAMPLE_QUERIES[0]);
  const [corpus, setCorpus] = useState(DEFAULT_RAG_CORPUS);
  const [topK, setTopK] = useState(2);
  const [strictMode, setStrictMode] = useState(true);

  const chunks = useMemo(() => parseCorpusToChunks(corpus), [corpus]);
  const scoredChunks = useMemo(
    () => retrieveTopChunks(query, chunks, topK),
    [query, chunks, topK],
  );
  const finalPrompt = useMemo(
    () => buildRagPrompt(query, scoredChunks, strictMode),
    [query, scoredChunks, strictMode],
  );

  return (
    <div className="space-y-5">
      {/* Card 1: Pertanyaan & Konfigurasi Retrieval */}
      <div className="card-surface space-y-4 p-5">
        <div>
          <h3 className="text-xl font-bold text-[var(--text)]">
            Alur RAG (Chunking {'->'} Retrieval {'->'} Grounded Prompt)
          </h3>
          <p className="text-sm text-[var(--text-muted)]">
            Uji bagaimana sistem mencari potongan dokumen paling relevan lalu menyuntikkannya ke system prompt untuk menekan halusinasi.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {RAG_SAMPLE_QUERIES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setQuery(sample)}
              className="min-h-[38px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)] cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-[var(--text)]">Pertanyaan Pengguna (Query)</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm">
            <span className="flex justify-between font-medium text-[var(--text)]">
              <span>Top-K Dokumen Diambil</span>
              <span className="font-mono text-[var(--accent)]">{topK}</span>
            </span>
            <input
              type="range"
              min="1"
              max={Math.max(1, chunks.length)}
              step="1"
              value={Math.min(topK, Math.max(1, chunks.length))}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </label>

          <label className="inline-flex min-h-[44px] items-center gap-2.5 self-end text-sm font-medium text-[var(--text)] cursor-pointer">
            <input
              type="checkbox"
              checked={strictMode}
              onChange={(e) => setStrictMode(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Mode Ketat Anti-Halusinasi</span>
          </label>
        </div>

        <details className="rounded-[6px] border border-[var(--border)] bg-[var(--surface-muted)] p-3">
          <summary className="text-xs font-semibold text-[var(--text)] cursor-pointer">
            Ubah Korpus Dokumen Sumber ({chunks.length} chunk)
          </summary>
          <textarea
            rows={7}
            value={corpus}
            onChange={(e) => setCorpus(e.target.value)}
            className="mt-2.5 w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg)] p-2.5 font-mono text-xs text-[var(--text)]"
          />
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Pisahkan antar chunk dengan satu baris kosong. Gunakan awalan <code>[Sumber: Nama]</code> untuk memberi label sumber.
          </p>
        </details>
      </div>

      {/* Card 2: Peringkat Retrieval Chunks */}
      <div className="card-surface space-y-3 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-lg font-bold text-[var(--text)]">
            Hasil Pencarian (Retrieval Ranking)
          </h4>
          <span className="text-xs text-[var(--text-muted)]">
            Diurutkan dari skor kecocokan tertinggi
          </span>
        </div>

        <div className="space-y-3">
          {scoredChunks.map((chunk, idx) => (
            <div
              key={chunk.id}
              className={`rounded-[8px] border p-4 ${
                chunk.selected
                  ? 'border-[var(--viz-forward)] bg-[var(--viz-forward-soft)]'
                  : 'border-[var(--border)] bg-[var(--surface-muted)] opacity-80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--text)]">
                    #{idx + 1} {chunk.source}
                  </span>
                  {chunk.selected && (
                    <span className="rounded-[4px] bg-[var(--viz-forward)] px-2 py-0.5 text-[11px] font-semibold text-white">
                      Dipakai di Prompt
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs font-bold text-[var(--accent)]">
                  Skor: {(chunk.score * 100).toFixed(0)}%
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text)]">{chunk.text}</p>
              {chunk.matchedTerms.length > 0 && (
                <p className="mt-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                  Kata kunci cocok: {chunk.matchedTerms.join(', ')}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Card 3: Pratinjau Prompt Grounded */}
      <div className="card-surface space-y-2.5 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-lg font-bold text-[var(--text)]">
            Prompt Final yang Dikirim ke LLM
          </h4>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {strictMode ? 'Grounded / Strict' : 'Grounded / Bebas'}
          </span>
        </div>
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-[8px] border border-[var(--border)] bg-[var(--bg)] p-4 font-mono text-xs leading-relaxed text-[var(--text)]">
          {finalPrompt}
        </pre>
      </div>
    </div>
  );
}
