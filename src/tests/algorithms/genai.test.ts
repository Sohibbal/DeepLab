import { describe, expect, it } from 'vitest';
import { cosineSimilarity, tokenizeText } from '../../core/algorithms/genai/tokenizer';
import { computeSelfAttention } from '../../core/algorithms/genai/attention';
import { computeSamplingDistribution, sampleNextToken } from '../../core/algorithms/genai/sampling';
import {
  buildRagPrompt,
  DEFAULT_RAG_CORPUS,
  parseCorpusToChunks,
  retrieveTopChunks,
} from '../../core/algorithms/genai/rag';

describe('Generative AI pure TS engines', () => {
  it('tokenizes text and calculates bounded cosine similarity', () => {
    const tokens = tokenizeText('kucing anjing laptop');
    expect(tokens.length).toBe(3);
    const simAnimals = cosineSimilarity(tokens[0].vector, tokens[1].vector);
    const simAnimalLaptop = cosineSimilarity(tokens[0].vector, tokens[2].vector);
    expect(simAnimals).toBeGreaterThan(simAnimalLaptop);
    expect(simAnimals).toBeLessThanOrEqual(1);
    expect(simAnimals).toBeGreaterThanOrEqual(-1);
  });

  it('computes scaled dot-product attention with valid softmax rows and causal masking', () => {
    const res = computeSelfAttention('Mahasiswa menyimpan laporan karena lupa mengirimnya', true);
    expect(res.tokens.length).toBe(6);

    for (let i = 0; i < res.tokens.length; i += 1) {
      const sum = res.weights[i].reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(1, 3);
      for (let j = i + 1; j < res.tokens.length; j += 1) {
        expect(res.scaledScores[i][j]).toBeNull();
        expect(res.weights[i][j]).toBe(0);
      }
    }
  });

  it('applies temperature, top-K, and top-P filtering while keeping probabilities normalized', () => {
    const candidates = [
      { token: 'a', logit: 4.0 },
      { token: 'b', logit: 2.0 },
      { token: 'c', logit: 1.0 },
      { token: 'd', logit: 0.0 },
    ];
    const sharp = computeSamplingDistribution(candidates, 0.2, 4, 1.0);
    const flat = computeSamplingDistribution(candidates, 2.0, 4, 1.0);
    expect(sharp[0].finalProb).toBeGreaterThan(flat[0].finalProb);

    const top2 = computeSamplingDistribution(candidates, 1.0, 2, 1.0);
    expect(top2.filter((r) => r.kept).length).toBe(2);
    expect(top2.reduce((a, r) => a + r.finalProb, 0)).toBeCloseTo(1, 3);

    const picked = sampleNextToken(top2, 0.1);
    expect(['a', 'b']).toContain(picked);
  });

  it('retrieves the most relevant RAG chunk and builds grounded system prompt', () => {
    const chunks = parseCorpusToChunks(DEFAULT_RAG_CORPUS);
    expect(chunks.length).toBe(5);
    const retrieved = retrieveTopChunks('Berapa batas ukuran upload XLSX?', chunks, 2);
    expect(retrieved[0].source).toContain('Aturan Praktikum');
    expect(retrieved[0].selected).toBe(true);

    const prompt = buildRagPrompt('Berapa batas ukuran upload XLSX?', retrieved, true);
    expect(prompt).toContain('5 MB');
    expect(prompt).toContain('ATURAN KETAT');
  });
});
