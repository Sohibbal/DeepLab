import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  GATE_DATASETS,
  runPerceptronTraining,
} from '../../../core/algorithms/classic/perceptron';
import { MathFormula } from '../../../components/math/MathFormula';
import { StepController } from '../../../components/math/StepController';

type GateKey = 'AND' | 'OR' | 'XOR';

export function PerceptronSimulator() {
  const [gate, setGate] = useState<GateKey>('AND');
  const [learningRate, setLearningRate] = useState(0.2);
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(500);

  const points = GATE_DATASETS[gate];
  const result = useMemo(
    () => runPerceptronTraining(points, learningRate, 15),
    [points, learningRate],
  );

  const safeIdx = Math.min(stepIdx, Math.max(0, result.steps.length - 1));
  const current = result.steps[safeIdx];
  const snap = current.state;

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

  // Decision boundary line w1*x1 + w2*x2 + b = 0 -> x2 = -(w1*x1 + b)/w2
  const toSvgX = (x: number) => 60 + x * 180;
  const toSvgY = (y: number) => 240 - y * 180;

  let lineCoords: { x1: number; y1: number; x2: number; y2: number } | null = null;
  if (Math.abs(snap.w2) > 1e-5) {
    const xA = -0.35;
    const xB = 1.35;
    const yA = -(snap.w1 * xA + snap.b) / snap.w2;
    const yB = -(snap.w1 * xB + snap.b) / snap.w2;
    lineCoords = { x1: toSvgX(xA), y1: toSvgY(yA), x2: toSvgX(xB), y2: toSvgY(yB) };
  }

  return (
    <div className="space-y-5">
      <div className="card-surface space-y-4 p-5">
        <div>
          <h2 className="text-xl font-bold text-[var(--text)]">
            Perceptron Klasik: Garis Keputusan & Batas XOR
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Lihat bagaimana satu neuron belajar memisahkan gerbang logika AND dan OR, namun gagal pada XOR karena tidak terpisah secara linear.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-wrap gap-2">
            {(['AND', 'OR', 'XOR'] as GateKey[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGate(g);
                  setStepIdx(0);
                  setIsPlaying(false);
                }}
                className={`min-h-[44px] rounded-[6px] border px-4 text-sm font-semibold cursor-pointer ${
                  gate === g
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-muted)]'
                }`}
              >
                Gerbang {g}
              </button>
            ))}
          </div>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-[var(--text)]">
              Learning Rate (η): <span className="font-mono">{learningRate}</span>
            </span>
            <input
              type="range"
              min="0.05"
              max="0.8"
              step="0.05"
              value={learningRate}
              onChange={(e) => {
                setLearningRate(Number(e.target.value));
                setStepIdx(0);
              }}
              className="w-full accent-[var(--accent)]"
            />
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
        />
      </div>

      <div className="space-y-5">
        <div className="card-surface p-5">
          <svg viewBox="0 0 340 300" className="mx-auto h-auto w-full max-w-[480px]" role="img" aria-label="Batas keputusan Perceptron">
            <rect x="30" y="20" width="280" height="250" fill="var(--surface-muted)" stroke="var(--border)" />
            <line x1="60" y1="240" x2="290" y2="240" stroke="var(--text-muted)" strokeWidth="1.2" />
            <line x1="60" y1="240" x2="60" y2="35" stroke="var(--text-muted)" strokeWidth="1.2" />
            <text x="290" y="258" textAnchor="end" fontSize="11" fill="var(--text-muted)">x1</text>
            <text x="46" y="42" textAnchor="end" fontSize="11" fill="var(--text-muted)">x2</text>

            {lineCoords && (
              <line
                x1={lineCoords.x1}
                y1={lineCoords.y1}
                x2={lineCoords.x2}
                y2={lineCoords.y2}
                stroke="var(--accent)"
                strokeWidth="3"
              />
            )}

            {points.map((p, i) => {
              const cx = toSvgX(p.x1);
              const cy = toSvgY(p.x2);
              const active = snap.sampleIndex === i;
              return (
                <g key={i}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={active ? 15 : 12}
                    fill={p.target === 1 ? 'var(--viz-forward)' : 'var(--viz-backward)'}
                    stroke={active ? 'var(--text)' : 'var(--surface)'}
                    strokeWidth={active ? 3 : 2}
                  />
                  <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF">
                    {p.target}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="card-surface space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-[var(--text)]">{current.title}</h3>
            <span
              className={`rounded-[4px] px-2.5 py-0.5 text-xs font-semibold ${
                result.converged
                  ? 'bg-[var(--viz-forward-soft)] text-[var(--viz-forward)]'
                  : 'bg-[var(--viz-backward-soft)] text-[var(--viz-backward)]'
              }`}
            >
              {result.converged
                ? `Konvergen di Epoch ${result.epochsRun}`
                : `Tidak Konvergen (${result.epochsRun} epoch)`}
            </span>
          </div>

          <p className="text-sm text-[var(--text)]">{current.explanation}</p>
          {current.formulaLatex && (
            <div className="panel-muted px-3 py-2">
              <MathFormula latex={current.formulaLatex} display />
            </div>
          )}

          {!result.converged && gate === 'XOR' && (
            <div className="space-y-2 rounded-[8px] border border-[var(--viz-warn)] bg-[var(--viz-warn-soft)] p-3.5 text-sm text-[var(--text)]">
              <p>
                <strong>Kenapa XOR gagal?</strong> Tidak ada satu garis lurus pun yang dapat memisahkan titik (0,1) dan (1,0) dari (0,0) dan (1,1). Dibutuhkan hidden layer non-linear.
              </p>
              <Link
                to="/deep-learning?tab=simulator&sim=backprop"
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)] hover:underline"
              >
                Coba solusinya di simulator Backpropagation (Deep Learning)
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
