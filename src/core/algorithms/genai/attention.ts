export interface AttentionPreset {
  id: string;
  label: string;
  sentence: string;
  focusIndex: number;
  note: string;
}

export const ATTENTION_PRESETS: AttentionPreset[] = [
  {
    id: 'coref',
    label: 'Rujukan Kata ("nya" -> "laporan")',
    sentence: 'Mahasiswa menyimpan laporan karena lupa mengirimnya',
    focusIndex: 5,
    note: 'Perhatikan bagaimana kata "mengirimnya" memberi bobot perhatian kuat ke "laporan".',
  },
  {
    id: 'modifier',
    label: 'Hubungan Model & Data',
    sentence: 'Model besar belajar cepat dari data bersih',
    focusIndex: 1,
    note: 'Amati bagaimana setiap token membagi bobot ke seluruh kata konteks (atau ke kiri saat Causal Mask aktif).',
  },
  {
    id: 'attention-def',
    label: 'Definisi Self-Attention',
    sentence: 'Query mencari Key yang cocok mengambil Value',
    focusIndex: 0,
    note: 'Token Query menilai kesesuaian terhadap seluruh token Key untuk menimbang isi Value.',
  },
];

export interface AttentionResult {
  tokens: string[];
  dk: number;
  causalMask: boolean;
  queries: number[][];
  keys: number[][];
  values: number[][];
  rawScores: number[][];
  scaledScores: (number | null)[][];
  weights: number[][];
  contextVectors: number[][];
}

function hashWord(word: string): number {
  let h = 5381;
  const lower = word.toLowerCase();
  for (let i = 0; i < lower.length; i += 1) {
    h = (h * 33) ^ lower.charCodeAt(i);
  }
  return Math.abs(h);
}

// Vektor Q, K, V 4D agar pola semantik pada preset terlihat nyata secara matematis
const SEMANTIC_QKV: Record<string, { q: number[]; k: number[]; v: number[] }> = {
  mahasiswa: { q: [0.8, 0.2, 0.1, 0.6], k: [0.9, 0.1, 0.2, 0.7], v: [0.9, 0.1, 0.1, 0.5] },
  menyimpan: { q: [0.3, 0.8, 0.2, 0.5], k: [0.4, 0.7, 0.2, 0.4], v: [0.3, 0.8, 0.2, 0.4] },
  laporan: { q: [0.2, 0.9, 0.3, 0.4], k: [0.2, 1.0, 0.9, 0.9], v: [0.2, 1.0, 0.8, 0.7] },
  karena: { q: [0.5, 0.4, 0.1, 0.2], k: [0.3, 0.2, 0.1, 0.2], v: [0.2, 0.3, 0.1, 0.1] },
  lupa: { q: [0.7, 0.3, 0.2, 0.6], k: [0.4, 0.2, 0.2, 0.3], v: [0.5, 0.3, 0.2, 0.4] },
  mengirimnya: { q: [0.2, 1.1, 1.0, 1.0], k: [0.1, 0.4, 0.3, 0.2], v: [0.2, 0.9, 0.8, 0.6] },
  query: { q: [1.0, 0.9, 0.2, 0.3], k: [0.2, 0.4, 0.1, 0.3], v: [0.8, 0.6, 0.2, 0.2] },
  mencari: { q: [0.8, 0.7, 0.4, 0.4], k: [0.4, 0.5, 0.3, 0.3], v: [0.5, 0.5, 0.3, 0.3] },
  key: { q: [0.3, 0.4, 0.8, 0.5], k: [1.1, 0.9, 0.3, 0.2], v: [0.4, 0.6, 0.8, 0.4] },
  value: { q: [0.2, 0.5, 0.9, 0.8], k: [0.4, 0.6, 0.9, 0.7], v: [0.3, 0.7, 1.0, 0.9] },
  model: { q: [0.9, 0.7, 0.2, 0.3], k: [0.9, 0.8, 0.3, 0.3], v: [0.8, 0.8, 0.2, 0.3] },
  besar: { q: [0.8, 0.6, 0.1, 0.2], k: [0.7, 0.5, 0.2, 0.2], v: [0.6, 0.5, 0.2, 0.2] },
  belajar: { q: [0.7, 0.8, 0.7, 0.5], k: [0.5, 0.7, 0.5, 0.4], v: [0.6, 0.8, 0.6, 0.4] },
  data: { q: [0.4, 0.7, 0.9, 0.7], k: [0.5, 0.8, 1.0, 0.8], v: [0.4, 0.8, 0.9, 0.8] },
  bersih: { q: [0.3, 0.6, 0.8, 0.9], k: [0.4, 0.5, 0.8, 0.9], v: [0.3, 0.6, 0.8, 0.8] },
};

function makeFallbackVec(word: string, seedOffset: number): number[] {
  const h = hashWord(word) + seedOffset * 97;
  return [0, 1, 2, 3].map((idx) => {
    const val = (((h >> (idx * 3)) % 100) / 100) * 1.1 + 0.1;
    return Number(val.toFixed(2));
  });
}

function dot(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) {
    sum += a[i] * b[i];
  }
  return sum;
}

function softmaxMasked(scores: (number | null)[]): number[] {
  const valid = scores.filter((v): v is number => v !== null);
  if (valid.length === 0) return scores.map(() => 0);
  const maxVal = Math.max(...valid);
  const exps = scores.map((v) => (v === null ? 0 : Math.exp(v - maxVal)));
  const sum = exps.reduce((acc, v) => acc + v, 0);
  if (sum === 0) return scores.map(() => 0);
  return exps.map((e) => Number((e / sum).toFixed(4)));
}

export function computeSelfAttention(
  sentence: string,
  causalMask: boolean,
  maxTokens = 7,
): AttentionResult {
  const tokens = sentence
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, maxTokens);

  const dk = 4;
  const sqrtDk = Math.sqrt(dk);

  const queries: number[][] = [];
  const keys: number[][] = [];
  const values: number[][] = [];

  for (const tok of tokens) {
    const clean = tok.toLowerCase().replace(/[^a-z0-9]/gi, '');
    const preset = SEMANTIC_QKV[clean];
    queries.push(preset ? preset.q : makeFallbackVec(clean || tok, 1));
    keys.push(preset ? preset.k : makeFallbackVec(clean || tok, 2));
    values.push(preset ? preset.v : makeFallbackVec(clean || tok, 3));
  }

  const rawScores: number[][] = [];
  const scaledScores: (number | null)[][] = [];
  const weights: number[][] = [];
  const contextVectors: number[][] = [];

  for (let i = 0; i < tokens.length; i += 1) {
    const rawRow: number[] = [];
    const scaledRow: (number | null)[] = [];
    for (let j = 0; j < tokens.length; j += 1) {
      const r = Number(dot(queries[i], keys[j]).toFixed(3));
      rawRow.push(r);
      if (causalMask && j > i) {
        scaledRow.push(null);
      } else {
        scaledRow.push(Number((r / sqrtDk).toFixed(3)));
      }
    }
    rawScores.push(rawRow);
    scaledScores.push(scaledRow);

    const wRow = softmaxMasked(scaledRow);
    weights.push(wRow);

    const ctx = [0, 0, 0, 0];
    for (let j = 0; j < tokens.length; j += 1) {
      for (let d = 0; d < dk; d += 1) {
        ctx[d] += wRow[j] * values[j][d];
      }
    }
    contextVectors.push(ctx.map((v) => Number(v.toFixed(3))));
  }

  return {
    tokens,
    dk,
    causalMask,
    queries,
    keys,
    values,
    rawScores,
    scaledScores,
    weights,
    contextVectors,
  };
}
