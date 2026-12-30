import type { TraceStep } from '../types';

export interface XYPoint {
  x: number;
  y: number;
}

export interface LinearRegSnapshot {
  epoch: number;
  w: number;
  b: number;
  dw: number;
  db: number;
  mse: number;
  r2: number;
}

export interface LinearRegResult {
  steps: TraceStep<LinearRegSnapshot>[];
  finalW: number;
  finalB: number;
  finalMse: number;
  finalRmse: number;
  finalR2: number;
  diverged: boolean;
  error?: string;
}

function computeMetrics(points: XYPoint[], w: number, b: number) {
  const n = points.length;
  const meanY = points.reduce((s, p) => s + p.y, 0) / n;
  let ssRes = 0;
  let ssTot = 0;
  let dw = 0;
  let db = 0;

  for (const p of points) {
    const err = w * p.x + b - p.y;
    ssRes += err * err;
    ssTot += (p.y - meanY) * (p.y - meanY);
    dw += (2 / n) * err * p.x;
    db += (2 / n) * err;
  }

  const mse = ssRes / n;
  const r2 = ssTot > 1e-12 ? 1 - ssRes / ssTot : 1;
  return { mse, r2, dw, db };
}

export function runLinearRegressionTrace(
  points: XYPoint[],
  learningRate: number,
  epochs: number,
): LinearRegResult {
  if (points.length < 2) {
    return {
      steps: [],
      finalW: 0,
      finalB: 0,
      finalMse: 0,
      finalRmse: 0,
      finalR2: 0,
      diverged: false,
      error: 'Minimal dibutuhkan 2 baris data numerik (x dan y) untuk menghitung regresi linear.',
    };
  }

  let w = 0;
  let b = 0;
  let diverged = false;
  const steps: TraceStep<LinearRegSnapshot>[] = [];

  const init = computeMetrics(points, w, b);
  steps.push({
    stepIndex: 0,
    title: 'Epoch 0 (Inisialisasi)',
    phase: 'info',
    formulaLatex: `\\hat{y} = 0.00x + 0.00, \\quad \\text{MSE} = ${init.mse.toFixed(3)}`,
    explanation: 'Mulai dengan parameter awal w = 0 dan b = 0 sebelum Gradient Descent berjalan.',
    state: { epoch: 0, w, b, dw: init.dw, db: init.db, mse: init.mse, r2: init.r2 },
  });

  for (let epoch = 1; epoch <= epochs; epoch++) {
    const m = computeMetrics(points, w, b);
    const nextW = w - learningRate * m.dw;
    const nextB = b - learningRate * m.db;

    if (
      !Number.isFinite(nextW) ||
      !Number.isFinite(nextB) ||
      !Number.isFinite(m.mse) ||
      Math.abs(nextW) > 1e6 ||
      Math.abs(nextB) > 1e6 ||
      m.mse > 1e12
    ) {
      diverged = true;
      break;
    }

    w = nextW;
    b = nextB;
    const updated = computeMetrics(points, w, b);

    if (!Number.isFinite(updated.mse) || updated.mse > 1e12) {
      diverged = true;
      break;
    }

    steps.push({
      stepIndex: steps.length,
      title: `Epoch ${epoch}`,
      phase: 'update',
      formulaLatex: `w = ${w.toFixed(3)}, \\; b = ${b.toFixed(3)}, \\; \\text{MSE} = ${updated.mse.toFixed(3)}, \\; R^2 = ${updated.r2.toFixed(3)}`,
      explanation: `Gradien (dw=${m.dw.toFixed(3)}, db=${m.db.toFixed(3)}) menggeser garis mendekati sebaran titik data.`,
      state: {
        epoch,
        w,
        b,
        dw: m.dw,
        db: m.db,
        mse: updated.mse,
        r2: updated.r2,
      },
    });
  }

  const last = steps[steps.length - 1].state;
  return {
    steps,
    finalW: last.w,
    finalB: last.b,
    finalMse: last.mse,
    finalRmse: Math.sqrt(Math.max(0, last.mse)),
    finalR2: last.r2,
    diverged,
    error: diverged
      ? 'Gradient Descent divergen karena learning rate terlalu besar. Coba perkecil learning rate (mis. 0.01 atau 0.005).'
      : undefined,
  };
}
