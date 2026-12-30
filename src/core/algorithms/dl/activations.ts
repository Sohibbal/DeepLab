export type ActivationId = 'sigmoid' | 'tanh' | 'relu' | 'leaky_relu';

export const ACTIVATION_LABELS: Record<ActivationId, string> = {
  sigmoid: 'Sigmoid',
  tanh: 'Tanh',
  relu: 'ReLU',
  leaky_relu: 'Leaky ReLU (0.01)',
};

export function runActivation(fn: ActivationId, z: number): number {
  switch (fn) {
    case 'sigmoid': {
      const clamped = Math.max(-60, Math.min(60, z));
      return 1 / (1 + Math.exp(-clamped));
    }
    case 'tanh':
      return Math.tanh(z);
    case 'relu':
      return Math.max(0, z);
    case 'leaky_relu':
      return z >= 0 ? z : 0.01 * z;
  }
}

export function runActivationDerivative(fn: ActivationId, z: number): number {
  switch (fn) {
    case 'sigmoid': {
      const s = runActivation('sigmoid', z);
      return s * (1 - s);
    }
    case 'tanh': {
      const t = Math.tanh(z);
      return 1 - t * t;
    }
    case 'relu':
      return z > 0 ? 1 : 0;
    case 'leaky_relu':
      return z >= 0 ? 1 : 0.01;
  }
}

export function activationLatex(fn: ActivationId): string {
  switch (fn) {
    case 'sigmoid':
      return '\\sigma(z) = \\frac{1}{1+e^{-z}}';
    case 'tanh':
      return '\\tanh(z)';
    case 'relu':
      return '\\max(0, z)';
    case 'leaky_relu':
      return 'z \\ge 0 ? z : 0.01z';
  }
}

export interface ActivationCurvePoint {
  z: number;
  fx: number;
  dfx: number;
}

export function sampleActivationCurve(
  fn: ActivationId,
  minZ = -6,
  maxZ = 6,
  step = 0.25,
): ActivationCurvePoint[] {
  const pts: ActivationCurvePoint[] = [];
  for (let z = minZ; z <= maxZ + 1e-9; z += step) {
    const rz = Number(z.toFixed(2));
    pts.push({
      z: rz,
      fx: Number(runActivation(fn, rz).toFixed(4)),
      dfx: Number(runActivationDerivative(fn, rz).toFixed(4)),
    });
  }
  return pts;
}
