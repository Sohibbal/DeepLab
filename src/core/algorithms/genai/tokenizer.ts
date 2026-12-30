export interface TokenItem {
  index: number;
  text: string;
  id: number;
  category: 'subword' | 'kata' | 'tanda-baca' | 'angka';
  vector: number[];
  point2d: { x: number; y: number };
}

export interface TokenizerPreset {
  id: string;
  label: string;
  text: string;
}

export const TOKENIZER_PRESETS: TokenizerPreset[] = [
  {
    id: 'campus-ai',
    label: 'Kalimat Kampus AI',
    text: 'Mahasiswa mempelajari model pembelajaran mendalam untuk klasifikasi citra.',
  },
  {
    id: 'llm-core',
    label: 'Mekanisme LLM',
    text: 'Transformer menghitung perhatian antar token menggunakan matriks query dan key.',
  },
  {
    id: 'semantic-pair',
    label: 'Perbandingan Makna',
    text: 'kucing anjing hewan laptop komputer kode mahasiswa belajar',
  },
];

// Vektor 4D edukatif: [akademik/AI, teknologi/komputasi, makhluk/alam, bahasa/teks]
const EMBEDDING_DICT: Record<string, { id: number; vec: [number, number, number, number] }> = {
  mahasiswa: { id: 1012, vec: [0.92, 0.25, 0.35, 0.4] },
  belajar: { id: 1044, vec: [0.9, 0.3, 0.15, 0.48] },
  mempelajari: { id: 1045, vec: [0.89, 0.34, 0.1, 0.5] },
  dosen: { id: 1018, vec: [0.94, 0.2, 0.32, 0.45] },
  model: { id: 2011, vec: [0.72, 0.9, 0.05, 0.32] },
  jaringan: { id: 2024, vec: [0.65, 0.92, 0.02, 0.2] },
  transformer: { id: 2088, vec: [0.78, 0.96, 0.02, 0.65] },
  algoritma: { id: 2031, vec: [0.84, 0.93, 0.04, 0.22] },
  laptop: { id: 2110, vec: [0.3, 0.95, 0.05, 0.18] },
  komputer: { id: 2112, vec: [0.32, 0.96, 0.04, 0.2] },
  kode: { id: 2140, vec: [0.48, 0.92, 0.02, 0.56] },
  matriks: { id: 2210, vec: [0.86, 0.82, 0.02, 0.18] },
  query: { id: 2301, vec: [0.62, 0.88, 0.02, 0.72] },
  key: { id: 2302, vec: [0.6, 0.86, 0.02, 0.68] },
  token: { id: 2310, vec: [0.58, 0.8, 0.03, 0.94] },
  perhatian: { id: 2315, vec: [0.74, 0.76, 0.12, 0.84] },
  kata: { id: 3010, vec: [0.45, 0.2, 0.08, 0.96] },
  kalimat: { id: 3012, vec: [0.48, 0.22, 0.06, 0.98] },
  teks: { id: 3015, vec: [0.42, 0.3, 0.05, 0.97] },
  laporan: { id: 3040, vec: [0.78, 0.25, 0.05, 0.88] },
  citra: { id: 2410, vec: [0.64, 0.85, 0.15, 0.3] },
  klasifikasi: { id: 2415, vec: [0.82, 0.89, 0.05, 0.25] },
  kucing: { id: 4011, vec: [0.08, 0.04, 0.96, 0.12] },
  anjing: { id: 4012, vec: [0.09, 0.05, 0.95, 0.14] },
  hewan: { id: 4015, vec: [0.12, 0.04, 0.98, 0.16] },
  burung: { id: 4018, vec: [0.1, 0.04, 0.94, 0.12] },
  pembelajaran: { id: 1090, vec: [0.91, 0.68, 0.05, 0.42] },
  mendalam: { id: 1092, vec: [0.76, 0.74, 0.08, 0.36] },
  data: { id: 2050, vec: [0.74, 0.88, 0.05, 0.46] },
};

const COMMON_SUFFIXES = ['kan', 'nya', 'lah', 'kah', 'an'];
const COMMON_PREFIXES = ['mem', 'men', 'meng', 'ber', 'ter', 'pen', 'per'];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function deterministicVector(token: string): [number, number, number, number] {
  const clean = token.toLowerCase();
  const known = EMBEDDING_DICT[clean];
  if (known) return known.vec;

  const h = hashString(clean);
  const v0 = ((h % 100) / 100) * 0.8 + 0.1;
  const v1 = (((h >> 4) % 100) / 100) * 0.8 + 0.1;
  const v2 = (((h >> 8) % 100) / 100) * 0.5 + 0.05;
  const v3 = (((h >> 12) % 100) / 100) * 0.8 + 0.1;
  return [
    Number(v0.toFixed(2)),
    Number(v1.toFixed(2)),
    Number(v2.toFixed(2)),
    Number(v3.toFixed(2)),
  ];
}

function vectorTo2D(vec: number[]): { x: number; y: number } {
  // Proyeksi deterministik 4D -> 2D untuk scatter chart edukatif
  const x = vec[1] * 0.75 + vec[0] * 0.35 - vec[2] * 0.6;
  const y = vec[3] * 0.8 + vec[0] * 0.45 - vec[1] * 0.25;
  return {
    x: Number(x.toFixed(3)),
    y: Number(y.toFixed(3)),
  };
}

function lookupTokenId(text: string): number {
  const clean = text.toLowerCase();
  const known = EMBEDDING_DICT[clean];
  if (known) return known.id;
  return 5000 + (hashString(clean) % 49000);
}

function splitWordToSubwords(word: string): { text: string; isSubword: boolean }[] {
  const lower = word.toLowerCase();
  if (EMBEDDING_DICT[lower] || word.length <= 6) {
    return [{ text: word, isSubword: false }];
  }

  for (const prefix of COMMON_PREFIXES) {
    if (lower.startsWith(prefix) && word.length - prefix.length >= 4) {
      const rest = word.slice(prefix.length);
      if (EMBEDDING_DICT[rest.toLowerCase()]) {
        return [
          { text: word.slice(0, prefix.length), isSubword: true },
          { text: `##${rest}`, isSubword: true },
        ];
      }
      return [
        { text: word.slice(0, prefix.length), isSubword: true },
        { text: `##${rest}`, isSubword: true },
      ];
    }
  }

  for (const suffix of COMMON_SUFFIXES) {
    if (lower.endsWith(suffix) && word.length - suffix.length >= 4) {
      return [
        { text: word.slice(0, word.length - suffix.length), isSubword: true },
        { text: `##${word.slice(word.length - suffix.length)}`, isSubword: true },
      ];
    }
  }

  const mid = Math.ceil(word.length / 2);
  return [
    { text: word.slice(0, mid), isSubword: true },
    { text: `##${word.slice(mid)}`, isSubword: true },
  ];
}

export function tokenizeText(input: string): TokenItem[] {
  const rawParts = input.match(/[A-Za-zÀ-ÿ]+|\d+|[^\sA-Za-zÀ-ÿ\d]/g) ?? [];
  const tokens: TokenItem[] = [];

  for (const part of rawParts) {
    if (/^\d+$/.test(part)) {
      const vec = deterministicVector(part);
      tokens.push({
        index: tokens.length,
        text: part,
        id: 900 + (Number(part) % 100),
        category: 'angka',
        vector: vec,
        point2d: vectorTo2D(vec),
      });
    } else if (/^[^\sA-Za-zÀ-ÿ\d]$/.test(part)) {
      const vec: number[] = [0.05, 0.05, 0.02, 0.9];
      tokens.push({
        index: tokens.length,
        text: part,
        id: 100 + (part.charCodeAt(0) % 90),
        category: 'tanda-baca',
        vector: vec,
        point2d: vectorTo2D(vec),
      });
    } else {
      const pieces = splitWordToSubwords(part);
      for (const piece of pieces) {
        const cleanForVec = piece.text.replace(/^##/, '');
        const vec = deterministicVector(cleanForVec);
        tokens.push({
          index: tokens.length,
          text: piece.text,
          id: lookupTokenId(cleanForVec),
          category: piece.isSubword ? 'subword' : 'kata',
          vector: vec,
          point2d: vectorTo2D(vec),
        });
      }
    }
  }

  return tokens;
}

export function cosineSimilarity(u: number[], v: number[]): number {
  if (u.length === 0 || u.length !== v.length) return 0;
  let dot = 0;
  let normU = 0;
  let normV = 0;
  for (let i = 0; i < u.length; i += 1) {
    dot += u[i] * v[i];
    normU += u[i] * u[i];
    normV += v[i] * v[i];
  }
  const denom = Math.sqrt(normU) * Math.sqrt(normV);
  if (denom === 0) return 0;
  const sim = dot / denom;
  return Number(Math.max(-1, Math.min(1, sim)).toFixed(4));
}

export const EMBEDDING_DIMS = ['Akademik/AI', 'Komputasi', 'Makhluk/Alam', 'Bahasa/Teks'];
