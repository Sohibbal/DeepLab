import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildIsolatedSystemPrompt,
  loadChatSettings,
  saveChatSettings,
  sendModuleChatMessage,
  type ModuleChatContext,
} from '../../core/chat/chatClient';

const SAMPLE_CTX: ModuleChatContext = {
  lessonId: 'dl-forward-backprop',
  menuTitle: 'Deep Learning',
  sectionLabel: 'Pengenalan & Poin Teori',
  lessonTitle: 'Forward Propagation dan Backpropagation',
  contentText: 'Chain Rule menghitung turunan loss terhadap bobot secara mundur.',
};

describe('chatClient (isolated BYOK assistant)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('persists user nickname, provider, and API key in localStorage', () => {
    saveChatSettings({
      userName: 'Budi',
      provider: 'groq',
      apiKey: 'gsk_test_123',
      model: 'llama-3.3-70b-versatile',
    });

    const loaded = loadChatSettings();
    expect(loaded.userName).toBe('Budi');
    expect(loaded.provider).toBe('groq');
    expect(loaded.apiKey).toBe('gsk_test_123');
    expect(loaded.model).toBe('llama-3.3-70b-versatile');
  });

  it('builds a strictly isolated system prompt containing only the active module', () => {
    const prompt = buildIsolatedSystemPrompt(SAMPLE_CTX, 'Budi');
    expect(prompt).toContain('Budi');
    expect(prompt).toContain('Forward Propagation dan Backpropagation');
    expect(prompt).toContain('Chain Rule');
    expect(prompt).toMatch(/HANYA/i);
    expect(prompt).not.toContain('Logika Fuzzy');
    expect(prompt).not.toContain('Dempster-Shafer');
  });

  it('calls Groq OpenAI-compatible API and returns assistant reply', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'Halo Budi! Ini penjelasan Chain Rule.' } }],
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const reply = await sendModuleChatMessage({
      settings: {
        userName: 'Budi',
        provider: 'groq',
        apiKey: 'gsk_demo',
        model: 'llama-3.3-70b-versatile',
      },
      context: SAMPLE_CTX,
      history: [{ id: '1', role: 'user', content: 'Apa itu Chain Rule?' }],
    });

    expect(reply).toContain('Halo Budi');
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toContain('api.groq.com');
    expect((init as RequestInit).headers).toMatchObject({
      Authorization: 'Bearer gsk_demo',
    });
  });

  it('calls Gemini generateContent API and maps 429 rate limit errors clearly', async () => {
    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'Jawaban dari Gemini.' }] } }],
      }),
    });
    vi.stubGlobal('fetch', okFetch);

    const reply = await sendModuleChatMessage({
      settings: {
        userName: 'Siti',
        provider: 'gemini',
        apiKey: 'AIza_demo',
        model: 'gemini-2.0-flash',
      },
      context: SAMPLE_CTX,
      history: [{ id: '1', role: 'user', content: 'Jelaskan forward pass' }],
    });
    expect(reply).toBe('Jawaban dari Gemini.');
    expect(okFetch.mock.calls[0][0]).toContain('generativelanguage.googleapis.com');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 429, text: async () => 'quota' }),
    );
    await expect(
      sendModuleChatMessage({
        settings: {
          userName: 'Siti',
          provider: 'gemini',
          apiKey: 'AIza_demo',
          model: 'gemini-2.0-flash',
        },
        context: SAMPLE_CTX,
        history: [{ id: '2', role: 'user', content: 'Tes limit' }],
      }),
    ).rejects.toThrow(/kuota|batas|429/i);
  });
});
