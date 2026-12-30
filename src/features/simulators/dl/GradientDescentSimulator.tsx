import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  LOSS_SURFACES,
  runOptimizerRace,
  type SurfaceId,
} from '../../../core/algorithms/dl/optimizers';
import { useApp } from '../../../app/AppContext';
import { MathFormula } from '../../../components/math/MathFormula';
import { StepController } from '../../../components/math/StepController';
import { ErrorState } from '../../../components/ui/States';

export function GradientDescentSimulator() {
  const { theme } = useApp();
  const [surfaceId, setSurfaceId] = useState<SurfaceId>('elongated');
  const [startX, setStartX] = useState(-3.1);
  const [startY, setStartY] = useState(2.2);
  const [learningRate, setLearningRate] = useState(0.14);
  const [totalSteps, setTotalSteps] = useState(30);
  const [stepIdx, setStepIdx] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(350);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const race = useMemo(
    () => runOptimizerRace(surfaceId, startX, startY, learningRate, totalSteps),
    [surfaceId, startX, startY, learningRate, totalSteps],
  );

  const safeIdx = Math.min(stepIdx, totalSteps);
  const anyDiverged = race.sgd.diverged || race.momentum.diverged || race.adam.diverged;

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= totalSteps) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStepIdx((i) => Math.min(totalSteps, i + 1)), speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIdx, totalSteps, speedMs]);

  // Draw contour canvas + trajectories
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const { min, max } = race.surface.bounds;
    const toPxX = (x: number) => ((x - min) / (max - min)) * w;
    const toPxY = (y: number) => h - ((y - min) / (max - min)) * h;

    const img = ctx.createImageData(w, h);
    const isDark = theme === 'dark';

    for (let py = 0; py < h; py++) {
      const y = max - (py / h) * (max - min);
      for (let px = 0; px < w; px++) {
        const x = min + (px / w) * (max - min);
        const val = race.surface.fn(x, y);
        const norm = Math.min(1, Math.log1p(Math.max(0, val)) / 4.2);
        const band = Math.floor(norm * 10) % 2 === 0 ? 0.04 : 0;
        const idx = (py * w + px) * 4;

        if (isDark) {
          img.data[idx] = Math.round(20 + norm * 32 + band * 180);
          img.data[idx + 1] = Math.round(28 + norm * 42 + band * 180);
          img.data[idx + 2] = Math.round(44 + norm * 65 + band * 180);
        } else {
          img.data[idx] = Math.round(244 - norm * 58 - band * 100);
          img.data[idx + 1] = Math.round(248 - norm * 45 - band * 100);
          img.data[idx + 2] = Math.round(252 - norm * 16 - band * 60);
        }
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Axes
    ctx.strokeStyle = isDark ? 'rgba(203,213,225,0.25)' : 'rgba(17,24,39,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(toPxX(0), 0);
    ctx.lineTo(toPxX(0), h);
    ctx.moveTo(0, toPxY(0));
    ctx.lineTo(w, toPxY(0));
    ctx.stroke();

    const drawPath = (pts: typeof race.sgd.points, color: string) => {
      const slice = pts.slice(0, safeIdx + 1);
      if (slice.length === 0) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      slice.forEach((pt, i) => {
        const px = toPxX(pt.x);
        const py = toPxY(pt.y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      const last = slice[slice.length - 1];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(toPxX(last.x), toPxY(last.y), 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isDark ? '#0F141C' : '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    drawPath(race.sgd.points, isDark ? '#FB7185' : '#BE123C');
    drawPath(race.momentum.points, isDark ? '#FBBF24' : '#B45309');
    drawPath(race.adam.points, isDark ? '#2DD4BF' : '#0F766E');

    // Start marker
    ctx.fillStyle = isDark ? '#60A5FA' : '#1D4ED8';
    ctx.beginPath();
    ctx.arc(toPxX(startX), toPxY(startY), 5, 0, Math.PI * 2);
    ctx.fill();
  }, [race, safeIdx, startX, startY, theme]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    const { min, max } = race.surface.bounds;
    const x = min + rx * (max - min);
    const y = max - ry * (max - min);
    setStartX(Number(x.toFixed(2)));
    setStartY(Number(y.toFixed(2)));
    setStepIdx(totalSteps);
  };

  const chartData = useMemo(() => {
    const rows = [];
    for (let i = 0; i <= safeIdx; i++) {
      rows.push({
        step: i,
        SGD: Number((race.sgd.points[Math.min(i, race.sgd.points.length - 1)]?.loss ?? 0).toFixed(3)),
        Momentum: Number((race.momentum.points[Math.min(i, race.momentum.points.length - 1)]?.loss ?? 0).toFixed(3)),
        Adam: Number((race.adam.points[Math.min(i, race.adam.points.length - 1)]?.loss ?? 0).toFixed(3)),
      });
    }
    return rows;
  }, [race, safeIdx]);

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-5">
        <div>
          <h2 className="text-xl font-bold text-[var(--text)]">
            Gradient Descent & Perbandingan Optimizer
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Klik titik mana saja pada peta kontur untuk mengganti posisi awal, lalu bandingkan pergerakan SGD, Momentum, dan Adam.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">Permukaan Loss</span>
            <select
              value={surfaceId}
              onChange={(e) => {
                setSurfaceId(e.target.value as SurfaceId);
                setStepIdx(totalSteps);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[var(--text)]"
            >
              {Object.values(LOSS_SURFACES).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">
              Learning Rate (η): <span className="font-mono">{learningRate.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min="0.02"
              max="0.6"
              step="0.02"
              value={learningRate}
              onChange={(e) => {
                setLearningRate(Number(e.target.value));
                setStepIdx(totalSteps);
              }}
              className="mt-2.5 w-full accent-[var(--accent)]"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">
              Jumlah Iterasi: <span className="font-mono">{totalSteps}</span>
            </span>
            <input
              type="range"
              min="10"
              max="60"
              step="5"
              value={totalSteps}
              onChange={(e) => {
                const v = Number(e.target.value);
                setTotalSteps(v);
                setStepIdx(v);
              }}
              className="mt-2.5 w-full accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="panel-muted flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <MathFormula latex={race.surface.formulaLatex} />
          <span className="text-xs text-[var(--text-muted)]">{race.surface.description}</span>
        </div>

        {anyDiverged && (
          <ErrorState
            title="Salah satu optimizer divergen"
            message="Nilai parameter melampaui batas aman akibat learning rate terlalu besar. Kurangi slider η untuk melihat lintasan konvergen."
          />
        )}

        <StepController
          currentIndex={safeIdx}
          totalSteps={totalSteps + 1}
          isPlaying={isPlaying}
          onChangeIndex={(i) => {
            setIsPlaying(false);
            setStepIdx(i);
          }}
          onTogglePlay={() => {
            if (safeIdx >= totalSteps) setStepIdx(0);
            setIsPlaying((p) => !p);
          }}
          onReset={() => {
            setStartX(-3.1);
            setStartY(2.2);
            setLearningRate(0.14);
            setStepIdx(0);
            setIsPlaying(false);
          }}
          speedMs={speedMs}
          onChangeSpeed={setSpeedMs}
          label="Iterasi"
        />
      </div>

      <div className="space-y-5">
        <div className="card-surface space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono text-[var(--text-muted)]">
              Start: ({startX}, {startY})
            </span>
            <div className="flex flex-wrap gap-3 font-medium">
              <span className="text-[var(--viz-backward)]">SGD</span>
              <span className="text-[var(--viz-warn)]">Momentum</span>
              <span className="text-[var(--viz-forward)]">Adam</span>
            </div>
          </div>
          <canvas
            ref={canvasRef}
            width={640}
            height={340}
            onClick={handleCanvasClick}
            className="mx-auto block h-auto w-full max-w-[740px] cursor-crosshair rounded-[6px] border border-[var(--border)]"
            aria-label="Peta kontur loss Gradient Descent"
          />
        </div>

        <div className="card-surface flex flex-col gap-3 p-5">
          <h3 className="font-semibold text-[var(--text)]">Kurva Loss vs Iterasi</h3>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="step" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    color: 'var(--text)',
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="SGD" stroke="var(--viz-backward)" dot={false} strokeWidth={2.2} />
                <Line type="monotone" dataKey="Momentum" stroke="var(--viz-warn)" dot={false} strokeWidth={2.2} />
                <Line type="monotone" dataKey="Adam" stroke="var(--viz-forward)" dot={false} strokeWidth={2.2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono text-xs">
            {[race.sgd, race.momentum, race.adam].map((opt) => {
              const last = opt.points[Math.min(safeIdx, opt.points.length - 1)];
              return (
                <div key={opt.name} className="panel-muted p-2.5">
                  <div className="font-semibold text-[var(--text)]">{opt.name}</div>
                  <div className="text-[var(--text-muted)]">Loss: {last.loss.toFixed(3)}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
