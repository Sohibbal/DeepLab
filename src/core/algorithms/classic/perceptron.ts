import type { TraceStep } from '../types';

export interface PerceptronPoint {
  x1: number;
  x2: number;
  target: 0 | 1;
}

export interface PerceptronSnapshot {
  epoch: number;
  sampleIndex: number;
  w1: number;
  w2: number;
  b: number;
  prediction: 0 | 1;
  error: number;
  errorsInEpoch: number;
}

export interface PerceptronResult {
  steps: TraceStep<PerceptronSnapshot>[];
  converged: boolean;
  finalW1: number;
  finalW2: number;
  finalB: number;
  epochsRun: number;
}

export const GATE_DATASETS: Record<'AND' | 'OR' | 'XOR', PerceptronPoint[]> = {
  AND: [
    { x1: 0, x2: 0, target: 0 },
    { x1: 0, x2: 1, target: 0 },
    { x1: 1, x2: 0, target: 0 },
    { x1: 1, x2: 1, target: 1 },
  ],
  OR: [
    { x1: 0, x2: 0, target: 0 },
    { x1: 0, x2: 1, target: 1 },
    { x1: 1, x2: 0, target: 1 },
    { x1: 1, x2: 1, target: 1 },
  ],
  XOR: [
    { x1: 0, x2: 0, target: 0 },
    { x1: 0, x2: 1, target: 1 },
    { x1: 1, x2: 0, target: 1 },
    { x1: 1, x2: 1, target: 0 },
  ],
};

export function runPerceptronTraining(
  points: PerceptronPoint[],
  learningRate = 0.2,
  maxEpochs = 20,
): PerceptronResult {
  let w1 = 0.1;
  let w2 = -0.1;
  let b = 0;
  let converged = false;
  let epochsRun = 0;

  const steps: TraceStep<PerceptronSnapshot>[] = [];

  for (let epoch = 1; epoch <= maxEpochs; epoch++) {
    epochsRun = epoch;
    let errorsInEpoch = 0;

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const z = w1 * p.x1 + w2 * p.x2 + b;
      const prediction: 0 | 1 = z >= 0 ? 1 : 0;
      const error = p.target - prediction;

      if (error !== 0) {
        errorsInEpoch++;
        w1 = w1 + learningRate * error * p.x1;
        w2 = w2 + learningRate * error * p.x2;
        b = b + learningRate * error;
      }

      steps.push({
        stepIndex: steps.length,
        title: `Epoch ${epoch}, Sampel #${i + 1}`,
        phase: error === 0 ? 'forward' : 'update',
        formulaLatex: `z = (${w1.toFixed(2)})(${p.x1}) + (${w2.toFixed(2)})(${p.x2}) + (${b.toFixed(2)}), \\; e = ${p.target} - ${prediction} = ${error}`,
        explanation:
          error === 0
            ? `Prediksi tepat (${prediction}). Bobot tidak berubah.`
            : `Prediksi salah (target ${p.target}, keluar ${prediction}). Bobot diperbarui dengan η=${learningRate}.`,
        state: {
          epoch,
          sampleIndex: i,
          w1,
          w2,
          b,
          prediction,
          error,
          errorsInEpoch,
        },
      });
    }

    if (errorsInEpoch === 0) {
      converged = true;
      break;
    }
  }

  return {
    steps,
    converged,
    finalW1: w1,
    finalW2: w2,
    finalB: b,
    epochsRun,
  };
}
