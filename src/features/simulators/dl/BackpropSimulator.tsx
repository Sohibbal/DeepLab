import { useEffect, useMemo, useState } from 'react';
import { Database, RefreshCw } from 'lucide-react';
import {
  DEFAULT_NN_CONFIG,
  runNeuralNetStepTrace,
  type NeuralNetConfig,
} from '../../../core/algorithms/dl/neuralNet';
import { ACTIVATION_LABELS, type ActivationId } from '../../../core/algorithms/dl/activations';
import { PRESET_DATASETS } from '../../../core/data/presets';
import type { Dataset } from '../../../core/data/types';
import { MathFormula } from '../../../components/math/MathFormula';
import { StepController } from '../../../components/math/StepController';
import { DatasetManagerModal } from '../../../components/data/DatasetManagerModal';
import { Button } from '../../../components/ui/Button';
import { ErrorState } from '../../../components/ui/States';

function edgeColor(weight: number): string {
  return weight >= 0 ? 'var(--viz-forward)' : 'var(--viz-backward)';
}

function edgeWidth(weight: number): number {
  return Math.max(1.8, Math.min(6, Math.abs(weight) * 4 + 1.5));
}

export function BackpropSimulator() {
  const [config, setConfig] = useState<NeuralNetConfig>(DEFAULT_NN_CONFIG);
  const [input, setInput] = useState<[number, number]>([0.6, 0.9]);
  const [target, setTarget] = useState(0.8);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1400);
  const [epochCount, setEpochCount] = useState(1);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [datasetOpen, setDatasetOpen] = useState(false);
  const [dataset, setDataset] = useState<Dataset>(PRESET_DATASETS[2]); // XOR preset

  const trace = useMemo(
    () => runNeuralNetStepTrace(config, input, target),
    [config, input, target],
  );

  const safeIdx = Math.min(stepIdx, Math.max(0, trace.steps.length - 1));
  const current = trace.steps[safeIdx];
  const snap = current.state;

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= trace.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((i) => Math.min(trace.steps.length - 1, i + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIdx, trace.steps.length, speedMs]);

  const applyOneEpoch = () => {
    if (trace.diverged) return;
    setConfig(trace.updatedConfig);
    setEpochCount((e) => e + 1);
    setStepIdx(0);
    setIsPlaying(false);
  };

  const resetAll = () => {
    setConfig(DEFAULT_NN_CONFIG);
    setInput([0.6, 0.9]);
    setTarget(0.8);
    setEpochCount(1);
    setStepIdx(0);
    setIsPlaying(false);
    setSelectedElement(null);
  };

  const phaseStyle = (phase?: string) => {
    if (phase === 'forward') return 'bg-[var(--viz-forward-soft)] text-[var(--viz-forward)]';
    if (phase === 'backward') return 'bg-[var(--viz-backward-soft)] text-[var(--viz-backward)]';
    if (phase === 'loss') return 'bg-[var(--viz-warn-soft)] text-[var(--viz-warn)]';
    if (phase === 'update') return 'bg-[var(--accent-soft)] text-[var(--accent-text)]';
    return 'bg-[var(--surface-muted)] text-[var(--text-muted)]';
  };

  const isHighlightedNode = (id: string) =>
    selectedElement === id || snap.highlightNodes.includes(id);
  const isHighlightedEdge = (id: string) =>
    selectedElement === id || snap.highlightEdges.includes(id);

  const loadFromDatasetRow = (rowIndex: number) => {
    const row = dataset.rows[rowIndex];
    if (!row) return;
    const nums = dataset.columns
      .filter((c) => c.type === 'number')
      .map((c) => Number(row[c.key] ?? 0));
    if (nums.length >= 3) {
      setInput([nums[0], nums[1]]);
      setTarget(nums[2]);
    } else if (nums.length === 2) {
      setInput([nums[0], 1]);
      setTarget(nums[1] > 1 ? nums[1] / 100 : nums[1]);
    }
    setStepIdx(0);
    setIsPlaying(false);
  };

  return (
    <div className="space-y-5">
      <div className="card-surface flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[var(--text)]">
              Forward & Backpropagation Interaktif (2-2-1 MLP)
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Amati aliran angka dari input ke prediksi (Forward), perhitungan Loss, aturan rantai mundur (Backward), dan pembaruan bobot.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => setDatasetOpen(true)}>
              <Database className="h-4 w-4" aria-hidden="true" />
              Sumber Data ({dataset.rows.length})
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={applyOneEpoch}
              disabled={trace.diverged}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Terapkan Update (Epoch #{epochCount + 1})
            </Button>
          </div>
        </div>

        {trace.diverged && trace.error && (
          <ErrorState title="Peringatan Divergensi Numerik" message={trace.error} />
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Aktivasi</span>
            <select
              value={config.activation}
              onChange={(e) => {
                setConfig({ ...config, activation: e.target.value as ActivationId });
                setStepIdx(0);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {(Object.keys(ACTIVATION_LABELS) as ActivationId[]).map((id) => (
                <option key={id} value={id}>
                  {ACTIVATION_LABELS[id]}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">
              Input x1: <span className="font-mono">{input[0]}</span>
            </span>
            <input
              type="number"
              step="0.1"
              value={input[0]}
              onChange={(e) => {
                setInput([Number(e.target.value) || 0, input[1]]);
                setStepIdx(0);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-[var(--text)]"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">
              Input x2: <span className="font-mono">{input[1]}</span>
            </span>
            <input
              type="number"
              step="0.1"
              value={input[1]}
              onChange={(e) => {
                setInput([input[0], Number(e.target.value) || 0]);
                setStepIdx(0);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-[var(--text)]"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">
              Target y: <span className="font-mono">{target}</span>
            </span>
            <input
              type="number"
              step="0.1"
              value={target}
              onChange={(e) => {
                setTarget(Number(e.target.value) || 0);
                setStepIdx(0);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 font-mono text-[var(--text)]"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">
              Learning Rate (η): <span className="font-mono">{config.learningRate}</span>
            </span>
            <input
              type="range"
              min="0.05"
              max="2.5"
              step="0.05"
              value={config.learningRate}
              onChange={(e) => {
                setConfig({ ...config, learningRate: Number(e.target.value) });
                setStepIdx(0);
              }}
              className="mt-2.5 w-full accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
          <span>Muat baris dari dataset:</span>
          {dataset.rows.slice(0, 6).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => loadFromDatasetRow(idx)}
              className="min-h-[34px] rounded-[4px] border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 font-mono text-[var(--text)] hover:border-[var(--accent)] cursor-pointer"
            >
              Baris {idx + 1}
            </button>
          ))}
        </div>

        <StepController
          currentIndex={safeIdx}
          totalSteps={trace.steps.length}
          isPlaying={isPlaying}
          onChangeIndex={(i) => {
            setIsPlaying(false);
            setStepIdx(i);
          }}
          onTogglePlay={() => {
            if (safeIdx >= trace.steps.length - 1) setStepIdx(0);
            setIsPlaying((p) => !p);
          }}
          onReset={resetAll}
          speedMs={speedMs}
          onChangeSpeed={setSpeedMs}
          label="Tahap"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="card-surface p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[var(--text-muted)]">Epoch #{epochCount}</span>
            <div className="flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--viz-forward)]" />
                Bobot positif / Forward
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--viz-backward)]" />
                Bobot negatif / Backward
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <svg
              viewBox="0 0 640 340"
              className="h-auto w-full min-w-[460px]"
              role="img"
              aria-label="Diagram jaringan syaraf 2 input, 2 hidden, 1 output"
            >
              <text x="90" y="28" textAnchor="middle" fill="var(--text-muted)" fontSize="13" fontWeight="600">
                Input Layer
              </text>
              <text x="320" y="28" textAnchor="middle" fill="var(--text-muted)" fontSize="13" fontWeight="600">
                Hidden Layer
              </text>
              <text x="545" y="28" textAnchor="middle" fill="var(--text-muted)" fontSize="13" fontWeight="600">
                Output Layer
              </text>

              {[
                { id: 'x1-h1', x1: 118, y1: 115, x2: 282, y2: 115, w: snap.weights.w1[0][0], lx: 200, ly: 102 },
                { id: 'x2-h1', x1: 118, y1: 235, x2: 282, y2: 122, w: snap.weights.w1[0][1], lx: 185, ly: 162 },
                { id: 'x1-h2', x1: 118, y1: 122, x2: 282, y2: 235, w: snap.weights.w1[1][0], lx: 185, ly: 205 },
                { id: 'x2-h2', x1: 118, y1: 235, x2: 282, y2: 235, w: snap.weights.w1[1][1], lx: 200, ly: 258 },
                { id: 'h1-o', x1: 358, y1: 115, x2: 508, y2: 175, w: snap.weights.w2[0], lx: 438, ly: 132 },
                { id: 'h2-o', x1: 358, y1: 235, x2: 508, y2: 180, w: snap.weights.w2[1], lx: 438, ly: 224 },
              ].map((edge) => {
                const hi = isHighlightedEdge(edge.id);
                return (
                  <g
                    key={edge.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedElement(edge.id)}
                  >
                    <line
                      x1={edge.x1}
                      y1={edge.y1}
                      x2={edge.x2}
                      y2={edge.y2}
                      stroke={edgeColor(edge.w)}
                      strokeWidth={hi ? edgeWidth(edge.w) + 1.5 : edgeWidth(edge.w)}
                      strokeOpacity={hi ? 1 : 0.45}
                    />
                    <rect
                      x={edge.lx - 26}
                      y={edge.ly - 11}
                      width="52"
                      height="20"
                      rx="4"
                      fill="var(--surface)"
                      stroke={hi ? 'var(--accent)' : 'var(--border)'}
                    />
                    <text
                      x={edge.lx}
                      y={edge.ly + 4}
                      textAnchor="middle"
                      fill="var(--text)"
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                    >
                      {edge.w.toFixed(2)}
                    </text>
                  </g>
                );
              })}

              {[
                { id: 'x1', cx: 90, cy: 115, label: 'x1', val: snap.input[0].toFixed(2), sub: 'input' },
                { id: 'x2', cx: 90, cy: 235, label: 'x2', val: snap.input[1].toFixed(2), sub: 'input' },
                {
                  id: 'h1',
                  cx: 320,
                  cy: 115,
                  label: 'h1',
                  val: `a=${snap.ah[0].toFixed(3)}`,
                  sub: `δ=${snap.deltaH[0].toFixed(3)}`,
                },
                {
                  id: 'h2',
                  cx: 320,
                  cy: 235,
                  label: 'h2',
                  val: `a=${snap.ah[1].toFixed(3)}`,
                  sub: `δ=${snap.deltaH[1].toFixed(3)}`,
                },
                {
                  id: 'o',
                  cx: 545,
                  cy: 175,
                  label: 'ŷ',
                  val: `a=${snap.ao.toFixed(3)}`,
                  sub: `δ=${snap.deltaO.toFixed(3)}`,
                },
              ].map((node) => {
                const hi = isHighlightedNode(node.id);
                const r = node.id.startsWith('x') ? 28 : 38;
                return (
                  <g
                    key={node.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedElement(node.id)}
                  >
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r={r}
                      fill="var(--surface)"
                      stroke={hi ? 'var(--accent)' : 'var(--border)'}
                      strokeWidth={hi ? 3.5 : 2}
                    />
                    <text
                      x={node.cx}
                      y={node.cy - (node.id.startsWith('x') ? 4 : 10)}
                      textAnchor="middle"
                      fill="var(--text)"
                      fontSize="13"
                      fontWeight="700"
                    >
                      {node.label}
                    </text>
                    <text
                      x={node.cx}
                      y={node.cy + (node.id.startsWith('x') ? 13 : 6)}
                      textAnchor="middle"
                      fill="var(--viz-forward)"
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                    >
                      {node.val}
                    </text>
                    {!node.id.startsWith('x') && (
                      <text
                        x={node.cx}
                        y={node.cy + 21}
                        textAnchor="middle"
                        fill="var(--viz-backward)"
                        fontSize="10.5"
                        fontFamily="var(--font-mono)"
                      >
                        {node.sub}
                      </text>
                    )}
                  </g>
                );
              })}

              <text
                x="545"
                y="240"
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="12"
                fontFamily="var(--font-mono)"
              >
                target y = {snap.target.toFixed(2)}
              </text>
              <text
                x="545"
                y="260"
                textAnchor="middle"
                fill="var(--viz-warn)"
                fontSize="12"
                fontWeight="600"
                fontFamily="var(--font-mono)"
              >
                Loss = {snap.loss.toFixed(5)}
              </text>
            </svg>
          </div>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Klik neuron atau garis bobot pada diagram untuk menyorot jalur terkait.
          </p>
        </div>

        <div className="card-surface flex flex-col gap-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`rounded-[4px] px-2.5 py-0.5 text-xs font-semibold uppercase ${phaseStyle(current.phase)}`}>
              {current.phase === 'forward'
                ? 'Forward Pass'
                : current.phase === 'backward'
                  ? 'Backward Pass'
                  : current.phase === 'loss'
                    ? 'Hitung Loss'
                    : current.phase === 'update'
                      ? 'Update Bobot'
                      : 'Info'}
            </span>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              Step {safeIdx + 1} / {trace.steps.length}
            </span>
          </div>

          <h3 className="text-lg font-bold text-[var(--text)]">{current.title}</h3>
          <p className="text-sm text-[var(--text)]">{current.explanation}</p>

          {current.formulaLatex && (
            <div className="panel-muted px-3.5 py-3">
              <MathFormula latex={current.formulaLatex} display />
            </div>
          )}

          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[var(--text-muted)]">
              Ringkasan Gradien Saat Ini
            </p>
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="panel-muted p-2.5">
                <div className="text-[var(--text-muted)]">dL/dw(h1→o)</div>
                <div className="text-sm font-semibold text-[var(--text)]">{snap.dL_dw2[0].toFixed(4)}</div>
              </div>
              <div className="panel-muted p-2.5">
                <div className="text-[var(--text-muted)]">dL/dw(h2→o)</div>
                <div className="text-sm font-semibold text-[var(--text)]">{snap.dL_dw2[1].toFixed(4)}</div>
              </div>
              <div className="panel-muted p-2.5">
                <div className="text-[var(--text-muted)]">dL/dw(x1→h1)</div>
                <div className="text-sm font-semibold text-[var(--text)]">{snap.dL_dw1[0][0].toFixed(4)}</div>
              </div>
              <div className="panel-muted p-2.5">
                <div className="text-[var(--text-muted)]">dL/dw(x2→h2)</div>
                <div className="text-sm font-semibold text-[var(--text)]">{snap.dL_dw1[1][1].toFixed(4)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DatasetManagerModal
        open={datasetOpen}
        onClose={() => setDatasetOpen(false)}
        activeDataset={dataset}
        onSelectDataset={(ds) => setDataset(ds)}
        compatibleTag="backprop"
      />
    </div>
  );
}
