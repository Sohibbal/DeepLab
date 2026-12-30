import { useEffect, useMemo, useState } from 'react';
import { Database } from 'lucide-react';
import {
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { runLinearRegressionTrace } from '../../../core/algorithms/ml/linearReg';
import { PRESET_DATASETS } from '../../../core/data/presets';
import type { Dataset } from '../../../core/data/types';
import { DatasetManagerModal } from '../../../components/data/DatasetManagerModal';
import { MathFormula } from '../../../components/math/MathFormula';
import { StepController } from '../../../components/math/StepController';
import { Button } from '../../../components/ui/Button';
import { ErrorState } from '../../../components/ui/States';

export function LinearRegressionSimulator() {
  const [dataset, setDataset] = useState<Dataset>(PRESET_DATASETS[0]);
  const [datasetOpen, setDatasetOpen] = useState(false);

  const numericCols = useMemo(
    () => dataset.columns.filter((c) => c.type === 'number'),
    [dataset],
  );

  const [xCol, setXCol] = useState<string>(numericCols[0]?.key ?? '');
  const [yCol, setYCol] = useState<string>(numericCols[1]?.key ?? numericCols[0]?.key ?? '');
  const [learningRate, setLearningRate] = useState(0.02);
  const [epochs, setEpochs] = useState(80);
  const [stepIdx, setStepIdx] = useState(80);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(350);

  useEffect(() => {
    if (numericCols.length > 0 && !numericCols.some((c) => c.key === xCol)) {
      setXCol(numericCols[0].key);
    }
    if (numericCols.length > 1 && !numericCols.some((c) => c.key === yCol)) {
      setYCol(numericCols[1].key);
    } else if (numericCols.length === 1 && !numericCols.some((c) => c.key === yCol)) {
      setYCol(numericCols[0].key);
    }
  }, [numericCols, xCol, yCol]);

  const points = useMemo(() => {
    if (!xCol || !yCol) return [];
    return dataset.rows
      .map((r) => ({ x: Number(r[xCol]), y: Number(r[yCol]) }))
      .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  }, [dataset, xCol, yCol]);

  const result = useMemo(
    () => runLinearRegressionTrace(points, learningRate, epochs),
    [points, learningRate, epochs],
  );

  const safeIdx = Math.min(stepIdx, Math.max(0, result.steps.length - 1));
  const current = result.steps[safeIdx];
  const snap = current?.state;

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= result.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(
      () => setStepIdx((i) => Math.min(result.steps.length - 1, i + 1)),
      speedMs,
    );
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIdx, result.steps.length, speedMs]);

  const scatterAndLine = useMemo(() => {
    if (!snap || points.length === 0) return [];
    const sorted = [...points].sort((a, b) => a.x - b.x);
    return sorted.map((p) => ({
      x: p.x,
      actual: p.y,
      predicted: Number((snap.w * p.x + snap.b).toFixed(3)),
    }));
  }, [points, snap]);

  const mseCurve = useMemo(
    () =>
      result.steps.slice(0, safeIdx + 1).map((s) => ({
        epoch: s.state.epoch,
        MSE: Number(s.state.mse.toFixed(3)),
      })),
    [result.steps, safeIdx],
  );

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--text)]">
              Linear Regression + Gradient Descent (Data Dinamis)
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Dataset aktif: <strong className="text-[var(--text)]">{dataset.name}</strong> ({points.length} titik valid).
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setDatasetOpen(true)}>
            <Database className="h-4 w-4" aria-hidden="true" />
            Ganti / Upload Data
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Fitur X (numerik)</span>
            <select
              value={xCol}
              onChange={(e) => setXCol(e.target.value)}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {numericCols.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Target Y (numerik)</span>
            <select
              value={yCol}
              onChange={(e) => setYCol(e.target.value)}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {numericCols.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">
              Learning Rate (η): <span className="font-mono">{learningRate}</span>
            </span>
            <input
              type="range"
              min="0.002"
              max="0.08"
              step="0.002"
              value={learningRate}
              onChange={(e) => {
                setLearningRate(Number(e.target.value));
                setStepIdx(epochs);
              }}
              className="mt-2.5 w-full accent-[var(--accent)]"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">
              Epochs: <span className="font-mono">{epochs}</span>
            </span>
            <input
              type="range"
              min="20"
              max="200"
              step="10"
              value={epochs}
              onChange={(e) => {
                const v = Number(e.target.value);
                setEpochs(v);
                setStepIdx(v);
              }}
              className="mt-2.5 w-full accent-[var(--accent)]"
            />
          </label>
        </div>

        {result.error && <ErrorState message={result.error} />}

        {result.steps.length > 0 && (
          <StepController
            currentIndex={safeIdx}
            totalSteps={result.steps.length}
            isPlaying={isPlaying}
            onChangeIndex={(i) => {
              setIsPlaying(false);
              setStepIdx(i);
            }}
            onTogglePlay={() => {
              if (safeIdx >= result.steps.length - 1) setStepIdx(0);
              setIsPlaying((p) => !p);
            }}
            onReset={() => {
              setStepIdx(0);
              setIsPlaying(false);
            }}
            speedMs={speedMs}
            onChangeSpeed={setSpeedMs}
            label="Epoch"
          />
        )}
      </div>

      {snap && current && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-4 font-mono">
            <div className="card-surface p-4">
              <div className="text-xs text-[var(--text-muted)]">Slope (w)</div>
              <div className="text-xl font-bold text-[var(--text)]">{snap.w.toFixed(3)}</div>
            </div>
            <div className="card-surface p-4">
              <div className="text-xs text-[var(--text-muted)]">Intercept (b)</div>
              <div className="text-xl font-bold text-[var(--text)]">{snap.b.toFixed(3)}</div>
            </div>
            <div className="card-surface p-4">
              <div className="text-xs text-[var(--text-muted)]">MSE</div>
              <div className="text-xl font-bold text-[var(--viz-backward)]">{snap.mse.toFixed(3)}</div>
            </div>
            <div className="card-surface p-4">
              <div className="text-xs text-[var(--text-muted)]">R² Score</div>
              <div className="text-xl font-bold text-[var(--viz-forward)]">{snap.r2.toFixed(3)}</div>
            </div>
          </div>

          <div className="panel-muted px-4 py-3">
            {current.formulaLatex && <MathFormula latex={current.formulaLatex} display />}
            <p className="text-sm text-[var(--text-muted)]">{current.explanation}</p>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="card-surface space-y-2 p-4">
              <h3 className="font-semibold text-[var(--text)]">Sebaran Data & Garis Regresi</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={scatterAndLine}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="x" type="number" stroke="var(--text-muted)" fontSize={12} domain={['auto', 'auto']} />
                    <YAxis stroke="var(--text-muted)" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                        color: 'var(--text)',
                      }}
                    />
                    <Scatter dataKey="actual" fill="var(--viz-forward)" name="Data Aktual" />
                    <Line type="monotone" dataKey="predicted" stroke="var(--accent)" strokeWidth={2.6} dot={false} name="Garis Prediksi" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface space-y-2 p-4">
              <h3 className="font-semibold text-[var(--text)]">Penurunan MSE per Epoch</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mseCurve}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="epoch" stroke="var(--text-muted)" fontSize={12} />
                    <YAxis stroke="var(--text-muted)" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface)',
                        borderColor: 'var(--border)',
                        color: 'var(--text)',
                      }}
                    />
                    <Line type="monotone" dataKey="MSE" stroke="var(--viz-backward)" strokeWidth={2.2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      <DatasetManagerModal
        open={datasetOpen}
        onClose={() => setDatasetOpen(false)}
        activeDataset={dataset}
        onSelectDataset={(ds) => {
          setDataset(ds);
          setStepIdx(epochs);
        }}
        compatibleTag="linear-reg"
      />
    </div>
  );
}
