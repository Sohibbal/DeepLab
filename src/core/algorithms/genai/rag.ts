export interface RagChunk {
  id: string;
  source: string;
  text: string;
}

export interface ScoredChunk extends RagChunk {
  score: number;
  matchedTerms: string[];
  selected: boolean;
}

export const DEFAULT_RAG_CORPUS = `[Sumber: Aturan Praktikum] Batas maksimum file unggahan dataset XLSX di DeepLab adalah 5 MB agar browser tetap ringan dan responsif offline.

[Sumber: Modul Deep Learning] Fungsi aktivasi Sigmoid memiliki turunan maksimum 0.25 di z sama dengan 0 sehingga pada jaringan dalam memicu vanishing gradient.

[Sumber: Modul Machine Learning] K-Means membagi data ke K kelompok berbentuk bulat berbasis centroid dan rentan outlier, sedangkan DBSCAN berbasis kepadatan dan otomatis menandai anomali sebagai noise.

[Sumber: Modul Generative AI] Self-Attention menghitung bobot perhatian dengan rumus softmax((Q K^T) / sqrt(d_k)) dikali vektor Value agar setiap kata fokus pada konteks relevan.

[Sumber: Keamanan Data] Chatbot DeepLab menyimpan API key pengguna secara lokal di localStorage browser tanpa dikirim ke server pihak ketiga selain penyedia API pilihan pengguna.`;

export const RAG_SAMPLE_QUERIES = [
  'Berapa batas ukuran upload file XLSX?',
  'Mengapa Sigmoid memicu vanishing gradient?',
  'Apa perbedaan K-Means dan DBSCAN?',
  'Bagaimana rumus Self-Attention bekerja?',
];

const STOPWORDS = new Set([
  'yang',
  'dan',
  'di',
  'ke',
  'dari',
  'untuk',
  'pada',
  'adalah',
  'apa',
  'bagaimana',
  'mengapa',
  'berapa',
  'dengan',
  'atau',
  'ini',
  'itu',
  'secara',
  'agar',
]);

function extractTerms(text: string): string[] {
  const words = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return words.filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

export function parseCorpusToChunks(rawCorpus: string): RagChunk[] {
  const blocks = rawCorpus
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    const match = block.match(/^\[Sumber:\s*([^\]]+)\]\s*(.*)$/s);
    if (match) {
      return {
        id: `chunk-${idx + 1}`,
        source: match[1].trim(),
        text: match[2].trim(),
      };
    }
    return {
      id: `chunk-${idx + 1}`,
      source: `Dokumen ${idx + 1}`,
      text: block,
    };
  });
}

export function retrieveTopChunks(
  query: string,
  chunks: RagChunk[],
  topK: number,
): ScoredChunk[] {
  const qTerms = Array.from(new Set(extractTerms(query)));
  const safeK = Math.max(1, Math.min(chunks.length || 1, Math.round(topK)));

  const scored = chunks.map((chunk) => {
    const cTerms = extractTerms(`${chunk.source} ${chunk.text}`);
    const cSet = new Set(cTerms);
    const matched: string[] = [];

    for (const qt of qTerms) {
      if (cSet.has(qt)) {
        matched.push(qt);
      } else {
        // Cocok sebagian untuk variasi imbuhan ringan
        const partial = cTerms.some((ct) => ct.includes(qt) || qt.includes(ct));
        if (partial && qt.length >= 4) matched.push(qt);
      }
    }

    const overlap = qTerms.length === 0 ? 0 : matched.length / qTerms.length;
    const freqBonus = cTerms.reduce(
      (acc, ct) => (qTerms.includes(ct) ? acc + 0.05 : acc),
      0,
    );
    const rawScore = Math.min(1, overlap * 0.85 + Math.min(0.15, freqBonus));

    return {
      ...chunk,
      score: Number(rawScore.toFixed(3)),
      matchedTerms: matched,
      selected: false,
    };
  });

  const sorted = scored.sort((a, b) => b.score - a.score);
  return sorted.map((item, idx) => ({
    ...item,
    selected: idx < safeK && item.score > 0,
  }));
}

export function buildRagPrompt(
  query: string,
  scoredChunks: ScoredChunk[],
  strictMode: boolean,
): string {
  const chosen = scoredChunks.filter((c) => c.selected);
  const contextText =
    chosen.length > 0
      ? chosen.map((c, i) => `[Dokumen ${i + 1} - ${c.source}]\n${c.text}`).join('\n\n')
      : '(Tidak ada dokumen relevan ditemukan untuk pertanyaan ini.)';

  const rule = strictMode
    ? 'ATURAN KETAT: Jawab HANYA berdasarkan konteks dokumen di bawah. Jika informasi tidak tersedia, katakan bahwa data tidak ditemukan pada sumber.'
    : 'ATURAN BEBAS: Gunakan konteks dokumen di bawah sebagai referensi utama dan boleh melengkapi dari pengetahuan umum.';

  return `SYSTEM:\nAnda adalah asisten praktikum DeepLab.\n${rule}\n\nKONTEKS:\n${contextText}\n\nPERTANYAAN PENGGUNA:\n${query}`;
}
