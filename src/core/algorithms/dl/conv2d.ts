import type { TraceStep } from '../types';

export type PoolingMode = 'max' | 'avg';

export interface CnnPreset {
  id: 'verticalEdge' | 'horizontalEdge' | 'letterT';
  label: string;
  grid: number[][];
}

export interface CnnKernel {
  id: 'verticalEdge' | 'horizontalEdge' | 'sharpen' | 'blur';
  label: string;
  matrix: number[][];
}

export const CNN_PRESETS: Record<CnnPreset['id'], CnnPreset> = {
  verticalEdge: {
    id: 'verticalEdge',
    label: 'Garis Vertikal',
    grid: [
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
    ],
  },
  horizontalEdge: {
    id: 'horizontalEdge',
    label: 'Garis Horizontal',
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
  letterT: {
    id: 'letterT',
    label: 'Pola Huruf T',
    grid: [
      [1, 1, 1, 1, 1, 1],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
};

export const CNN_KERNELS: Record<CnnKernel['id'], CnnKernel> = {
  verticalEdge: {
    id: 'verticalEdge',
    label: 'Deteksi Tepi Vertikal',
    matrix: [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1],
    ],
  },
  horizontalEdge: {
    id: 'horizontalEdge',
    label: 'Deteksi Tepi Horizontal',
    matrix: [
      [-1, -1, -1],
      [0, 0, 0],
      [1, 1, 1],
    ],
  },
  sharpen: {
    id: 'sharpen',
    label: 'Sharpen (Pertajam)',
    matrix: [
      [0, -1, 0],
      [-1, 5, -1],
      [0, -1, 0],
    ],
  },
  blur: {
    id: 'blur',
    label: 'Box Blur (Rata-rata)',
    matrix: [
      [0.11, 0.11, 0.11],
      [0.11, 0.11, 0.11],
      [0.11, 0.11, 0.11],
    ],
  },
};

export interface ConvStepState {
  row: number;
  col: number;
  patch: number[][];
  products: number[][];
  value: number;
}

export interface ConvPoolResult {
  featureMap: number[][];
  pooledMap: number[][];
  steps: TraceStep<ConvStepState>[];
  poolingMode: PoolingMode;
}

export function computeConvOutputSize(
  inputSize: number,
  kernelSize: number,
  stride = 1,
  padding = 0,
): number {
  return Math.floor((inputSize - kernelSize + 2 * padding) / stride) + 1;
}

export function runConvAndPool(
  input: number[][],
  kernel: number[][],
  poolingMode: PoolingMode = 'max',
): ConvPoolResult {
  const inH = input.length;
  const inW = input[0]?.length ?? 0;
  const kSize = kernel.length;
  const outH = computeConvOutputSize(inH, kSize, 1, 0);
  const outW = computeConvOutputSize(inW, kSize, 1, 0);

  const featureMap: number[][] = [];
  const steps: TraceStep<ConvStepState>[] = [];

  for (let r = 0; r < outH; r++) {
    const outRow: number[] = [];
    for (let c = 0; c < outW; c++) {
      const patch: number[][] = [];
      const products: number[][] = [];
      let sum = 0;
      const terms: string[] = [];

      for (let kr = 0; kr < kSize; kr++) {
        const pRow: number[] = [];
        const prodRow: number[] = [];
        for (let kc = 0; kc < kSize; kc++) {
          const iv = input[r + kr][c + kc];
          const kv = kernel[kr][kc];
          const prod = iv * kv;
          pRow.push(iv);
          prodRow.push(Number(prod.toFixed(2)));
          sum += prod;
          if (iv !== 0 && kv !== 0) {
            terms.push(`(${iv}\\cdot${kv})`);
          }
        }
        patch.push(pRow);
        products.push(prodRow);
      }

      const rounded = Number(sum.toFixed(2));
      outRow.push(rounded);
      steps.push({
        stepIndex: steps.length,
        title: `Konvolusi Posisi (${r}, ${c})`,
        phase: 'forward',
        formulaLatex:
          terms.length > 0
            ? `F(${r},${c}) = ${terms.join(' + ')} = ${rounded}`
            : `F(${r},${c}) = 0`,
        explanation: `Perkalian elemen per elemen antara patch 3x3 di (${r}..${r + 2}, ${c}..${c + 2}) dengan kernel lalu dijumlahkan.`,
        state: {
          row: r,
          col: c,
          patch,
          products,
          value: rounded,
        },
      });
    }
    featureMap.push(outRow);
  }

  const poolH = Math.floor(outH / 2);
  const poolW = Math.floor(outW / 2);
  const pooledMap: number[][] = [];

  for (let pr = 0; pr < poolH; pr++) {
    const pRow: number[] = [];
    for (let pc = 0; pc < poolW; pc++) {
      const block = [
        featureMap[pr * 2][pc * 2],
        featureMap[pr * 2][pc * 2 + 1],
        featureMap[pr * 2 + 1][pc * 2],
        featureMap[pr * 2 + 1][pc * 2 + 1],
      ];
      const val =
        poolingMode === 'max'
          ? Math.max(...block)
          : Number((block.reduce((s, x) => s + x, 0) / 4).toFixed(2));
      pRow.push(val);
    }
    pooledMap.push(pRow);
  }

  return { featureMap, pooledMap, steps, poolingMode };
}
