import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RefreshCw, Shuffle } from 'lucide-react';
import {
  computeSamplingDistribution,
  SAMPLING_PRESETS,
  sampleNextToken,
} from '../../../core/algorithms/genai/sampling';
import { Button } from '../../../components/ui/Button';

export function SamplingSimulator() {
  const [presetId, setPresetId] = useState(SAMPLING_PRESETS[0].id);
  const [temperature, setTemperature] = useState(0.8);
  const [topK, setTopK] = useState(5);
  const [topP, setTopP] = useState(0.9);
  const [history, setHistory] = useState<string[]>([]);

  const preset = SAMPLING_PRESETS.find((p) => p.id === presetId) ?? SAMPLING_PRESETS[0];

  const rows = useMemo(
    () => computeSamplingDistribution(preset.candidates, temperature, topK, topP),
    [preset.candidates, temperature, topK, topP],
  );

  const chartData = useMemo(
    () =>
      rows.map((r) => ({
        token: r.token,
        prob: Number((r.finalProb * 100).toFixed(1)),
        rawProb: Number((r.rawProb * 100).toFixed(1)),
        kept: r.kept,
      })),
    [rows],
  );

  const keptCount = rows.filter((r) => r.kept).length;

  const handleSample = () => {
    const picked = sampleNextToken(rows);
    setHistory((prev) => [picked, ...prev].slice(0, 8));
  };

  return (
    <div className="space-y-5">
      {/* Card 1: Kontrol Temperature, Top-K, Top-P */}
      <div className="card-surface space-y-4 p-5">
        <div>
          <h3 className="text-xl font-bold text-[var(--text)]">
            Next-Token Sampling Explorer (Temperature, Top-K, Top-P)
          </h3>
          <p className="text-sm text-[var(--text-muted)]">
            Atur parameter decoding dan amati bagaimana distribusi probabilitas kandidat token berikutnya berubah secara real time.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLING_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPresetId(p.id);
                setHistory([]);
              }}
              className={`min-h-[38px] rounded-[6px] border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                p.id === presetId
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text)] hover:border-[var(--accent)]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="panel-muted p-3.5 font-mono text-sm text-[var(--text)]">
          <span className="mb-1 block font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
            Prompt Konteks
          </span>
          <pre className="whitespace-pre-wrap">{preset.prompt}___</pre>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="flex justify-between font-medium text-[var(--text)]">
              <span>Temperature (T)</span>
              <span className="font-mono text-[var(--accent)]">{temperature.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min="0.1"
              max="2.0"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="flex justify-between font-medium text-[var(--text)]">
              <span>Top-K</span>
              <span className="font-mono text-[var(--accent)]">{topK}</span>
            </span>
            <input
              type="range"
              min="1"
              max={preset.candidates.length}
              step="1"
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="flex justify-between font-medium text-[var(--text)]">
              <span>Top-P (Nucleus)</span>
              <span className="font-mono text-[var(--accent)]">{topP.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={topP}
              onChange={(e) => setTopP(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={handleSample}>
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            <span>Acak Token Berikutnya</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setTemperature(0.8);
              setTopK(5);
              setTopP(0.9);
              setHistory([]);
            }}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </Button>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            Kandidat lolos filter: <strong className="text-[var(--viz-forward)]">{keptCount}</strong> / {rows.length}
          </span>
        </div>

        {history.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[var(--text-muted)]">Hasil sampling terakhir:</span>
            {history.map((tok, idx) => (
              <span
                key={`${tok}-${idx}`}
                className="rounded-[4px] border border-[var(--viz-forward)] bg-[var(--viz-forward-soft)] px-2 py-0.5 font-mono font-semibold text-[var(--text)]"
              >
                {tok}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card 2: Grafik Probabilitas Final */}
      <div className="card-surface space-y-2 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-lg font-bold text-[var(--text)]">
            Distribusi Probabilitas Final Setelah Filter (%)
          </h4>
          <span className="text-xs text-[var(--text-muted)]">
            Biru = lolos Top-K & Top-P | Abu-abu = terpotong (0%)
          </span>
        </div>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="token" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--text)',
                }}
                formatter={(val, name) => [
                  `${val}%`,
                  name === 'prob' ? 'Prob. Final' : 'Prob. Awal',
                ]}
              />
              <Bar dataKey="prob" radius={[4, 4, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell
                    key={`cell-${entry.token}`}
                    fill={entry.kept ? 'var(--accent)' : 'var(--border)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Card 3: Tabel Langkah Perhitungan */}
      <div className="card-surface space-y-3 p-5">
        <h4 className="text-lg font-bold text-[var(--text)]">
          Rincian Perhitungan: Logit {'->'} z/T {'->'} Softmax {'->'} Filter
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                <th className="py-2 pr-3">Token</th>
                <th className="py-2 px-3">Logit Awal</th>
                <th className="py-2 px-3">z / T</th>
                <th className="py-2 px-3">Softmax Awal</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 pl-3">Prob. Final</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.token} className="border-b border-[var(--border)] last:border-b-0">
                  <td className="py-2 pr-3 font-semibold text-[var(--text)]">{r.token}</td>
                  <td className="py-2 px-3 text-[var(--text-muted)]">{r.logit.toFixed(1)}</td>
                  <td className="py-2 px-3 text-[var(--text)]">{r.scaledLogit.toFixed(2)}</td>
                  <td className="py-2 px-3 text-[var(--text-muted)]">
                    {(r.rawProb * 100).toFixed(1)}%
                  </td>
                  <td className="py-2 px-3 font-sans">
                    <span
                      className={`rounded-[4px] px-2 py-0.5 text-[11px] font-semibold ${
                        r.kept
                          ? 'bg-[var(--viz-forward-soft)] text-[var(--viz-forward)]'
                          : 'bg-[var(--surface-muted)] text-[var(--text-muted)]'
                      }`}
                    >
                      {r.kept ? 'Lolos' : !r.keptByTopK ? 'Dipotong K' : 'Dipotong P'}
                    </span>
                  </td>
                  <td className="py-2 pl-3 font-semibold text-[var(--accent)]">
                    {(r.finalProb * 100).toFixed(1)}%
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
