import type { TraceStep } from '../types';
import {
  activationLatex,
  runActivation,
  runActivationDerivative,
  type ActivationId,
} from './activations';

export interface NeuralNetConfig {
  activation: ActivationId;
  learningRate: number;
  // 2 input -> 2 hidden -> 1 output
  w1: [[number, number], [number, number]]; // w1[h][i]
  b1: [number, number];
  w2: [number, number]; // w2[h]
  b2: number;
}

export const DEFAULT_NN_CONFIG: NeuralNetConfig = {
  activation: 'sigmoid',
  learningRate: 0.5,
  w1: [
    [0.15, 0.25],
    [0.35, -0.2],
  ],
  b1: [0.1, -0.05],
  w2: [0.4, -0.35],
  b2: 0.05,
};

export interface NeuralNetSnapshot {
  input: [number, number];
  target: number;
  zh: [number, number];
  ah: [number, number];
  zo: number;
  ao: number;
  loss: number;
  dL_dao: number;
  deltaO: number;
  dL_dw2: [number, number];
  dL_db2: number;
  deltaH: [number, number];
  dL_dw1: [[number, number], [number, number]];
  dL_db1: [number, number];
  weights: {
    w1: [[number, number], [number, number]];
    b1: [number, number];
    w2: [number, number];
    b2: number;
  };
  highlightNodes: string[];
  highlightEdges: string[];
}

export interface NeuralNetTraceResult {
  steps: TraceStep<NeuralNetSnapshot>[];
  updatedConfig: NeuralNetConfig;
  diverged: boolean;
  error?: string;
}

const fmt = (n: number, d = 4) => (Number.isFinite(n) ? n.toFixed(d) : 'NaN');

function isExploded(values: number[]): boolean {
  return values.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e12);
}

function forwardLoss(config: NeuralNetConfig, input: [number, number], target: number) {
  const zh0 = config.w1[0][0] * input[0] + config.w1[0][1] * input[1] + config.b1[0];
  const zh1 = config.w1[1][0] * input[0] + config.w1[1][1] * input[1] + config.b1[1];
  const ah0 = runActivation(config.activation, zh0);
  const ah1 = runActivation(config.activation, zh1);
  const zo = config.w2[0] * ah0 + config.w2[1] * ah1 + config.b2;
  const ao = runActivation(config.activation, zo);
  const loss = 0.5 * (ao - target) * (ao - target);
  return { zh0, zh1, ah0, ah1, zo, ao, loss };
}

export function runNeuralNetStepTrace(
  config: NeuralNetConfig,
  input: [number, number],
  target: number,
): NeuralNetTraceResult {
  const { zh0, zh1, ah0, ah1, zo, ao, loss } = forwardLoss(config, input, target);

  const dL_dao = ao - target;
  const dao_dzo = runActivationDerivative(config.activation, zo);
  const deltaO = dL_dao * dao_dzo;

  const dL_dw2_0 = deltaO * ah0;
  const dL_dw2_1 = deltaO * ah1;
  const dL_db2 = deltaO;

  const dah0_dzh0 = runActivationDerivative(config.activation, zh0);
  const dah1_dzh1 = runActivationDerivative(config.activation, zh1);
  const deltaH0 = deltaO * config.w2[0] * dah0_dzh0;
  const deltaH1 = deltaO * config.w2[1] * dah1_dzh1;

  const dL_dw1: [[number, number], [number, number]] = [
    [deltaH0 * input[0], deltaH0 * input[1]],
    [deltaH1 * input[0], deltaH1 * input[1]],
  ];
  const dL_db1: [number, number] = [deltaH0, deltaH1];

  const lr = config.learningRate;
  const nextW2: [number, number] = [
    config.w2[0] - lr * dL_dw2_0,
    config.w2[1] - lr * dL_dw2_1,
  ];
  const nextB2 = config.b2 - lr * dL_db2;
  const nextW1: [[number, number], [number, number]] = [
    [config.w1[0][0] - lr * dL_dw1[0][0], config.w1[0][1] - lr * dL_dw1[0][1]],
    [config.w1[1][0] - lr * dL_dw1[1][0], config.w1[1][1] - lr * dL_dw1[1][1]],
  ];
  const nextB1: [number, number] = [config.b1[0] - lr * dL_db1[0], config.b1[1] - lr * dL_db1[1]];

  const diverged = isExploded([
    zh0, zh1, ah0, ah1, zo, ao, loss,
    dL_dao, deltaO, dL_dw2_0, dL_dw2_1, deltaH0, deltaH1,
    nextW2[0], nextW2[1], nextB2,
    nextW1[0][0], nextW1[0][1], nextW1[1][0], nextW1[1][1],
    nextB1[0], nextB1[1],
  ]);

  const baseWeights = {
    w1: config.w1,
    b1: config.b1,
    w2: config.w2,
    b2: config.b2,
  };

  const baseSnap: NeuralNetSnapshot = {
    input,
    target,
    zh: [zh0, zh1],
    ah: [ah0, ah1],
    zo,
    ao,
    loss,
    dL_dao,
    deltaO,
    dL_dw2: [dL_dw2_0, dL_dw2_1],
    dL_db2,
    deltaH: [deltaH0, deltaH1],
    dL_dw1,
    dL_db1,
    weights: baseWeights,
    highlightNodes: [],
    highlightEdges: [],
  };

  const fnLatex = activationLatex(config.activation);

  const steps: TraceStep<NeuralNetSnapshot>[] = [
    {
      stepIndex: 0,
      title: '1. Forward Hidden Layer: Neuron h1',
      phase: 'forward',
      formulaLatex: `z_{h1} = (${fmt(config.w1[0][0], 2)})(${fmt(input[0], 2)}) + (${fmt(config.w1[0][1], 2)})(${fmt(input[1], 2)}) + (${fmt(config.b1[0], 2)}) = ${fmt(zh0)} \\quad\\Rightarrow\\quad a_{h1} = ${fmt(ah0)}`,
      explanation: `Hitung penjumlahan berbobot untuk h1 lalu terapkan fungsi aktivasi (${fnLatex}).`,
      state: {
        ...baseSnap,
        highlightNodes: ['x1', 'x2', 'h1'],
        highlightEdges: ['x1-h1', 'x2-h1'],
      },
    },
    {
      stepIndex: 1,
      title: '2. Forward Hidden Layer: Neuron h2',
      phase: 'forward',
      formulaLatex: `z_{h2} = (${fmt(config.w1[1][0], 2)})(${fmt(input[0], 2)}) + (${fmt(config.w1[1][1], 2)})(${fmt(input[1], 2)}) + (${fmt(config.b1[1], 2)}) = ${fmt(zh1)} \\quad\\Rightarrow\\quad a_{h2} = ${fmt(ah1)}`,
      explanation: `Proses sama untuk h2 menggunakan bobot dan bias jalur kedua.`,
      state: {
        ...baseSnap,
        highlightNodes: ['x1', 'x2', 'h2'],
        highlightEdges: ['x1-h2', 'x2-h2'],
      },
    },
    {
      stepIndex: 2,
      title: '3. Forward Output Layer: Neuron y',
      phase: 'forward',
      formulaLatex: `z_{o} = (${fmt(config.w2[0], 2)})(${fmt(ah0)}) + (${fmt(config.w2[1], 2)})(${fmt(ah1)}) + (${fmt(config.b2, 2)}) = ${fmt(zo)} \\quad\\Rightarrow\\quad \\hat{y} = a_o = ${fmt(ao)}`,
      explanation: 'Nilai keluaran hidden layer digabungkan untuk menghasilkan prediksi akhir jaringan.',
      state: {
        ...baseSnap,
        highlightNodes: ['h1', 'h2', 'o'],
        highlightEdges: ['h1-o', 'h2-o'],
      },
    },
    {
      stepIndex: 3,
      title: '4. Hitung Loss (Half MSE)',
      phase: 'loss',
      formulaLatex: `L = \\tfrac{1}{2}(a_o - y)^2 = \\tfrac{1}{2}(${fmt(ao)} - ${fmt(target, 2)})^2 = ${fmt(loss, 5)}`,
      explanation: 'Loss mengukur seberapa jauh prediksi terhadap target. Makin dekat ke 0 berarti makin akurat.',
      state: {
        ...baseSnap,
        highlightNodes: ['o'],
        highlightEdges: [],
      },
    },
    {
      stepIndex: 4,
      title: '5. Backward Output: Gradien δ_o dan Bobot w2',
      phase: 'backward',
      formulaLatex: `\\delta_o = (a_o - y) \\cdot f'(z_o) = (${fmt(dL_dao)})(${fmt(dao_dzo)}) = ${fmt(deltaO)}, \\quad \\frac{\\partial L}{\\partial w_{h1,o}} = ${fmt(dL_dw2_0)}, \\; \\frac{\\partial L}{\\partial w_{h2,o}} = ${fmt(dL_dw2_1)}`,
      explanation: 'Aturan rantai mengalikan turunan loss dengan turunan aktivasi output untuk mengetahui arah koreksi bobot layer akhir.',
      state: {
        ...baseSnap,
        highlightNodes: ['h1', 'h2', 'o'],
        highlightEdges: ['h1-o', 'h2-o'],
      },
    },
    {
      stepIndex: 5,
      title: '6. Backward Hidden: Propagasi δ_h1 & δ_h2 (Chain Rule)',
      phase: 'backward',
      formulaLatex: `\\delta_{h1} = \\delta_o \\cdot w_{h1,o} \\cdot f'(z_{h1}) = ${fmt(deltaH0)}, \\quad \\delta_{h2} = \\delta_o \\cdot w_{h2,o} \\cdot f'(z_{h2}) = ${fmt(deltaH1)}`,
      explanation: 'Sinyal error dari output disalurkan mundur melewati bobot menuju masing-masing neuron hidden.',
      state: {
        ...baseSnap,
        highlightNodes: ['x1', 'x2', 'h1', 'h2'],
        highlightEdges: ['x1-h1', 'x2-h1', 'x1-h2', 'x2-h2'],
      },
    },
    {
      stepIndex: 6,
      title: '7. Update Bobot dan Bias (Gradient Descent)',
      phase: 'update',
      formulaLatex: `w_{\\text{baru}} = w_{\\text{lama}} - \\eta \\frac{\\partial L}{\\partial w}, \\quad \\eta = ${fmt(lr, 3)}`,
      explanation: diverged
        ? 'Perhitungan divergen (angka terlalu besar / NaN). Kecilkan learning rate atau nilai input.'
        : `Seluruh bobot dan bias diperbarui ke arah penurunan loss. Loss setelah langkah ini siap diuji pada epoch berikutnya.`,
      state: {
        ...baseSnap,
        weights: diverged
          ? baseWeights
          : { w1: nextW1, b1: nextB1, w2: nextW2, b2: nextB2 },
        highlightNodes: ['h1', 'h2', 'o'],
        highlightEdges: ['x1-h1', 'x2-h1', 'x1-h2', 'x2-h2', 'h1-o', 'h2-o'],
      },
    },
  ];

  const updatedConfig: NeuralNetConfig = diverged
    ? config
    : {
        ...config,
        w1: nextW1,
        b1: nextB1,
        w2: nextW2,
        b2: nextB2,
      };

  return {
    steps,
    updatedConfig,
    diverged,
    error: diverged
      ? 'Terjadi divergensi numerik (NaN / nilai melebihi batas). Turunkan learning rate atau input lalu coba kembali.'
      : undefined,
  };
}

export function checkNumericalGradient(
  config: NeuralNetConfig,
  input: [number, number],
  target: number,
  eps = 1e-5,
): { maxRelativeError: number } {
  const trace = runNeuralNetStepTrace(config, input, target);
  const last = trace.steps[trace.steps.length - 1].state;

  const relErr = (analytic: number, numeric: number) => {
    const denom = Math.max(1e-7, Math.abs(analytic) + Math.abs(numeric));
    return Math.abs(analytic - numeric) / denom;
  };

  let maxErr = 0;

  for (let h = 0; h < 2; h++) {
    const plus = { ...config, w2: [...config.w2] as [number, number] };
    const minus = { ...config, w2: [...config.w2] as [number, number] };
    plus.w2[h] += eps;
    minus.w2[h] -= eps;
    const num = (forwardLoss(plus, input, target).loss - forwardLoss(minus, input, target).loss) / (2 * eps);
    maxErr = Math.max(maxErr, relErr(last.dL_dw2[h], num));
  }

  for (let h = 0; h < 2; h++) {
    for (let i = 0; i < 2; i++) {
      const plusW1: [[number, number], [number, number]] = [
        [...config.w1[0]] as [number, number],
        [...config.w1[1]] as [number, number],
      ];
      const minusW1: [[number, number], [number, number]] = [
        [...config.w1[0]] as [number, number],
        [...config.w1[1]] as [number, number],
      ];
      plusW1[h][i] += eps;
      minusW1[h][i] -= eps;
      const num =
        (forwardLoss({ ...config, w1: plusW1 }, input, target).loss -
          forwardLoss({ ...config, w1: minusW1 }, input, target).loss) /
        (2 * eps);
      maxErr = Math.max(maxErr, relErr(last.dL_dw1[h][i], num));
    }
  }

  return { maxRelativeError: maxErr };
}
