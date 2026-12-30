export type ChatProvider = 'groq' | 'gemini';

export interface ChatSettings {
  userName: string;
  provider: ChatProvider;
  apiKey: string;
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

// Pool cadangan model free-tier terbaru jika query daftar model live gagal.
// Saat API key aktif, DeepLab otomatis mengambil daftar model aktif dari provider lalu mengacaknya.
export const MODEL_POOLS: Record<ChatProvider, string[]> = {
  groq: ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'],
  gemini: [
    'gemini-3.8-flash',
    'gemini-3.6-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
  ],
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
const liveModelCache = new Map<string, string[]>();

export function clearLiveModelCache(): void {
  liveModelCache.clear();
}

export function getDefaultChatSettings(): ChatSettings {
  return {
    userName: '',
    provider: 'groq',
    apiKey: '',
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
  clearLiveModelCache();
  return next;
}

export function shuffleModels(models: string[], rng: () => number = Math.random): string[] {
  const copy = [...models];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isUsableGroqChatModel(id: string): boolean {
  const lower = id.toLowerCase();
  const excluded = [
    'whisper',
    'guard',
    'safeguard',
    'tts',
    'audio',
    'embed',
    'playai',
    'orpheus',
    'compound',
  ];
  return !excluded.some((kw) => lower.includes(kw));
}

function isUsableGeminiChatModel(name: string, methods?: string[]): boolean {
  if (methods && !methods.includes('generateContent')) return false;
  const lower = name.toLowerCase();
  const excluded = [
    'embedding',
    'aqa',
    'imagen',
    'veo',
    'tts',
    'audio',
    'live',
    'robotics',
    'deep-research',
  ];
  return lower.includes('gemini') && !excluded.some((kw) => lower.includes(kw));
}

async function discoverLiveModels(provider: ChatProvider, apiKey: string): Promise<string[]> {
  const cacheKey = `${provider}:${apiKey.slice(0, 12)}:${apiKey.slice(-6)}`;
  const cached = liveModelCache.get(cacheKey);
  if (cached && cached.length > 0) return cached;

  try {
    if (provider === 'groq') {
      const res = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (!res.ok) return MODEL_POOLS.groq;
      const data = (await res.json()) as { data?: { id?: string; active?: boolean }[] };
      const models = (data.data ?? [])
        .filter((m) => typeof m.id === 'string' && m.active !== false && isUsableGroqChatModel(m.id))
        .map((m) => m.id as string);
      if (models.length > 0) {
        liveModelCache.set(cacheKey, models);
        return models;
      }
      return MODEL_POOLS.groq;
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
    );
    if (!res.ok) return MODEL_POOLS.gemini;
    const data = (await res.json()) as {
      models?: { name?: string; supportedGenerationMethods?: string[] }[];
    };
    const models = (data.models ?? [])
      .filter((m) => typeof m.name === 'string' && isUsableGeminiChatModel(m.name, m.supportedGenerationMethods))
      .map((m) => (m.name as string).replace(/^models\//, ''));
    if (models.length > 0) {
      liveModelCache.set(cacheKey, models);
      return models;
    }
    return MODEL_POOLS.gemini;
  } catch {
    return MODEL_POOLS[provider];
  }
}

export function buildIsolatedSystemPrompt(ctx: ModuleChatContext, userName: string): string {
  const greetingName = userName.trim() || 'Praktikan';
  return [
    `Anda adalah Deepy, asisten praktikum DeepLab yang santai, asik, dan pakai bahasa Indonesia kasual ala Gen Z (tetap sopan, akurat, dan mudah dipahami).`,
    `Panggil pengguna dengan nama "${greetingName}" dan gunakan sapaan akrab seperti "aku" dan "kamu".`,
    `GAYA PERCAKAPAN:`,
    `- Ngobrol santai dan tidak kaku kayak buku teks; hindari gaya formal berlebihan seperti "Saya adalah..." atau "Anda dapat...".`,
    `- Jawab secara natural seperti teman/kakak aslab yang lagi bantuin paham materi, tidak selalu harus format bernomor 1, 2, 3.`,
    `- Langsung ke inti dan tetap ringkas secara default. Pakai paragraf pendek atau poin singkat hanya kalau memang bikin lebih gampang dibaca.`,
    `- Jelaskan lebih panjang/rinci hanya kalau pengguna memintanya secara eksplisit.`,
    `- Jangan gunakan tanda bintang markdown (**tebal** atau *miring*). Tulis teks bersih rapi.`,
    `- Tetap akurat pada Isi Materi: jangan ngarang nama library, fungsi, atau kepanjangan singkatan yang tidak ada di materi.`,
    `ATURAN ISOLASI KETAT:`,
    `- Kamu HANYA boleh menjawab berdasarkan konteks materi aktif di bawah ini.`,
    `- Kamu TIDAK punya akses ke modul atau materi lain di luar halaman yang lagi dibuka.`,
    `- Kalau pertanyaannya di luar materi aktif ini, tolak dengan sopan tapi tetap santai:`,
    `  "Maaf ya ${greetingName}, saat ini Deepy cuma bisa bantu soal materi ${ctx.lessonTitle} di Modul ${ctx.menuTitle} aja. Coba buka materi atau modul terkait di sidebar buat bahas itu ya."`,
    ``,
    `=== KONTEKS MODUL AKTIF SAJA ===`,
    `Modul: ${ctx.menuTitle}`,
    `Bagian: ${ctx.sectionLabel}`,
    `Judul Materi: ${ctx.lessonTitle}`,
    `Isi Materi:`,
    ctx.contentText,
    `=== AKHIR KONTEKS MODUL AKTIF ===`,
  ].join('\n');
}

async function extractErrorDetail(response: Response): Promise<string> {
  try {
    const raw = await response.text();
    if (!raw) return '';
    try {
      const json = JSON.parse(raw) as { error?: { message?: string } | string };
      if (typeof json.error === 'string') return json.error;
      if (json.error && typeof json.error.message === 'string') return json.error.message;
    } catch {
      return raw.slice(0, 180);
    }
    return '';
  } catch {
    return '';
  }
}

function mapHttpError(status: number, provider: ChatProvider, detail: string): string {
  const label = provider === 'groq' ? 'Groq' : 'Gemini';
  const suffix = detail ? ` Detail: ${detail}` : '';
  if (status === 401 || status === 403) {
    return `API key ${label} ditolak (${status}). Periksa kembali key Anda di pengaturan chatbot.${suffix}`;
  }
  if (status === 429) {
    return `Batas kuota free tier ${label} tercapai (429). Tunggu sebentar lalu coba kirim ulang.${suffix}`;
  }
  if (status === 404) {
    return `Model ${label} sedang tidak tersedia (404).${suffix}`;
  }
  return `Permintaan ke ${label} gagal (status ${status}).${suffix}`;
}

async function callSingleModel(
  provider: ChatProvider,
  model: string,
  apiKey: string,
  systemPrompt: string,
  recentHistory: ChatMessage[],
): Promise<{ ok: true; text: string } | { ok: false; status: number; message: string; detail: string }> {
  if (provider === 'groq') {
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
      const detail = await extractErrorDetail(response);
      return { ok: false, status: response.status, message: mapHttpError(response.status, 'groq', detail), detail };
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) {
      return { ok: false, status: 500, message: 'Groq mengembalikan respons kosong.', detail: '' };
    }
    return { ok: true, text };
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
    const detail = await extractErrorDetail(response);
    return { ok: false, status: response.status, message: mapHttpError(response.status, 'gemini', detail), detail };
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!text) {
    return { ok: false, status: 500, message: 'Gemini mengembalikan respons kosong.', detail: '' };
  }
  return { ok: true, text };
}

export async function sendModuleChatMessage({
  settings,
  context,
  history,
  rng = Math.random,
}: {
  settings: ChatSettings;
  context: ModuleChatContext;
  history: ChatMessage[];
  rng?: () => number;
}): Promise<string> {
  const apiKey = settings.apiKey.trim();
  if (!apiKey) {
    throw new Error('API key belum diisi. Masukkan API key Groq atau Gemini di pengaturan terlebih dahulu.');
  }

  const systemPrompt = buildIsolatedSystemPrompt(context, settings.userName);
  const recentHistory = history.slice(-12);

  const livePool = await discoverLiveModels(settings.provider, apiKey);
  const rotatedModels = shuffleModels(livePool, rng);

  let lastError = 'Gagal menghubungi layanan API.';

  try {
    for (const model of rotatedModels) {
      const result = await callSingleModel(settings.provider, model, apiKey, systemPrompt, recentHistory);
      if (result.ok) {
        return result.text;
      }
      lastError = result.message;
      // Jangan retry model lain bila API key memang tidak valid
      if (result.status === 401 || result.status === 403) {
        throw new Error(result.message);
      }
      // Retry model lain jika rate limit (429), model tidak ada (404), atau decommissioned/unsupported (400)
      const isModelIssue =
        result.status === 429 ||
        result.status === 404 ||
        (result.status === 400 && /decommission|not found|not supported|deprecated|invalid model/i.test(result.detail));
      if (!isModelIssue) {
        throw new Error(result.message);
      }
    }
    throw new Error(lastError);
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
