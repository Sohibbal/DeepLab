import { describe, expect, it } from 'vitest';
import { runKnnClassify } from '../../core/algorithms/ml/knn';
import {
  runDbscan,
  runKMeansTrace,
} from '../../core/algorithms/ml/clustering';
import { computeClassificationMetrics } from '../../core/algorithms/ml/metrics';

describe('Machine Learning core engines (KNN, K-Means, DBSCAN, Confusion Matrix)', () => {
  it('classifies query points accurately with KNN using Euclidean and Manhattan distance', () => {
    const data = [
      { x: 1, y: 1, label: 'A' },
      { x: 1.5, y: 1.2, label: 'A' },
      { x: 2, y: 1.4, label: 'A' },
      { x: 6, y: 6, label: 'B' },
      { x: 6.5, y: 5.8, label: 'B' },
      { x: 7, y: 6.2, label: 'B' },
    ];

    const resA = runKnnClassify(data, 1.4, 1.3, 3, 'euclidean');
    expect(resA.predictedLabel).toBe('A');
    expect(resA.neighbors).toHaveLength(3);

    const resB = runKnnClassify(data, 6.4, 6.1, 3, 'manhattan');
    expect(resB.predictedLabel).toBe('B');
    expect(resB.neighbors[0].distance).toBeLessThanOrEqual(resB.neighbors[1].distance);
  });

  it('guards invalid k in KNN', () => {
    const res = runKnnClassify([{ x: 0, y: 0, label: 'A' }], 1, 1, 5, 'euclidean');
    expect(res.error).toMatch(/melebihi/i);
  });

  it('clusters well-separated blobs cleanly with K-Means and decreases inertia', () => {
    const pts = [
      { x: 1, y: 1 },
      { x: 1.2, y: 0.9 },
      { x: 0.8, y: 1.1 },
      { x: 8, y: 8 },
      { x: 8.2, y: 7.9 },
      { x: 7.9, y: 8.1 },
    ];

    const res = runKMeansTrace(pts, 2, 10);
    expect(res.error).toBeUndefined();
    const last = res.steps[res.steps.length - 1].state;
    expect(last.assignments[0]).toBe(last.assignments[1]);
    expect(last.assignments[0]).not.toBe(last.assignments[3]);
    expect(last.inertia).toBeLessThan(1);
  });

  it('detects core clusters and isolates noise outliers with DBSCAN', () => {
    const pts = [
      { x: 1, y: 1 },
      { x: 1.2, y: 1.1 },
      { x: 1.1, y: 1.3 },
      { x: 1.3, y: 1.0 },
      { x: 6, y: 6 },
      { x: 6.2, y: 6.1 },
      { x: 6.1, y: 6.3 },
      { x: 6.3, y: 6.0 },
      { x: 15, y: 15 }, // outlier
    ];

    const res = runDbscan(pts, 0.8, 3);
    expect(res.clusterCount).toBe(2);
    expect(res.noiseCount).toBe(1);
    expect(res.labels[8]).toBe(-1);
    expect(res.pointTypes[8]).toBe('noise');
  });

  it('computes Accuracy, Precision, Recall, Specificity, and F1 safely (including zero division)', () => {
    const m = computeClassificationMetrics(80, 20, 10, 90);
    expect(m.accuracy).toBeCloseTo(0.85, 4);
    expect(m.precision).toBeCloseTo(0.8, 4);
    expect(m.recall).toBeCloseTo(80 / 90, 4);
    expect(m.specificity).toBeCloseTo(90 / 110, 4);
    expect(m.f1).toBeCloseTo((2 * 0.8 * (80 / 90)) / (0.8 + 80 / 90), 4);

    const zero = computeClassificationMetrics(0, 0, 0, 0);
    expect(zero.accuracy).toBe(0);
    expect(zero.precision).toBe(0);
    expect(zero.recall).toBe(0);
    expect(zero.f1).toBe(0);
  });
});
