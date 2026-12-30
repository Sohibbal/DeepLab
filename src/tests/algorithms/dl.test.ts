import { describe, expect, it } from 'vitest';
import {
  CNN_KERNELS,
  CNN_PRESETS,
  computeConvOutputSize,
  runConvAndPool,
} from '../../core/algorithms/dl/conv2d';
import { sampleActivationCurve } from '../../core/algorithms/dl/activations';

describe('Deep Learning additional core engines (CNN Conv2D & Activation Curve)', () => {
  it('computes convolution output dimensions accurately', () => {
    expect(computeConvOutputSize(6, 3, 1, 0)).toBe(4);
    expect(computeConvOutputSize(6, 3, 1, 1)).toBe(6);
    expect(computeConvOutputSize(28, 5, 1, 0)).toBe(24);
    expect(computeConvOutputSize(32, 3, 2, 1)).toBe(16);
  });

  it('runs 3x3 vertical edge kernel convolution and 2x2 max/avg pooling cleanly', () => {
    const res = runConvAndPool(CNN_PRESETS.verticalEdge.grid, CNN_KERNELS.verticalEdge.matrix, 'max');
    expect(res.featureMap).toHaveLength(4);
    expect(res.featureMap[0]).toHaveLength(4);
    expect(res.pooledMap).toHaveLength(2);
    expect(res.pooledMap[0]).toHaveLength(2);
    expect(res.steps).toHaveLength(16);

    // Every step patch is 3x3 and matches dot product result
    const first = res.steps[0].state;
    expect(first.patch).toHaveLength(3);
    expect(res.featureMap[first.row][first.col]).toBeCloseTo(first.value, 6);

    // Pooled max is >= corresponding 2x2 feature map elements
    expect(res.pooledMap[0][0]).toBeGreaterThanOrEqual(res.featureMap[0][0]);
    expect(res.pooledMap[0][0]).toBeGreaterThanOrEqual(res.featureMap[1][1]);
  });

  it('samples activation curve and derivative accurately', () => {
    const pts = sampleActivationCurve('sigmoid', -4, 4, 1);
    expect(pts).toHaveLength(9);
    const mid = pts.find((p) => p.z === 0)!;
    expect(mid.fx).toBeCloseTo(0.5, 4);
    expect(mid.dfx).toBeCloseTo(0.25, 4);
  });
});
