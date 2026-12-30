import { describe, expect, it } from 'vitest';
import {
  DEFAULT_NN_CONFIG,
  checkNumericalGradient,
  runNeuralNetStepTrace,
} from '../../core/algorithms/dl/neuralNet';
import { runOptimizerRace } from '../../core/algorithms/dl/optimizers';
import {
  CAMPUS_GRAPH,
  runSearchAlgorithm,
} from '../../core/algorithms/classic/search';
import { runFuzzyMamdani } from '../../core/algorithms/classic/fuzzy';
import {
  GATE_DATASETS,
  runPerceptronTraining,
} from '../../core/algorithms/classic/perceptron';
import { runLinearRegressionTrace } from '../../core/algorithms/ml/linearReg';

describe('core algorithms math correctness', () => {
  it('matches analytical backpropagation gradients with numerical finite difference', () => {
    for (const activation of ['sigmoid', 'tanh'] as const) {
      const config = { ...DEFAULT_NN_CONFIG, activation, learningRate: 0.25 };
      const check = checkNumericalGradient(config, [0.4, 0.8], 0.9);
      expect(check.maxRelativeError).toBeLessThan(1e-4);
    }
  });

  it('flags divergence safely when learning rate is absurdly high in neural net and optimizer', () => {
    const nn = runNeuralNetStepTrace(
      { ...DEFAULT_NN_CONFIG, activation: 'relu', learningRate: 1e100 },
      [1e100, 1e100],
      1,
    );
    expect(nn.diverged).toBe(true);

    const opt = runOptimizerRace('elongated', 2.5, 2.5, 50, 25);
    expect(opt.sgd.diverged).toBe(true);
    expect(Number.isFinite(opt.sgd.points[opt.sgd.points.length - 1].loss)).toBe(true);
  });

  it('finds optimal cost paths with UCS and A* and shortest edge path with BFS', () => {
    const astar = runSearchAlgorithm(CAMPUS_GRAPH, 'Gerbang', 'LabAI', 'astar');
    const ucs = runSearchAlgorithm(CAMPUS_GRAPH, 'Gerbang', 'LabAI', 'ucs');
    const bfs = runSearchAlgorithm(CAMPUS_GRAPH, 'Gerbang', 'LabAI', 'bfs');

    expect(astar.found).toBe(true);
    expect(ucs.found).toBe(true);
    expect(bfs.found).toBe(true);
    expect(astar.totalCost).toBe(ucs.totalCost);
  });

  it('handles unreachable goals and rejects negative edge weights', () => {
    const disconnected = {
      nodes: [
        { id: 'A', label: 'A', x: 10, y: 10, h: 5 },
        { id: 'B', label: 'B', x: 80, y: 80, h: 0 },
      ],
      edges: [],
    };
    const res = runSearchAlgorithm(disconnected, 'A', 'B', 'astar');
    expect(res.found).toBe(false);
    expect(res.error).toBeUndefined();

    const negGraph = {
      nodes: [
        { id: 'A', label: 'A', x: 10, y: 10, h: 0 },
        { id: 'B', label: 'B', x: 80, y: 80, h: 0 },
      ],
      edges: [{ from: 'A', to: 'B', cost: -3 }],
    };
    const negRes = runSearchAlgorithm(negGraph, 'A', 'B', 'ucs');
    expect(negRes.found).toBe(false);
    expect(negRes.error).toMatch(/negatif/i);
  });

  it('computes bounded Fuzzy Mamdani membership degrees and centroid output', () => {
    const cool = runFuzzyMamdani(18, 30);
    const hot = runFuzzyMamdani(37, 85);

    expect(cool.outputSpeed).toBeGreaterThanOrEqual(0);
    expect(cool.outputSpeed).toBeLessThanOrEqual(100);
    expect(hot.outputSpeed).toBeGreaterThan(cool.outputSpeed);
    expect(cool.tempMemberships.every((m) => m.degree >= 0 && m.degree <= 1)).toBe(true);
  });

  it('converges Perceptron on AND/OR gates and fails to converge on XOR', () => {
    const andRes = runPerceptronTraining(GATE_DATASETS.AND, 0.2, 20);
    const orRes = runPerceptronTraining(GATE_DATASETS.OR, 0.2, 20);
    const xorRes = runPerceptronTraining(GATE_DATASETS.XOR, 0.2, 20);

    expect(andRes.converged).toBe(true);
    expect(orRes.converged).toBe(true);
    expect(xorRes.converged).toBe(false);
  });

  it('fits linear regression on y = 2x + 1 with high R2 and guards divergence', () => {
    const pts = [
      { x: 1, y: 3 },
      { x: 2, y: 5 },
      { x: 3, y: 7 },
      { x: 4, y: 9 },
    ];
    const ok = runLinearRegressionTrace(pts, 0.1, 200);
    expect(ok.diverged).toBe(false);
    expect(ok.finalR2).toBeGreaterThan(0.99);
    expect(ok.finalW).toBeCloseTo(2, 1);
    expect(ok.finalB).toBeCloseTo(1, 1);

    const bad = runLinearRegressionTrace(pts, 10, 50);
    expect(bad.diverged).toBe(true);
  });
});
