import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  cosineSimilarity,
  EMBEDDING_DIMS,
  TOKENIZER_PRESETS,
  tokenizeText,
} from '../../../core/algorithms/genai/tokenizer';
import { MathFormula } from '../../../components/math/MathFormula';

function similarityMeaning(sim: number): string {
  if (sim >= 0.9) return 'Makna sangat mirip (arah vektor hampir berimpit).';
  if (sim >= 0.7) return 'Cukup dekat secara semantik.';
  if (sim >= 0.4) return 'Berhubungan lemah / konteks berbeda.';
  return 'Arah vektor berjauhan (makna tidak serupa).';
}

export function TokenizerEmbeddingSimulator() {
  const [text, setText] = useState(TOKENIZER_PRESETS[2].text);
  const tokens = useMemo(() => tokenizeText(text), [text]);
  const [idxA, setIdxA] = useState(0);
  const [idxB, setIdxB] = useState(1);

  const safeA = Math.min(idxA, Math.max(0, tokens.length - 1));
  const safeB = Math.min(idxB, Math.max(0, tokens.length - 1));
  const tokenA = tokens[safeA];
  const tokenB = tokens[safeB];

  const sim = tokenA && tokenB ? cosineSimilarity(tokenA.vector, tokenB.vector) : 0;
  const scatterData = useMemo(
    () =>
      tokens.map((t) => ({
        x: t.point2d.x,
        y: t.point2d.y,
        label: t.text,
        id: t.id,
        selected: t.index === safeA || t.index === safeB,
      })),
    [tokens, safeA, safeB],
  );

  return (
    <div className="space-y-5">
      {/* Card 1: Input teks & hasil tokenisasi */}
      <div className="card-surface space-y-4 p-5">
        <div>
          <h3 className="text-xl font-bold text-[var(--text)]">
            Tokenizer & Embedding Space Explorer
          </h3>
          <p className="text-sm text-[var(--text-muted)]">
            Ubah teks menjadi urutan token subword beserta Token ID numeriknya, lalu bandingkan jarak makna antar token.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TOKENIZER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setText(preset.text);
                setIdxA(0);
                setIdxB(1);
              }}
              className="min-h-[38px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)] cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-[var(--text)]">Kalimat Input</span>
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ketik kalimat untuk dipecah menjadi token..."
            className="w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--text)]"
          />
        </label>

        <div className="flex flex-wrap gap-4 font-mono text-xs text-[var(--text-muted)]">
          <span>Total Karakter: <strong className="text-[var(--text)]">{text.length}</strong></span>
          <span>Total Token: <strong className="text-[var(--accent)]">{tokens.length}</strong></span>
          <span>
            Rasio Karakter/Token:{' '}
            <strong className="text-[var(--text)]">
              {tokens.length > 0 ? (text.length / tokens.length).toFixed(2) : '0.00'}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {tokens.map((tok) => {
            const isA = tok.index === safeA;
            const isB = tok.index === safeB;
            return (
              <button
                key={`${tok.index}-${tok.id}`}
                type="button"
                onClick={() => {
                  if (!isA) {
                    setIdxB(safeA);
                    setIdxA(tok.index);
                  }
                }}
                className={`rounded-[6px] border px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                  isA
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                    : isB
                      ? 'border-[var(--viz-forward)] bg-[var(--viz-forward-soft)] text-[var(--text)]'
                      : tok.category === 'subword'
                        ? 'border-[var(--viz-warn)] bg-[var(--viz-warn-soft)] text-[var(--text)]'
                        : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text)]'
                }`}
              >
                <span className="block font-mono text-sm font-semibold">{tok.text}</span>
                <span className="block font-mono text-[10px] text-[var(--text-muted)]">
                  ID {tok.id}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Card 2: Perbandingan Vektor Embedding & Cosine Similarity */}
      {tokenA && tokenB && (
        <div className="card-surface space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-lg font-bold text-[var(--text)]">
              Perbandingan Vektor & Cosine Similarity
            </h4>
            <div className="overflow-x-auto text-sm">
              <MathFormula latex="\cos(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\|\|\mathbf{v}\|}" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-[var(--text)]">Token A (u)</span>
              <select
                value={safeA}
                onChange={(e) => setIdxA(Number(e.target.value))}
                className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-[var(--text)]"
              >
                {tokens.map((t) => (
                  <option key={`a-${t.index}`} value={t.index}>
                    [{t.index}] {t.text} (ID {t.id})
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-[var(--text)]">Token B (v)</span>
              <select
                value={safeB}
                onChange={(e) => setIdxB(Number(e.target.value))}
                className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-[var(--text)]"
              >
                {tokens.map((t) => (
                  <option key={`b-${t.index}`} value={t.index}>
                    [{t.index}] {t.text} (ID {t.id})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <th className="py-2 pr-4 font-semibold">Dimensi Semantik</th>
                  <th className="py-2 px-3 font-mono font-semibold text-[var(--accent-text)]">
                    {tokenA.text}
                  </th>
                  <th className="py-2 px-3 font-mono font-semibold text-[var(--viz-forward)]">
                    {tokenB.text}
                  </th>
                  <th className="py-2 pl-3 font-mono font-semibold">u[i] x v[i]</th>
                </tr>
              </thead>
              <tbody>
                {EMBEDDING_DIMS.map((dim, i) => (
                  <tr key={dim} className="border-b border-[var(--border)] last:border-b-0">
                    <td className="py-2 pr-4 text-[var(--text)]">{dim}</td>
                    <td className="py-2 px-3 font-mono text-[var(--text)]">
                      {tokenA.vector[i].toFixed(2)}
                    </td>
                    <td className="py-2 px-3 font-mono text-[var(--text)]">
                      {tokenB.vector[i].toFixed(2)}
                    </td>
                    <td className="py-2 pl-3 font-mono text-[var(--text-muted)]">
                      {(tokenA.vector[i] * tokenB.vector[i]).toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="panel-muted space-y-2 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--text)]">
                Skor Cosine Similarity ({tokenA.text} vs {tokenB.text})
              </span>
              <span className="font-mono text-2xl font-bold text-[var(--accent)]">
                {sim.toFixed(4)}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-[4px] bg-[var(--surface)]">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, sim * 100))}%` }}
              />
            </div>
            <p className="text-xs text-[var(--text-muted)]">{similarityMeaning(sim)}</p>
          </div>
        </div>
      )}

      {/* Card 3: Proyeksi 2D Ruang Embedding */}
      <div className="card-surface space-y-3 p-5">
        <div>
          <h4 className="text-lg font-bold text-[var(--text)]">
            Peta Proyeksi 2D Ruang Embedding
          </h4>
          <p className="text-xs text-[var(--text-muted)]">
            Ilustrasi proyeksi vektor 4D ke bidang 2D. Kata dengan makna serupa (misalnya kucing, anjing, hewan) mengumpul di area yang berdekatan.
          </p>
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 16, right: 20, bottom: 16, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" dataKey="x" name="Sumbu Semantik 1" stroke="var(--text-muted)" fontSize={12} />
              <YAxis type="number" dataKey="y" name="Sumbu Semantik 2" stroke="var(--text-muted)" fontSize={12} />
              <ZAxis range={[90, 90]} />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                contentStyle={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
                formatter={(value, name) => [Number(value).toFixed(2), String(name)]}
                labelFormatter={(_, payload) => {
                  const item = payload?.[0]?.payload as { label?: string; id?: number } | undefined;
                  return item ? `${item.label} (ID ${item.id})` : '';
                }}
              />
              <Scatter name="Token" data={scatterData} fill="var(--accent)" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
