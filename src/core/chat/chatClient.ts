export type ChatProvider = 'groq' | 'gemini';

export interface ChatSettings {
  userName: string;
  provider: ChatProvider;
  apiKey: string;
  model: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface ModuleChatContext {
  lessonId: string;
  menuTitle: string;
  sectionLabel: string;
  lessonTitle: string;
  contentText: string;
}

export const DEFAULT_MODELS: Record<ChatProvider, string> = {
  groq: 'llama-3.3-70b-versatile',
  gemini: 'gemini-2.0-flash',
};

export const PROVIDER_INFO: Record<
  ChatProvider,
  { label: string; keyHint: string; freeTierUrl: string; placeholder: string }
> = {
  groq: {
    label: 'Groq (Free Tier)',
    keyHint: 'Buat API key gratis di console.groq.com',
    freeTierUrl: 'https://console.groq.com/keys',
    placeholder: 'gsk_...',
  },
  gemini: {
    label: 'Google Gemini (Free Tier)',
    keyHint: 'Buat API key gratis di aistudio.google.com',
    freeTierUrl: 'https://aistudio.google.com/apikey',
    placeholder: 'AIza...',
  },
};

const SETTINGS_STORAGE_KEY = 'deeplab_chat_settings';

export function getDefaultChatSettings(): ChatSettings {
  return {
    userName: '',
    provider: 'groq',
    apiKey: '',
    model: DEFAULT_MODELS.groq,
  };
}

export function loadChatSettings(): ChatSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return getDefaultChatSettings();
    const parsed = JSON.parse(raw) as Partial<ChatSettings>;
    const provider: ChatProvider = parsed.provider === 'gemini' ? 'gemini' : 'groq';
    return {
      userName: typeof parsed.userName === 'string' ? parsed.userName : '',
      provider,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      model:
        typeof parsed.model === 'string' && parsed.model.trim()
          ? parsed.model.trim()
          : DEFAULT_MODELS[provider],
    };
  } catch {
    return getDefaultChatSettings();
  }
}

export function saveChatSettings(settings: ChatSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi
  }
}

export function clearChatApiKey(): ChatSettings {
  const current = loadChatSettings();
  const next: ChatSettings = { ...current, apiKey: '' };
  saveChatSettings(next);
  return next;
}

export function buildIsolatedSystemPrompt(ctx: ModuleChatContext, userName: string): string {
  const greetingName = userName.trim() || 'Praktikan';
  return [
    `Anda adalah asisten praktikum DeepLab yang ramah, ringkas, dan jelas dalam Bahasa Indonesia.`,
    `Panggil pengguna dengan nama "${greetingName}".`,
    `ATURAN ISOLASI KETAT:`,
    `- Jawab HANYA berdasarkan materi modul aktif di bawah ini.`,
    `- Anda TIDAK memiliki akses ke modul lain di sidebar maupun menu lain.`,
    `- Jika pengguna bertanya tentang materi dari modul lain atau di luar konteks modul aktif ini, tolak dengan sopan dan katakan bahwa Anda sedang fokus terisolasi pada modul "${ctx.lessonTitle}". Sarankan pengguna membuka modul terkait di sidebar.`,
    `- Jika pertanyaan masih terkait konsep dasar pendukung modul aktif ini, jelaskan dengan bahasa sederhana dan sertakan contoh singkat.`,
    ``,
    `=== KONTEKS MODUL AKTIF SAJA ===`,
    `Menu: ${ctx.menuTitle}`,
    `Kelompok: ${ctx.sectionLabel}`,
    `Judul Modul: ${ctx.lessonTitle}`,
    `Isi Modul:`,
    ctx.contentText,
    `=== AKHIR KONTEKS MODUL AKTIF ===`,
  ].join('\n');
}

function mapHttpError(status: number, provider: ChatProvider): string {
  const label = provider === 'groq' ? 'Groq' : 'Gemini';
  if (status === 401 || status === 403) {
    return `API key ${label} ditolak (${status}). Periksa kembali key Anda di pengaturan chatbot.`;
  }
  if (status === 429) {
    return `Batas kuota free tier ${label} tercapai (429). Tunggu sebentar lalu coba kirim ulang.`;
  }
  if (status === 404) {
    return `Model ${label} tidak ditemukan (404). Cek nama model di pengaturan chatbot.`;
  }
  return `Permintaan ke ${label} gagal (status ${status}). Periksa koneksi atau coba lagi.`;
}

export async function sendModuleChatMessage({
  settings,
  context,
  history,
}: {
  settings: ChatSettings;
  context: ModuleChatContext;
  history: ChatMessage[];
}): Promise<string> {
  const apiKey = settings.apiKey.trim();
  if (!apiKey) {
    throw new Error('API key belum diisi. Masukkan API key Groq atau Gemini di pengaturan terlebih dahulu.');
  }

  const systemPrompt = buildIsolatedSystemPrompt(context, settings.userName);
  const model = settings.model.trim() || DEFAULT_MODELS[settings.provider];
  const recentHistory = history.slice(-12);

  try {
    if (settings.provider === 'groq') {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          max_tokens: 700,
          messages: [
            { role: 'system', content: systemPrompt },
            ...recentHistory.map((m) => ({ role: m.role, content: m.content })),
          ],
        }),
      });

      if (!response.ok) {
        throw new Error(mapHttpError(response.status, 'groq'));
      }

      const data = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) {
        throw new Error('Groq mengembalikan respons kosong.');
      }
      return text;
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: recentHistory.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 700,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(mapHttpError(response.status, 'gemini'));
    }

    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim();
    if (!text) {
      throw new Error('Gemini mengembalikan respons kosong.');
    }
    return text;
  } catch (err) {
    if (err instanceof Error && err.message) {
      if (/Failed to fetch|NetworkError/i.test(err.message)) {
        throw new Error('Tidak dapat menghubungi server API. Periksa koneksi internet Anda.');
      }
      throw err;
    }
    throw new Error('Terjadi kendala saat menghubungi asisten.');
  }
}
