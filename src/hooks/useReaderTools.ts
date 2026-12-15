import { useCallback, useState } from 'react';
import { bookMetadata } from '../data/bookData';
import type {
  BookmarkItem,
  QuoteItem,
  ReaderBackupData,
  ReaderSettings,
  ReadingProgress,
} from '../types/book';

const SETTINGS_KEY = 'azamattyk_reader_settings_v1';
const BOOKMARKS_KEY = 'azamattyk_bookmarks_v1';
const QUOTES_KEY = 'azamattyk_quotes_v1';

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  theme: 'light',
  fontSize: 18,
  lineHeight: 1.8,
  columnWidth: 'medium',
  showPageMarkers: true,
};

function readSettings(): ReaderSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_READER_SETTINGS;
    const p = JSON.parse(raw) as Partial<ReaderSettings>;
    return {
      theme:
        p.theme === 'light' || p.theme === 'sepia' || p.theme === 'dark'
          ? p.theme
          : DEFAULT_READER_SETTINGS.theme,
      fontSize:
        typeof p.fontSize === 'number' && p.fontSize >= 14 && p.fontSize <= 24
          ? p.fontSize
          : DEFAULT_READER_SETTINGS.fontSize,
      lineHeight:
        typeof p.lineHeight === 'number' && p.lineHeight >= 1.4 && p.lineHeight <= 2.3
          ? p.lineHeight
          : DEFAULT_READER_SETTINGS.lineHeight,
      columnWidth:
        p.columnWidth === 'narrow' ||
        p.columnWidth === 'medium' ||
        p.columnWidth === 'wide'
          ? p.columnWidth
          : DEFAULT_READER_SETTINGS.columnWidth,
      showPageMarkers:
        typeof p.showPageMarkers === 'boolean'
          ? p.showPageMarkers
          : DEFAULT_READER_SETTINGS.showPageMarkers,
    };
  } catch {
    return DEFAULT_READER_SETTINGS;
  }
}

function readArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function useReaderTools() {
  const [settings, setSettings] = useState<ReaderSettings>(() => readSettings());
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() =>
    readArray<BookmarkItem>(BOOKMARKS_KEY)
  );
  const [quotes, setQuotes] = useState<QuoteItem[]>(() =>
    readArray<QuoteItem>(QUOTES_KEY)
  );

  const updateSettings = useCallback((patch: Partial<ReaderSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const addBookmark = useCallback(
    (item: Omit<BookmarkItem, 'id' | 'createdAt'>) => {
      const created: BookmarkItem = {
        ...item,
        id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
      };
      setBookmarks((prev) => {
        const next = [created, ...prev];
        try {
          window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      return created;
    },
    []
  );

  const removeBookmark = useCallback((id: string) => {
    setBookmarks((prev) => {
      const next = prev.filter((b) => b.id !== id);
      try {
        window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const addQuote = useCallback((item: Omit<QuoteItem, 'id' | 'createdAt'>) => {
    const created: QuoteItem = {
      ...item,
      id: `qt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    };
    setQuotes((prev) => {
      const next = [created, ...prev];
      try {
        window.localStorage.setItem(QUOTES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    return created;
  }, []);

  const removeQuote = useCallback((id: string) => {
    setQuotes((prev) => {
      const next = prev.filter((q) => q.id !== id);
      try {
        window.localStorage.setItem(QUOTES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const exportBackupJson = useCallback(
    (currentProgress: ReadingProgress | null) => {
      const payload: ReaderBackupData = {
        version: 1,
        bookTitle: bookMetadata.title,
        exportedAt: new Date().toISOString(),
        readingProgress: currentProgress,
        readerSettings: settings,
        bookmarks,
        quotes,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'progress.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    [settings, bookmarks, quotes]
  );

  const importBackupData = useCallback(
    (rawText: string): { ok: true; data: ReaderBackupData } | { ok: false } => {
      try {
        const parsed = JSON.parse(rawText) as Partial<ReaderBackupData>;
        if (!parsed || typeof parsed !== 'object') return { ok: false };
        if (
          !Array.isArray(parsed.bookmarks) &&
          !Array.isArray(parsed.quotes) &&
          !parsed.readingProgress
        ) {
          return { ok: false };
        }

        const nextSettings: ReaderSettings = parsed.readerSettings
          ? {
              ...DEFAULT_READER_SETTINGS,
              ...parsed.readerSettings,
            }
          : settings;

        const nextBookmarks = Array.isArray(parsed.bookmarks)
          ? parsed.bookmarks
          : bookmarks;
        const nextQuotes = Array.isArray(parsed.quotes) ? parsed.quotes : quotes;

        setSettings(nextSettings);
        setBookmarks(nextBookmarks);
        setQuotes(nextQuotes);

        try {
          window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(nextSettings));
          window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(nextBookmarks));
          window.localStorage.setItem(QUOTES_KEY, JSON.stringify(nextQuotes));
        } catch {
          // ignore
        }

        return {
          ok: true,
          data: {
            version: 1,
            bookTitle: parsed.bookTitle ?? bookMetadata.title,
            exportedAt: parsed.exportedAt ?? new Date().toISOString(),
            readingProgress: parsed.readingProgress ?? null,
            readerSettings: nextSettings,
            bookmarks: nextBookmarks,
            quotes: nextQuotes,
          },
        };
      } catch {
        return { ok: false };
      }
    },
    [settings, bookmarks, quotes]
  );

  return {
    settings,
    updateSettings,
    bookmarks,
    addBookmark,
    removeBookmark,
    quotes,
    addQuote,
    removeQuote,
    exportBackupJson,
    importBackupData,
  };
}
