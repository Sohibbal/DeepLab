export type SurfaceId = 'bowl' | 'elongated' | 'saddle';

export interface LossSurface {
  id: SurfaceId;
  label: string;
  formulaLatex: string;
  description: string;
  fn: (x: number, y: number) => number;
  grad: (x: number, y: number) => [number, number];
  bounds: { min: number; max: number };
}

export const LOSS_SURFACES: Record<SurfaceId, LossSurface> = {
  bowl: {
    id: 'bowl',
    label: 'Bowl Kuadratik (Konveks)',
    formulaLatex: 'L(x, y) = x^2 + y^2',
    description: 'Permukaan ideal simetris dengan minimum global tepat di (0, 0).',
    fn: (x, y) => x * x + y * y,
    grad: (x, y) => [2 * x, 2 * y],
    bounds: { min: -4, max: 4 },
  },
  elongated: {
    id: 'elongated',
    label: 'Lembah Memanjang (Anisotropik)',
    formulaLatex: 'L(x, y) = 0.25x^2 + 3.5y^2',
    description: 'Menunjukkan mengapa SGD mudah zig-zag sementara Momentum dan Adam lebih stabil.',
    fn: (x, y) => 0.25 * x * x + 3.5 * y * y,
    grad: (x, y) => [0.5 * x, 7 * y],
    bounds: { min: -4, max: 4 },
  },
  saddle: {
    id: 'saddle',
    label: 'Saddle / Gelombang Ringan',
    formulaLatex: 'L(x, y) = x^2 - 0.6y^2 + 0.08y^4',
    description: 'Permukaan dengan titik pelana di (0, 0) dan dua lembah minimum.',
    fn: (x, y) => x * x - 0.6 * y * y + 0.08 * y * y * y * y,
    grad: (x, y) => [2 * x, -1.2 * y + 0.32 * y * y * y],
    bounds: { min: -4, max: 4 },
  },
};

export interface TrajectoryPoint {
  step: number;
  x: number;
  y: number;
  loss: number;
  gx: number;
  gy: number;
}

export interface OptimizerPath {
  name: 'SGD' | 'Momentum' | 'Adam';
  points: TrajectoryPoint[];
  diverged: boolean;
}

export interface OptimizerTraceResult {
  surface: LossSurface;
  sgd: OptimizerPath;
  momentum: OptimizerPath;
  adam: OptimizerPath;
}

const MAX_ABS = 1e4;
const MAX_LOSS = 1e6;

function clampSafe(val: number, limit = MAX_ABS): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(-limit, Math.min(limit, val));
}

function makePath(
  name: OptimizerPath['name'],
  surface: LossSurface,
  startX: number,
  startY: number,
  lr: number,
  steps: number,
): OptimizerPath {
  let x = startX;
  let y = startY;
  let vx = 0;
  let vy = 0;
  let mx = 0;
  let my = 0;
  let s2x = 0;
  let s2y = 0;
  let diverged = false;

  const beta1 = 0.9;
  const beta2 = 0.999;
  const eps = 1e-8;
  const gamma = 0.85;

  const initLoss = surface.fn(x, y);
  const [igx, igy] = surface.grad(x, y);
  const points: TrajectoryPoint[] = [
    {
      step: 0,
      x: clampSafe(x),
      y: clampSafe(y),
      loss: Number.isFinite(initLoss) ? Math.min(MAX_LOSS, initLoss) : MAX_LOSS,
      gx: clampSafe(igx),
      gy: clampSafe(igy),
    },
  ];

  for (let t = 1; t <= steps; t++) {
    const [gx, gy] = surface.grad(x, y);
    if (!Number.isFinite(gx) || !Number.isFinite(gy)) {
      diverged = true;
      break;
    }

    if (name === 'SGD') {
      x -= lr * gx;
      y -= lr * gy;
    } else if (name === 'Momentum') {
      vx = gamma * vx + lr * gx;
      vy = gamma * vy + lr * gy;
      x -= vx;
      y -= vy;
    } else {
      mx = beta1 * mx + (1 - beta1) * gx;
      my = beta1 * my + (1 - beta1) * gy;
      s2x = beta2 * s2x + (1 - beta2) * gx * gx;
      s2y = beta2 * s2y + (1 - beta2) * gy * gy;
      const mHatX = mx / (1 - Math.pow(beta1, t));
      const mHatY = my / (1 - Math.pow(beta1, t));
      const vHatX = s2x / (1 - Math.pow(beta2, t));
      const vHatY = s2y / (1 - Math.pow(beta2, t));
      x -= (lr * mHatX) / (Math.sqrt(vHatX) + eps);
      y -= (lr * mHatY) / (Math.sqrt(vHatY) + eps);
    }

    const loss = surface.fn(x, y);
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isFinite(loss) ||
      Math.abs(x) > MAX_ABS ||
      Math.abs(y) > MAX_ABS ||
      Math.abs(loss) > MAX_LOSS
    ) {
      diverged = true;
      points.push({
        step: t,
        x: clampSafe(x, surface.bounds.max),
        y: clampSafe(y, surface.bounds.max),
        loss: MAX_LOSS,
        gx: clampSafe(gx),
        gy: clampSafe(gy),
      });
      break;
    }

    points.push({ step: t, x, y, loss, gx, gy });
  }

  return { name, points, diverged };
}

export function runOptimizerRace(
  surfaceId: SurfaceId,
  startX: number,
  startY: number,
  learningRate: number,
  steps: number,
): OptimizerTraceResult {
  const surface = LOSS_SURFACES[surfaceId];
  return {
    surface,
    sgd: makePath('SGD', surface, startX, startY, learningRate, steps),
    momentum: makePath('Momentum', surface, startX, startY, learningRate, steps),
    adam: makePath('Adam', surface, startX, startY, learningRate, steps),
  };
}
