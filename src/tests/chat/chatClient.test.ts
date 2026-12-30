import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MODEL_POOLS,
  buildIsolatedSystemPrompt,
  clearLiveModelCache,
  loadChatSettings,
  saveChatSettings,
  sendModuleChatMessage,
  type ModuleChatContext,
} from '../../core/chat/chatClient';

const SAMPLE_CTX: ModuleChatContext = {
  lessonId: 'dl-forward-backprop',
  menuTitle: 'Deep Learning',
  sectionLabel: 'Materi Modul',
  lessonTitle: 'Forward Propagation dan Backpropagation',
  contentText: 'Chain Rule menghitung turunan loss terhadap bobot secara mundur.',
};

describe('chatClient (isolated BYOK assistant with live model discovery & rotation)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearLiveModelCache();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('persists user nickname, provider, and API key without a user-defined model field', () => {
    saveChatSettings({
      userName: 'Budi',
      provider: 'groq',
      apiKey: 'gsk_test_123',
    });

    expect(loadChatSettings()).toEqual({
      userName: 'Budi',
      provider: 'groq',
      apiKey: 'gsk_test_123',
    });
  });

  it('builds a strictly isolated system prompt containing only the active module', () => {
    const prompt = buildIsolatedSystemPrompt(SAMPLE_CTX, 'Budi');
    expect(prompt).toContain('Budi');
    expect(prompt).toContain('Forward Propagation dan Backpropagation');
    expect(prompt).toMatch(/HANYA/i);
    expect(prompt).not.toContain('Logika Fuzzy');
  });

  it('discovers live Groq chat models, excludes non-chat models, and falls back on 400 decommissioned / 429', async () => {
    const mockFetch = vi.fn().mockImplementation((url: string) => {
      if (url.endsWith('/models')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            data: [
              { id: 'whisper-large-v3', active: true },
              { id: 'openai/gpt-oss-120b', active: true },
              { id: 'qwen/qwen3.8-27b', active: true },
            ],
          }),
        });
      }
      if (mockFetch.mock.calls.length === 2) {
        return Promise.resolve({
          ok: false,
          status: 400,
          text: async () => JSON.stringify({ error: { message: 'model_decommissioned' } }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Berhasil lewat model aktif Groq.' } }],
        }),
      });
    });
    vi.stubGlobal('fetch', mockFetch);

    const reply = await sendModuleChatMessage({
      settings: { userName: 'Budi', provider: 'groq', apiKey: 'gsk_demo' },
      context: SAMPLE_CTX,
      history: [{ id: '1', role: 'user', content: 'Apa itu Chain Rule?' }],
      rng: () => 0.4,
    });

    expect(reply).toBe('Berhasil lewat model aktif Groq.');
    const chatCalls = mockFetch.mock.calls.filter((c) => String(c[0]).includes('chat/completions'));
    expect(chatCalls).toHaveLength(2);
    const model1 = JSON.parse(String((chatCalls[0][1] as RequestInit).body)).model;
    const model2 = JSON.parse(String((chatCalls[1][1] as RequestInit).body)).model;
    expect([model1, model2]).not.toContain('whisper-large-v3');
    expect(model1).not.toBe(model2);
  });

  it('falls back to updated MODEL_POOLS when live listing fails and surfaces real error details', async () => {
    const mockFetch = vi.fn().mockImplementation((url: string) => {
      if (String(url).includes('/models?key=')) {
        return Promise.resolve({ ok: false, status: 500, text: async () => '' });
      }
      return Promise.resolve({
        ok: false,
        status: 429,
        text: async () => JSON.stringify({ error: { message: 'Quota exceeded' } }),
      });
    });
    vi.stubGlobal('fetch', mockFetch);

    await expect(
      sendModuleChatMessage({
        settings: { userName: 'Siti', provider: 'gemini', apiKey: 'AIza_demo' },
        context: SAMPLE_CTX,
        history: [{ id: '2', role: 'user', content: 'Tes limit' }],
      }),
    ).rejects.toThrow(/Quota exceeded/i);

    const attempted = mockFetch.mock.calls
      .filter((c) => String(c[0]).includes('generateContent'))
      .map((c) => String(c[0]));
    expect(attempted.length).toBe(MODEL_POOLS.gemini.length);
  });
});
