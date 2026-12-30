import { useMemo, useState } from 'react';
import { Database } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { runFuzzyMamdani } from '../../../core/algorithms/classic/fuzzy';
import { PRESET_DATASETS } from '../../../core/data/presets';
import type { Dataset } from '../../../core/data/types';
import { DatasetManagerModal } from '../../../components/data/DatasetManagerModal';
import { Button } from '../../../components/ui/Button';

export function FuzzySimulator() {
  const [temp, setTemp] = useState(30);
  const [humidity, setHumidity] = useState(65);
  const [datasetOpen, setDatasetOpen] = useState(false);
  const [dataset, setDataset] = useState<Dataset>(PRESET_DATASETS[3]);

  const result = useMemo(() => runFuzzyMamdani(temp, humidity), [temp, humidity]);

  const applyRow = (idx: number) => {
    const row = dataset.rows[idx];
    if (!row) return;
    const nums = dataset.columns
      .filter((c) => c.type === 'number')
      .map((c) => Number(row[c.key] ?? 0));
    if (nums.length >= 2) {
      setTemp(Math.max(15, Math.min(40, nums[0])));
      setHumidity(Math.max(20, Math.min(100, nums[1])));
    }
  };

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--text)]">
              Logika Fuzzy Mamdani (Kontrol Kipas Ruang Server)
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Fuzzifikasi input crisp menjadi derajat keanggotaan, evaluasi aturan MIN/MAX, agregasi area, dan defuzzifikasi Centroid.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setDatasetOpen(true)}>
            <Database className="h-4 w-4" aria-hidden="true" />
            Data Lingkungan ({dataset.rows.length})
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm">
            <span className="flex justify-between font-medium text-[var(--text)]">
              <span>Suhu Ruangan</span>
              <span className="font-mono">{temp} °C</span>
            </span>
            <input
              type="range"
              min="15"
              max="40"
              step="0.5"
              value={temp}
              onChange={(e) => setTemp(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="flex justify-between font-medium text-[var(--text)]">
              <span>Kelembaban</span>
              <span className="font-mono">{humidity} %</span>
            </span>
            <input
              type="range"
              min="20"
              max="100"
              step="1"
              value={humidity}
              onChange={(e) => setHumidity(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span>Sampel dataset:</span>
          {dataset.rows.slice(0, 6).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyRow(idx)}
              className="min-h-[34px] rounded-[4px] border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 font-mono text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
            >
              Baris {idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-4">
          <div className="card-surface space-y-3 p-5">
            <h3 className="font-semibold text-[var(--text)]">1. Derajat Keanggotaan (Fuzzifikasi)</h3>
            <div className="space-y-2 text-sm">
              <p className="font-medium text-[var(--text-muted)]">Suhu ({temp} °C):</p>
              <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                {result.tempMemberships.map((m) => (
                  <div key={m.label} className="panel-muted p-2.5">
                    <div className="text-[var(--text-muted)]">{m.label}</div>
                    <div className="text-sm font-semibold text-[var(--text)]">{m.degree.toFixed(2)}</div>
                  </div>
                ))}
              </div>
              <p className="pt-2 font-medium text-[var(--text-muted)]">Kelembaban ({humidity} %):</p>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                {result.humidityMemberships.map((m) => (
                  <div key={m.label} className="panel-muted p-2.5">
                    <div className="text-[var(--text-muted)]">{m.label}</div>
                    <div className="text-sm font-semibold text-[var(--text)]">{m.degree.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card-surface space-y-2.5 p-5">
            <h3 className="font-semibold text-[var(--text)]">2. Evaluasi Aturan (Operator MIN)</h3>
            <div className="space-y-1.5 text-xs">
              {result.rules.map((r) => (
                <div
                  key={r.id}
                  className={`flex items-center justify-between gap-2 rounded-[6px] border px-3 py-2 ${
                    r.strength > 0
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border)] bg-[var(--surface-muted)] opacity-70'
                  }`}
                >
                  <span className="text-[var(--text)]">
                    <strong className="font-mono">{r.id}:</strong> {r.description}
                  </span>
                  <span className="shrink-0 font-mono font-semibold text-[var(--text)]">
                    {r.strength.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card-surface flex flex-col gap-4 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-semibold text-[var(--text)]">3. Agregasi & Defuzzifikasi Centroid</h3>
            <div className="rounded-[6px] bg-[var(--viz-forward-soft)] px-3 py-1 font-mono text-base font-bold text-[var(--viz-forward)]">
              Kecepatan Kipas: {result.outputSpeed.toFixed(1)}%
            </div>
          </div>

          <div className="h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={result.curve}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="z" stroke="var(--text-muted)" fontSize={12} unit="%" />
                <YAxis domain={[0, 1]} stroke="var(--text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--text)',
                  }}
                />
                <Line type="monotone" dataKey="slow" stroke="var(--text-muted)" strokeDasharray="4 4" dot={false} name="Lambat" />
                <Line type="monotone" dataKey="medium" stroke="var(--viz-warn)" strokeDasharray="4 4" dot={false} name="Sedang" />
                <Line type="monotone" dataKey="fast" stroke="var(--viz-backward)" strokeDasharray="4 4" dot={false} name="Cepat" />
                <Area
                  type="monotone"
                  dataKey="aggregated"
                  stroke="var(--accent)"
                  fill="var(--accent-soft)"
                  strokeWidth={2.2}
                  name="Area Agregasi"
                />
                <ReferenceLine
                  x={Math.round(result.outputSpeed / 2) * 2}
                  stroke="var(--viz-forward)"
                  strokeWidth={2.5}
                  label={{ value: `Centroid ${result.outputSpeed.toFixed(1)}%`, fill: 'var(--viz-forward)', fontSize: 11, position: 'insideTopRight' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Garis putus-putus menampilkan himpunan output awal; area biru adalah hasil pemotongan (clipping) dan penggabungan MAX dari aturan aktif.
          </p>
        </div>
      </div>

      <DatasetManagerModal
        open={datasetOpen}
        onClose={() => setDatasetOpen(false)}
        activeDataset={dataset}
        onSelectDataset={(ds) => setDataset(ds)}
        compatibleTag="fuzzy"
      />
    </div>
  );
}
