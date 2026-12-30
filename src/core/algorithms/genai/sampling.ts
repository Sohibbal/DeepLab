export interface TokenLogit {
  token: string;
  logit: number;
}

export interface SamplingPreset {
  id: string;
  label: string;
  prompt: string;
  candidates: TokenLogit[];
}

export const SAMPLING_PRESETS: SamplingPreset[] = [
  {
    id: 'code',
    label: 'Melengkapi Kode Python',
    prompt: 'def hitung_rata(data):\n    return sum(data) / ',
    candidates: [
      { token: 'len(data)', logit: 4.2 },
      { token: 'len', logit: 2.1 },
      { token: 'count', logit: 1.4 },
      { token: 'total', logit: 0.9 },
      { token: 'max(data)', logit: 0.2 },
      { token: '2', logit: -0.4 },
      { token: '1', logit: -0.8 },
      { token: 'print', logit: -1.6 },
    ],
  },
  {
    id: 'creative',
    label: 'Menulis Judul Artikel',
    prompt: 'Di masa depan, kecerdasan buatan akan membantu manusia untuk ',
    candidates: [
      { token: 'belajar', logit: 3.1 },
      { token: 'berkarya', logit: 2.9 },
      { token: 'mencipta', logit: 2.5 },
      { token: 'meneliti', logit: 2.4 },
      { token: 'bermimpi', logit: 1.7 },
      { token: 'melukis', logit: 1.4 },
      { token: 'terbang', logit: 0.6 },
      { token: 'tidur', logit: -0.2 },
    ],
  },
  {
    id: 'factual',
    label: 'Pertanyaan Faktual',
    prompt: 'Ibu kota negara Indonesia saat ini secara administratif adalah ',
    candidates: [
      { token: 'Jakarta', logit: 4.5 },
      { token: 'Nusantara', logit: 2.8 },
      { token: 'Bandung', logit: 0.7 },
      { token: 'Surabaya', logit: 0.4 },
      { token: 'Yogyakarta', logit: 0.1 },
      { token: 'Bali', logit: -0.6 },
      { token: 'Medan', logit: -1.0 },
      { token: 'Mars', logit: -2.4 },
    ],
  },
];

export interface SamplingRow {
  token: string;
  logit: number;
  scaledLogit: number;
  rawProb: number;
  keptByTopK: boolean;
  keptByTopP: boolean;
  kept: boolean;
  finalProb: number;
}

export function computeSamplingDistribution(
  candidates: TokenLogit[],
  temperature: number,
  topK: number,
  topP: number,
): SamplingRow[] {
  if (candidates.length === 0) return [];
  const safeTemp = Math.max(0.05, Math.min(3, temperature));
  const safeK = Math.max(1, Math.min(candidates.length, Math.round(topK)));
  const safeP = Math.max(0.05, Math.min(1, topP));

  // Urutkan logit menurun
  const sorted = [...candidates].sort((a, b) => b.logit - a.logit);
  const scaled = sorted.map((c) => c.logit / safeTemp);
  const maxScaled = Math.max(...scaled);
  const exps = scaled.map((s) => Math.exp(s - maxScaled));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const rawProbs = exps.map((e) => (sumExp === 0 ? 0 : e / sumExp));

  // Top-K filter
  const keptTopK = sorted.map((_, idx) => idx < safeK);

  // Top-P (Nucleus) dihitung setelah mengurutkan menurun
  const keptTopP: boolean[] = [];
  let cumulative = 0;
  for (let i = 0; i < sorted.length; i += 1) {
    if (i === 0) {
      keptTopP.push(true);
      cumulative += rawProbs[i];
    } else if (cumulative < safeP) {
      keptTopP.push(true);
      cumulative += rawProbs[i];
    } else {
      keptTopP.push(false);
    }
  }

  const keptFlags = sorted.map((_, idx) => keptTopK[idx] && keptTopP[idx]);
  let keptMass = 0;
  for (let i = 0; i < sorted.length; i += 1) {
    if (keptFlags[i]) keptMass += rawProbs[i];
  }

  return sorted.map((item, idx) => ({
    token: item.token,
    logit: item.logit,
    scaledLogit: Number(scaled[idx].toFixed(3)),
    rawProb: Number(rawProbs[idx].toFixed(4)),
    keptByTopK: keptTopK[idx],
    keptByTopP: keptTopP[idx],
    kept: keptFlags[idx],
    finalProb: keptFlags[idx] && keptMass > 0 ? Number((rawProbs[idx] / keptMass).toFixed(4)) : 0,
  }));
}

export function sampleNextToken(rows: SamplingRow[], randomValue = Math.random()): string {
  const kept = rows.filter((r) => r.kept && r.finalProb > 0);
  if (kept.length === 0) return rows[0]?.token ?? '';
  let acc = 0;
  for (const row of kept) {
    acc += row.finalProb;
    if (randomValue <= acc) return row.token;
  }
  return kept[kept.length - 1].token;
}
