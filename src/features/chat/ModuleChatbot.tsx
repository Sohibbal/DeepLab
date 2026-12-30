import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ExternalLink,
  KeyRound,
  Lock,
  MessageSquare,
  Send,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import {
  PROVIDER_INFO,
  loadChatSettings,
  saveChatSettings,
  sendModuleChatMessage,
  type ChatMessage,
  type ChatProvider,
  type ChatSettings,
  type ModuleChatContext,
} from '../../core/chat/chatClient';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/States';

interface ModuleChatbotProps {
  open: boolean;
  onToggleOpen: (next: boolean) => void;
  context: ModuleChatContext;
}

const MIN_PANEL_WIDTH = 320;
const MAX_PANEL_WIDTH = 680;
const DEFAULT_PANEL_WIDTH = 380;
const WIDTH_STORAGE_KEY = 'deeplab_chat_width';

function loadPanelWidth(): number {
  try {
    const raw = window.localStorage.getItem(WIDTH_STORAGE_KEY);
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isFinite(parsed)) {
      return Math.max(MIN_PANEL_WIDTH, Math.min(MAX_PANEL_WIDTH, parsed));
    }
  } catch {
    // Abaikan bila localStorage dibatasi
  }
  return DEFAULT_PANEL_WIDTH;
}

const THINKING_PHRASES = [
  'Deepy sedang menyusun jawaban...',
  'Lagi meracik penjelasan buat kamu...',
  'Tunggu sebentar ya, lagi mengecek isi materi...',
  'Sebentar lagi siap disajikan...',
];

function renderInlineFormatted(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className="inline rounded-[4px] bg-[var(--bg)] px-1 py-0.5 font-mono text-[12px] break-all [overflow-wrap:anywhere]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    // Hapus tanda bintang yatim jika model mengirim markdown tidak lengkap
    return part.replace(/\*{1,2}/g, '');
  });
}

function renderDeepyMessage(content: string): ReactNode {
  const lines = content.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let bulletItems: string[] = [];
  let orderedItems: string[] = [];

  const flushBullet = (keySuffix: number) => {
    if (bulletItems.length === 0) return;
    blocks.push(
      <ul key={`ul-${keySuffix}`} className="my-1 min-w-0 list-disc space-y-1 pl-4 break-words [overflow-wrap:anywhere]">
        {bulletItems.map((item, idx) => (
          <li key={idx} className="min-w-0 break-words [overflow-wrap:anywhere]">
            {renderInlineFormatted(item)}
          </li>
        ))}
      </ul>,
    );
    bulletItems = [];
  };

  const flushOrdered = (keySuffix: number) => {
    if (orderedItems.length === 0) return;
    blocks.push(
      <ol key={`ol-${keySuffix}`} className="my-1 min-w-0 list-decimal space-y-1 pl-5 break-words [overflow-wrap:anywhere]">
        {orderedItems.map((item, idx) => (
          <li key={idx} className="min-w-0 break-words [overflow-wrap:anywhere]">
            {renderInlineFormatted(item)}
          </li>
        ))}
      </ol>,
    );
    orderedItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushBullet(idx);
      flushOrdered(idx);
      return;
    }
    const bulletMatch = trimmed.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      flushOrdered(idx);
      bulletItems.push(bulletMatch[1]);
      return;
    }
    const orderedMatch = trimmed.match(/^\d+[.)]\s+(.*)$/);
    if (orderedMatch) {
      flushBullet(idx);
      orderedItems.push(orderedMatch[1]);
      return;
    }
    flushBullet(idx);
    flushOrdered(idx);
    blocks.push(
      <p key={`p-${idx}`} className="min-w-0 leading-relaxed break-words [overflow-wrap:anywhere]">
        {renderInlineFormatted(trimmed)}
      </p>,
    );
  });

  flushBullet(lines.length);
  flushOrdered(lines.length);
  return <div className="min-w-0 space-y-1.5 break-words [overflow-wrap:anywhere]">{blocks}</div>;
}

export function ModuleChatbot({ open, onToggleOpen, context }: ModuleChatbotProps) {
  const [settings, setSettings] = useState<ChatSettings>(() => loadChatSettings());
  const [draftSettings, setDraftSettings] = useState<ChatSettings>(() => loadChatSettings());
  const [showSettings, setShowSettings] = useState(() => !loadChatSettings().apiKey.trim());
  const [panelWidth, setPanelWidth] = useState<number>(() => loadPanelWidth());
  const [isResizing, setIsResizing] = useState(false);

  // Isolated conversation history keyed strictly by lessonId
  const [historyByLesson, setHistoryByLesson] = useState<Record<string, ChatMessage[]>>({});
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [thinkingIdx, setThinkingIdx] = useState(0);
  const [typingState, setTypingState] = useState<{ id: string; shown: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!loading) {
      setThinkingIdx(0);
      return;
    }
    setThinkingIdx(Math.floor(Math.random() * THINKING_PHRASES.length));
    const timer = window.setInterval(() => {
      setThinkingIdx((prev) => (prev + 1) % THINKING_PHRASES.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [loading]);

  const messages = historyByLesson[context.lessonId] ?? [];
  const hasApiKey = Boolean(settings.apiKey.trim());
  const displayName = settings.userName.trim() || 'Praktikan';

  useEffect(() => {
    if (!typingState) return;
    const targetMsg = messages.find((m) => m.id === typingState.id);
    if (!targetMsg) {
      setTypingState(null);
      return;
    }
    const total = targetMsg.content.length;
    if (typingState.shown >= total) {
      setTypingState(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setTypingState((prev) =>
        prev ? { id: prev.id, shown: Math.min(total, prev.shown + 2) } : null,
      );
      endRef.current?.scrollIntoView?.({ behavior: 'smooth' });
    }, 28);
    return () => window.clearTimeout(timer);
  }, [typingState, messages]);

  useEffect(() => {
    setError(null);
  }, [context.lessonId]);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages.length, loading, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onToggleOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onToggleOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WIDTH_STORAGE_KEY, String(Math.round(panelWidth)));
    } catch {
      // Abaikan
    }
  }, [panelWidth]);

  useEffect(() => {
    if (!isResizing) return;
    const prevSelect = document.body.style.userSelect;
    const prevCursor = document.body.style.cursor;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    const onPointerMove = (e: PointerEvent) => {
      const maxAllowed = Math.min(MAX_PANEL_WIDTH, Math.max(MIN_PANEL_WIDTH, Math.round(window.innerWidth * 0.6)));
      const nextWidth = Math.round(window.innerWidth - e.clientX);
      setPanelWidth(Math.max(MIN_PANEL_WIDTH, Math.min(maxAllowed, nextWidth)));
    };

    const onPointerUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      document.body.style.userSelect = prevSelect;
      document.body.style.cursor = prevCursor;
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [isResizing]);

  const handleResizeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const maxAllowed = Math.min(MAX_PANEL_WIDTH, Math.max(MIN_PANEL_WIDTH, Math.round(window.innerWidth * 0.6)));
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPanelWidth((w) => Math.min(maxAllowed, w + 24));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPanelWidth((w) => Math.max(MIN_PANEL_WIDTH, w - 24));
    }
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    const cleaned: ChatSettings = {
      userName: draftSettings.userName.trim(),
      provider: draftSettings.provider,
      apiKey: draftSettings.apiKey.trim(),
    };
    saveChatSettings(cleaned);
    setSettings(cleaned);
    setError(null);
    if (cleaned.apiKey) {
      setShowSettings(false);
    }
  };

  const handleClearKey = () => {
    const next: ChatSettings = { ...settings, apiKey: '' };
    saveChatSettings(next);
    setSettings(next);
    setDraftSettings(next);
    setShowSettings(true);
  };

  const handleSend = async (promptOverride?: string) => {
    const text = (promptOverride ?? inputText).trim();
    if (!text || loading) return;

    if (!hasApiKey) {
      setShowSettings(true);
      setError('Masukkan API key Groq atau Gemini terlebih dahulu.');
      return;
    }

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text,
    };

    const nextHistory = [...messages, userMsg];
    setHistoryByLesson((prev) => ({
      ...prev,
      [context.lessonId]: nextHistory,
    }));
    setInputText('');
    setLoading(true);
    setError(null);

    try {
      const replyText = await sendModuleChatMessage({
        settings,
        context,
        history: nextHistory,
      });
      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: replyText,
      };
      const prefersReduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setHistoryByLesson((prev) => ({
        ...prev,
        [context.lessonId]: [...(prev[context.lessonId] ?? nextHistory), assistantMsg],
      }));
      if (!prefersReduced && assistantMsg.content.length > 0) {
        setTypingState({ id: assistantMsg.id, shown: 1 });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengirim pesan.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setHistoryByLesson((prev) => ({
      ...prev,
      [context.lessonId]: [],
    }));
    setTypingState(null);
    setError(null);
  };

  const starterPrompts = [
    `Jelaskan inti "${context.lessonTitle}" dengan bahasa sederhana.`,
    `Berikan 1 contoh konkret dari modul ini.`,
    `Buatkan 2 pertanyaan kuis singkat dari modul ini.`,
  ];

  const panelBody = (
    <div className="flex h-full flex-col bg-[var(--surface)] text-[var(--text)]">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] px-4 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[var(--text)]">Deepy</h2>
            <span className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-text)]">
              <Lock className="h-2.5 w-2.5" aria-hidden="true" />
              Terisolasi
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]" title={context.lessonTitle}>
            Fokus: {context.lessonTitle}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setDraftSettings(settings);
              setShowSettings((prev) => !prev);
            }}
            aria-label="Pengaturan asisten & API key"
            title="Pengaturan nama & API key"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-[6px] cursor-pointer ${
              showSettings
                ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)]'
            }`}
          >
            <Settings2 className="h-4 w-4" aria-hidden="true" />
          </button>

          {!showSettings && messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearHistory}
              aria-label="Bersihkan percakapan modul ini"
              title="Hapus chat modul ini"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--viz-backward)] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleOpen(false)}
            aria-label="Tutup panel chatbot"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Body */}
      {showSettings ? (
        <form onSubmit={handleSaveSettings} className="flex-1 space-y-4 overflow-y-auto p-4 text-sm">
          <div className="panel-muted space-y-1.5 p-3 text-xs text-[var(--text-muted)]">
            <p className="font-semibold text-[var(--text)]">Privasi & BYOK (Bring Your Own Key)</p>
            <p>
              Nama panggilan dan API key hanya disimpan di browser (<span className="font-mono">localStorage</span>) Anda dan dikirim langsung ke Groq atau Gemini. DeepLab tidak memiliki server backend.
            </p>
          </div>

          <label className="block space-y-1">
            <span className="font-medium text-[var(--text)]">Nama Panggilan Anda</span>
            <input
              type="text"
              value={draftSettings.userName}
              onChange={(e) => setDraftSettings({ ...draftSettings, userName: e.target.value })}
              placeholder="Contoh: Adi, Rina, Kak Lab"
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg)] px-3 text-[var(--text)]"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-medium text-[var(--text)]">Penyedia API (Free Tier)</span>
            <select
              value={draftSettings.provider}
              onChange={(e) => {
                const provider = e.target.value as ChatProvider;
                setDraftSettings({
                  ...draftSettings,
                  provider,
                });
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg)] px-3 text-[var(--text)]"
            >
              <option value="groq">{PROVIDER_INFO.groq.label}</option>
              <option value="gemini">{PROVIDER_INFO.gemini.label}</option>
            </select>
          </label>

          <label className="block space-y-1">
            <span className="flex items-center justify-between font-medium text-[var(--text)]">
              <span>API Key</span>
              <a
                href={PROVIDER_INFO[draftSettings.provider].freeTierUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-normal text-[var(--accent)] hover:underline"
              >
                Ambil key gratis
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </span>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                type="password"
                value={draftSettings.apiKey}
                onChange={(e) => setDraftSettings({ ...draftSettings, apiKey: e.target.value })}
                placeholder={PROVIDER_INFO[draftSettings.provider].placeholder}
                className="min-h-[42px] w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg)] pr-3 pl-9 font-mono text-xs text-[var(--text)]"
                autoComplete="off"
              />
            </div>
            <span className="text-xs text-[var(--text-muted)]">
              {PROVIDER_INFO[draftSettings.provider].keyHint}. Model digilir otomatis dari daftar free tier.
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {hasApiKey ? (
              <Button variant="danger" size="sm" onClick={handleClearKey}>
                Hapus API key
              </Button>
            ) : (
              <span />
            )}
            <Button variant="primary" size="sm" type="submit">
              Simpan & Mulai Chat
            </Button>
          </div>
        </form>
      ) : (
        <>
          <div className="min-h-0 flex-1 space-y-3 overflow-x-hidden overflow-y-auto overscroll-y-contain p-4">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="panel-muted space-y-1.5 p-3.5 text-sm">
                  <p className="font-semibold text-[var(--text)]">
                    Halo {displayName}!
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                    Saya Deepy, asisten khusus materi <strong>{context.lessonTitle}</strong>. Jawaban default dibuat singkat ke inti agar cepat dipahami.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    Pertanyaan cepat:
                  </p>
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void handleSend(prompt)}
                      className="block w-full rounded-[6px] border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-left text-xs text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`min-w-0 max-w-[90%] overflow-hidden rounded-[8px] px-3.5 py-2.5 text-sm leading-relaxed break-words [overflow-wrap:anywhere] ${
                      msg.role === 'user'
                        ? 'whitespace-pre-wrap bg-[var(--accent)] text-[var(--on-accent)]'
                        : 'border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text)]'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      typingState?.id === msg.id ? (
                        <div>
                          {renderDeepyMessage(msg.content.slice(0, typingState.shown))}
                          <span
                            aria-hidden="true"
                            className="deepy-caret ml-0.5 inline-block h-3.5 w-[2px] bg-[var(--accent)] align-middle"
                          />
                        </div>
                      ) : (
                        renderDeepyMessage(msg.content)
                      )
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-2.5 self-start rounded-[8px] border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2.5 text-xs text-[var(--text-muted)]"
              >
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  <span className="deepy-dot h-1.5 w-1.5 rounded-full bg-[var(--accent)]" style={{ animationDelay: '0ms' }} />
                  <span className="deepy-dot h-1.5 w-1.5 rounded-full bg-[var(--accent)]" style={{ animationDelay: '180ms' }} />
                  <span className="deepy-dot h-1.5 w-1.5 rounded-full bg-[var(--accent)]" style={{ animationDelay: '360ms' }} />
                </span>
                <span>{THINKING_PHRASES[thinkingIdx]}</span>
              </div>
            )}

            {error && <ErrorState title="Gagal memproses" message={error} />}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="border-t border-[var(--border)] p-3"
          >
            <div className="flex items-stretch gap-2">
              <textarea
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.altKey) {
                    e.preventDefault();
                    const el = e.currentTarget;
                    const start = el.selectionStart ?? inputText.length;
                    const end = el.selectionEnd ?? inputText.length;
                    const nextVal = `${inputText.slice(0, start)}\n${inputText.slice(end)}`;
                    setInputText(nextVal);
                    requestAnimationFrame(() => {
                      el.selectionStart = el.selectionEnd = start + 1;
                    });
                    return;
                  }
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder={`Tanya soal "${context.lessonTitle}"...`}
                aria-label="Pertanyaan untuk Deepy"
                className="h-[46px] flex-1 resize-none rounded-[6px] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm leading-[24px] text-[var(--text)]"
              />
              <Button
                variant="primary"
                size="md"
                type="submit"
                disabled={loading || !inputText.trim()}
                aria-label="Kirim pesan"
                className="h-[46px] w-[46px] shrink-0 p-0"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
            <p className="mt-1.5 pl-[13px] text-[11px] text-[var(--text-muted)]">
              Enter untuk kirim, Alt+Enter untuk baris baru.
            </p>
          </form>
        </>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onMouseDown={() => onToggleOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Single responsive chatbot panel: drag-resizable docked push-drawer on desktop, floating card on mobile */}
      <aside
        aria-label="Deepy asisten modul"
        aria-hidden={!open}
        {...(!open ? { inert: true } : {})}
        style={{ '--chat-w': `${panelWidth}px` } as React.CSSProperties}
        className={`fixed right-3 bottom-3 z-50 overflow-hidden rounded-[10px] border border-[var(--border)] bg-[var(--surface)] shadow-xl lg:sticky lg:top-[72px] lg:right-auto lg:bottom-auto lg:z-30 lg:h-[calc(100vh-72px)] lg:shrink-0 lg:self-start lg:rounded-none lg:border-y-0 lg:border-r-0 lg:shadow-none ${
          isResizing ? 'transition-none' : 'transition-[width,opacity,transform] duration-300 ease-in-out'
        } ${
          open
            ? 'h-[min(82vh,600px)] w-[min(92vw,400px)] translate-y-0 opacity-100 lg:w-[var(--chat-w)] lg:border-l'
            : 'pointer-events-none h-0 w-0 translate-y-4 border-0 opacity-0 lg:h-[calc(100vh-72px)] lg:w-0 lg:translate-y-0 lg:border-l-0'
        }`}
      >
        {/* Drag-to-resize handle on left edge (desktop only) */}
        {open && (
          <div
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-label="Geser untuk mengubah lebar panel chatbot"
            aria-valuemin={MIN_PANEL_WIDTH}
            aria-valuemax={MAX_PANEL_WIDTH}
            aria-valuenow={panelWidth}
            title="Geser kiri atau kanan untuk mengubah lebar"
            onPointerDown={(e) => {
              e.preventDefault();
              setIsResizing(true);
            }}
            onKeyDown={handleResizeKeyDown}
            className="group absolute top-0 left-0 z-10 hidden h-full w-2.5 cursor-col-resize items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--accent)] lg:flex"
          >
            <span
              className={`h-14 w-1 rounded-full transition-colors ${
                isResizing
                  ? 'bg-[var(--accent)]'
                  : 'bg-transparent group-hover:bg-[var(--accent)]/60'
              }`}
            />
          </div>
        )}

        <div className="h-full w-full min-w-0">{panelBody}</div>
      </aside>

      {/* Floating Trigger Button (bottom-right) */}
      {!open && (
        <button
          type="button"
          onClick={() => onToggleOpen(true)}
          aria-label="Buka Deepy"
          className="fixed right-5 bottom-5 z-40 inline-flex min-h-[52px] items-center gap-2 rounded-[10px] border border-[var(--accent)] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--on-accent)] shadow-md transition-colors hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
          <span>Deepy</span>
        </button>
      )}
    </>
  );
}
