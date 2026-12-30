import { useEffect, useMemo, useState } from 'react';
import {
  CNN_KERNELS,
  CNN_PRESETS,
  runConvAndPool,
  type CnnKernel,
  type CnnPreset,
  type PoolingMode,
} from '../../../core/algorithms/dl/conv2d';
import { MathFormula } from '../../../components/math/MathFormula';
import { StepController } from '../../../components/math/StepController';

export function CnnStepperSimulator() {
  const [presetId, setPresetId] = useState<CnnPreset['id']>('verticalEdge');
  const [grid, setGrid] = useState<number[][]>(() =>
    CNN_PRESETS.verticalEdge.grid.map((row) => [...row]),
  );
  const [kernelId, setKernelId] = useState<CnnKernel['id']>('verticalEdge');
  const [poolingMode, setPoolingMode] = useState<PoolingMode>('max');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(650);

  const kernel = CNN_KERNELS[kernelId];
  const result = useMemo(
    () => runConvAndPool(grid, kernel.matrix, poolingMode),
    [grid, kernel.matrix, poolingMode],
  );

  const safeIdx = Math.min(stepIdx, Math.max(0, result.steps.length - 1));
  const current = result.steps[safeIdx];
  const { row: activeR, col: activeC } = current.state;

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

  const loadPreset = (id: CnnPreset['id']) => {
    setPresetId(id);
    setGrid(CNN_PRESETS[id].grid.map((r) => [...r]));
    setStepIdx(0);
    setIsPlaying(false);
  };

  const toggleCell = (r: number, c: number) => {
    setGrid((prev) =>
      prev.map((rowArr, ri) =>
        ri === r ? rowArr.map((val, ci) => (ci === c ? (val === 1 ? 0 : 1) : val)) : rowArr,
      ),
    );
  };

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-5">
        <div>
          <h3 className="text-xl font-bold text-[var(--text)]">
            CNN Convolution & Pooling Stepper (6x6 x 3x3)
          </h3>
          <p className="text-sm text-[var(--text-muted)]">
            Klik piksel pada matriks input 6x6 untuk mengubah pola (0/1), pilih kernel 3x3, lalu jalankan langkah konvolusi hingga Max/Average Pooling.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Preset Pola Citra</span>
            <select
              value={presetId}
              onChange={(e) => loadPreset(e.target.value as CnnPreset['id'])}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {Object.values(CNN_PRESETS).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Kernel / Filter 3x3</span>
            <select
              value={kernelId}
              onChange={(e) => {
                setKernelId(e.target.value as CnnKernel['id']);
                setStepIdx(0);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {Object.values(CNN_KERNELS).map((k) => (
                <option key={k.id} value={k.id}>
                  {k.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Mode Pooling 2x2</span>
            <select
              value={poolingMode}
              onChange={(e) => setPoolingMode(e.target.value as PoolingMode)}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              <option value="max">Max Pooling (ambil terbesar)</option>
              <option value="avg">Average Pooling (rata-rata)</option>
            </select>
          </label>
        </div>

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
          label="Posisi"
        />
      </div>

      {/* Input Grid + Kernel */}
      <div className="card-surface space-y-4 p-5">
        <h4 className="font-semibold text-[var(--text)]">
          1. Input Piksel 6x6 (klik sel untuk ubah) & Kernel 3x3
        </h4>
        <div className="flex flex-wrap items-start gap-8">
          <div className="space-y-1.5">
            <p className="font-mono text-xs text-[var(--text-muted)]">Input (6x6)</p>
            <div className="grid grid-cols-6 gap-1">
              {grid.map((rowArr, r) =>
                rowArr.map((val, c) => {
                  const inPatch =
                    r >= activeR && r < activeR + 3 && c >= activeC && c < activeC + 3;
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => toggleCell(r, c)}
                      aria-label={`Piksel ${r},${c} nilai ${val}`}
                      className={`h-11 w-11 rounded-[4px] border font-mono text-sm font-bold transition-colors cursor-pointer ${
                        inPatch
                          ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/40'
                          : 'border-[var(--border)]'
                      } ${
                        val === 1
                          ? 'bg-[var(--text)] text-[var(--surface)]'
                          : 'bg-[var(--bg)] text-[var(--text-muted)]'
                      }`}
                    >
                      {val}
                    </button>
                  );
                }),
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-xs text-[var(--text-muted)]">
              Kernel ({kernel.label})
            </p>
            <div className="grid grid-cols-3 gap-1">
              {kernel.matrix.map((rowArr, r) =>
                rowArr.map((val, c) => (
                  <div
                    key={`k-${r}-${c}`}
                    className="flex h-11 w-12 items-center justify-center rounded-[4px] border border-[var(--border)] bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent-text)]"
                  >
                    {val}
                  </div>
                )),
              )}
            </div>
          </div>
        </div>

        <div className="panel-muted px-4 py-3">
          {current.formulaLatex && <MathFormula latex={current.formulaLatex} display />}
          <p className="text-sm text-[var(--text-muted)]">{current.explanation}</p>
        </div>
      </div>

      {/* Feature Map + Pooled Map */}
      <div className="card-surface space-y-4 p-5">
        <h4 className="font-semibold text-[var(--text)]">
          2. Feature Map (4x4) dan Hasil {poolingMode === 'max' ? 'Max' : 'Average'} Pooling (2x2)
        </h4>
        <div className="flex flex-wrap items-start gap-8">
          <div className="space-y-1.5">
            <p className="font-mono text-xs text-[var(--text-muted)]">Feature Map (4x4)</p>
            <div className="grid grid-cols-4 gap-1.5">
              {result.featureMap.map((rowArr, r) =>
                rowArr.map((val, c) => {
                  const isActive = r === activeR && c === activeC;
                  return (
                    <button
                      key={`f-${r}-${c}`}
                      type="button"
                      onClick={() => setStepIdx(r * 4 + c)}
                      className={`h-12 w-14 rounded-[4px] border font-mono text-xs font-bold cursor-pointer ${
                        isActive
                          ? 'border-[var(--viz-forward)] bg-[var(--viz-forward-soft)] text-[var(--viz-forward)] ring-2 ring-[var(--viz-forward)]/40'
                          : 'border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text)]'
                      }`}
                    >
                      {val}
                    </button>
                  );
                }),
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-xs text-[var(--text-muted)]">
              Pooled Map (2x2, {poolingMode})
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {result.pooledMap.map((rowArr, r) =>
                rowArr.map((val, c) => (
                  <div
                    key={`p-${r}-${c}`}
                    className="flex h-14 w-16 items-center justify-center rounded-[4px] border border-[var(--accent)] bg-[var(--accent-soft)] font-mono text-sm font-bold text-[var(--accent-text)]"
                  >
                    {val}
                  </div>
                )),
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
