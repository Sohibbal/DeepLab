import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type ThemeMode = 'light' | 'dark';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  projectorMode: boolean;
  toggleProjectorMode: () => void;
  glossaryOpen: boolean;
  setGlossaryOpen: (open: boolean) => void;
  completedTopics: string[];
  toggleTopicCompleted: (topicId: string) => void;
}

const STORAGE_THEME = 'deeplab_theme';
const STORAGE_PROJECTOR = 'deeplab_projector';
const STORAGE_PROGRESS = 'deeplab_progress';

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Abaikan jika penyimpanan lokal tidak tersedia (mis. mode privat ketat)
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = safeGet(STORAGE_THEME);
    return saved === 'light' ? 'light' : 'dark';
  });

  const [projectorMode, setProjectorMode] = useState<boolean>(() => {
    return safeGet(STORAGE_PROJECTOR) === '1';
  });

  const [glossaryOpen, setGlossaryOpen] = useState(false);

  const [completedTopics, setCompletedTopics] = useState<string[]>(() => {
    const raw = safeGet(STORAGE_PROGRESS);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    safeSet(STORAGE_THEME, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('projector-mode', projectorMode);
    safeSet(STORAGE_PROJECTOR, projectorMode ? '1' : '0');
  }, [projectorMode]);

  useEffect(() => {
    safeSet(STORAGE_PROGRESS, JSON.stringify(completedTopics));
  }, [completedTopics]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlossaryOpen((prev) => !prev);
      } else if (
        e.key === '/' &&
        !glossaryOpen &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        setGlossaryOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [glossaryOpen]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const toggleProjectorMode = useCallback(() => {
    setProjectorMode((prev) => !prev);
  }, []);

  const toggleTopicCompleted = useCallback((topicId: string) => {
    setCompletedTopics((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId],
    );
  }, []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      projectorMode,
      toggleProjectorMode,
      glossaryOpen,
      setGlossaryOpen,
      completedTopics,
      toggleTopicCompleted,
    }),
    [theme, toggleTheme, projectorMode, toggleProjectorMode, glossaryOpen, completedTopics, toggleTopicCompleted],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
}
