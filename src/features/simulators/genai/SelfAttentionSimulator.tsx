import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ATTENTION_PRESETS,
  computeSelfAttention,
} from '../../../core/algorithms/genai/attention';
import { MathFormula } from '../../../components/math/MathFormula';

export function SelfAttentionSimulator() {
  const [sentence, setSentence] = useState(ATTENTION_PRESETS[0].sentence);
  const [causalMask, setCausalMask] = useState(false);
  const [activeRow, setActiveRow] = useState(ATTENTION_PRESETS[0].focusIndex);
  const [note, setNote] = useState(ATTENTION_PRESETS[0].note);

  const result = useMemo(
    () => computeSelfAttention(sentence, causalMask, 7),
    [sentence, causalMask],
  );

  const safeRow = Math.min(activeRow, Math.max(0, result.tokens.length - 1));
  const rowWeights = result.weights[safeRow] ?? [];
  const rowScaled = result.scaledScores[safeRow] ?? [];

  const chartData = useMemo(
    () =>
      result.tokens.map((tok, j) => ({
        token: tok,
        weight: Number(((rowWeights[j] ?? 0) * 100).toFixed(1)),
      })),
    [result.tokens, rowWeights],
  );

  return (
    <div className="space-y-5">
      {/* Card 1: Kontrol kalimat & Causal Mask */}
      <div className="card-surface space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-[var(--text)]">
              Self-Attention (Q, K, V) & Causal Mask Visualizer
            </h3>
            <p className="text-sm text-[var(--text-muted)]">
              Pilih token Query untuk melihat skor kesesuaian terhadap seluruh token Key dan bobot akhir setelah Softmax.
            </p>
          </div>
          <div className="overflow-x-auto text-sm">
            <MathFormula latex="\text{Attention}(Q,K,V)=\text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {ATTENTION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setSentence(preset.sentence);
                setActiveRow(preset.focusIndex);
                setNote(preset.note);
              }}
              className="min-h-[38px] rounded-[6px] border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)] cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-[var(--text)]">Kalimat (maks. 7 token ditampilkan)</span>
          <input
            type="text"
            value={sentence}
            onChange={(e) => {
              setSentence(e.target.value);
              setActiveRow(0);
              setNote('Klik salah satu token Query di bawah untuk melihat fokus perhatiannya.');
            }}
            className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex min-h-[40px] items-center gap-2.5 text-sm font-medium text-[var(--text)] cursor-pointer">
            <input
              type="checkbox"
              checked={causalMask}
              onChange={(e) => setCausalMask(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Aktifkan Causal Mask (mode Decoder-Only LLM: dilarang melihat token masa depan)</span>
          </label>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            d_k = {result.dk}, sqrt(d_k) = {Math.sqrt(result.dk).toFixed(2)}
          </span>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            Pilih Token Query Aktif
          </span>
          <div className="flex flex-wrap gap-2">
            {result.tokens.map((tok, idx) => (
              <button
                key={`${tok}-${idx}`}
                type="button"
                onClick={() => setActiveRow(idx)}
                className={`min-h-[40px] rounded-[6px] border px-3 font-mono text-sm font-semibold transition-colors cursor-pointer ${
                  idx === safeRow
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text)] hover:border-[var(--accent)]'
                }`}
              >
                {tok}
              </button>
            ))}
          </div>
        </div>

        {note && (
          <p className="rounded-[6px] bg-[var(--surface-muted)] px-3.5 py-2 text-xs text-[var(--text-muted)]">
            {note}
          </p>
        )}
      </div>

      {/* Card 2: Matriks Heatmap Bobot Softmax */}
      <div className="card-surface space-y-3 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-lg font-bold text-[var(--text)]">
            Matriks Heatmap Bobot Attention (Baris = Query, Kolom = Key)
          </h4>
          <span className="text-xs text-[var(--text-muted)]">
            Setiap baris berjumlah tepat 100% (1.00)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center font-mono text-xs">
            <thead>
              <tr>
                <th className="border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-left text-[var(--text-muted)]">
                  Query \ Key
                </th>
                {result.tokens.map((tok, j) => (
                  <th
                    key={`h-${j}`}
                    className="border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-2 font-semibold text-[var(--text)]"
                  >
                    {tok}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.tokens.map((rowTok, i) => {
                const isSelected = i === safeRow;
                return (
                  <tr key={`r-${i}`}>
                    <td
                      className={`border border-[var(--border)] px-3 py-2 text-left font-semibold ${
                        isSelected
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'bg-[var(--surface-muted)] text-[var(--text)]'
                      }`}
                    >
                      {rowTok}
                    </td>
                    {result.tokens.map((_, j) => {
                      const masked = result.scaledScores[i][j] === null;
                      const w = result.weights[i][j] ?? 0;
                      const alpha = Math.min(0.88, Math.max(0.08, w));
                      return (
                        <td
                          key={`c-${i}-${j}`}
                          onClick={() => setActiveRow(i)}
                          className={`border border-[var(--border)] px-2.5 py-2.5 cursor-pointer ${
                            isSelected ? 'ring-1 ring-inset ring-[var(--accent)]' : ''
                          }`}
                          style={
                            masked
                              ? { backgroundColor: 'var(--surface-muted)', color: 'var(--text-muted)' }
                              : {
                                  backgroundColor: `rgba(29, 78, 216, ${alpha.toFixed(2)})`,
                                  color: alpha > 0.45 ? '#FFFFFF' : 'var(--text)',
                                }
                          }
                        >
                          {masked ? '-inf' : w.toFixed(2)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Card 3: Distribusi Bar Chart & Rincian Skor Token Aktif */}
      <div className="card-surface space-y-4 p-5">
        <h4 className="text-lg font-bold text-[var(--text)]">
          Distribusi Perhatian dari Query "{result.tokens[safeRow] ?? '-'}" (%)
        </h4>

        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="token" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
                formatter={(val) => [`${val}%`, 'Bobot Attention']}
              />
              <Bar dataKey="weight" fill="var(--accent)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <th className="py-2 pr-3">Token Key</th>
                <th className="py-2 px-3">Skor Q . K^T</th>
                <th className="py-2 px-3">Skala / sqrt(d_k)</th>
                <th className="py-2 pl-3">Bobot Softmax</th>
              </tr>
            </thead>
            <tbody>
              {result.tokens.map((tok, j) => (
                <tr key={`d-${j}`} className="border-b border-[var(--border)] last:border-b-0">
                  <td className="py-1.5 pr-3 font-semibold text-[var(--text)]">{tok}</td>
                  <td className="py-1.5 px-3 text-[var(--text-muted)]">
                    {(result.rawScores[safeRow]?.[j] ?? 0).toFixed(3)}
                  </td>
                  <td className="py-1.5 px-3 text-[var(--text)]">
                    {rowScaled[j] === null ? '-inf (masked)' : rowScaled[j].toFixed(3)}
                  </td>
                  <td className="py-1.5 pl-3 font-semibold text-[var(--accent)]">
                    {((rowWeights[j] ?? 0) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
