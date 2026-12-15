import { useCallback, useEffect, useState } from 'react';
import { bookMetadata, getMemoirByPage, getSectionByPage } from '../data/bookData';
import type { ReaderViewMode, ReadingProgress } from '../types/book';

const STORAGE_KEY = 'azamattyk_reading_progress_v1';

export interface SaveProgressPayload {
  pdfPage: number;
  sectionId?: string;
  memoirId?: string | null;
  paragraphId?: string | null;
  scrollY?: number;
  viewMode?: ReaderViewMode;
}

export function readStoredProgress(): ReadingProgress | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ReadingProgress>;
    if (
      typeof parsed.sectionId === 'string' &&
      typeof parsed.pdfPage === 'number' &&
      parsed.pdfPage >= 1 &&
      parsed.pdfPage <= bookMetadata.totalPages
    ) {
      const percent = Math.min(
        100,
        Math.max(1, Math.round((parsed.pdfPage / bookMetadata.totalPages) * 100))
      );
      return {
        sectionId: parsed.sectionId,
        pdfPage: parsed.pdfPage,
        percent,
        memoirId: parsed.memoirId ?? null,
        paragraphId: typeof parsed.paragraphId === 'string' ? parsed.paragraphId : null,
        scrollY: typeof parsed.scrollY === 'number' && parsed.scrollY >= 0 ? parsed.scrollY : 0,
        viewMode: parsed.viewMode === 'pdf' ? 'pdf' : 'text',
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function useReadingProgress() {
  const [progress, setProgress] = useState<ReadingProgress | null>(() =>
    readStoredProgress()
  );

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setProgress(readStoredProgress());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const saveProgress = useCallback((payload: SaveProgressPayload) => {
    const clampedPage = Math.min(
      bookMetadata.totalPages,
      Math.max(1, Math.round(payload.pdfPage))
    );
    const sec = getSectionByPage(clampedPage);
    const sectionId = payload.sectionId ?? sec.id;
    const memoir =
      payload.memoirId !== undefined
        ? payload.memoirId
        : getMemoirByPage(clampedPage)?.id ?? null;

    const percent = Math.min(
      100,
      Math.max(1, Math.round((clampedPage / bookMetadata.totalPages) * 100))
    );

    setProgress((prev) => {
      const next: ReadingProgress = {
        sectionId,
        pdfPage: clampedPage,
        percent,
        memoirId: memoir,
        paragraphId:
          payload.paragraphId !== undefined
            ? payload.paragraphId
            : prev?.sectionId === sectionId
            ? prev?.paragraphId ?? null
            : null,
        scrollY:
          payload.scrollY !== undefined
            ? Math.max(0, Math.round(payload.scrollY))
            : prev?.sectionId === sectionId
            ? prev?.scrollY ?? 0
            : 0,
        viewMode: payload.viewMode ?? prev?.viewMode ?? 'text',
        updatedAt: Date.now(),
      };

      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota / privacy mode errors
      }
      return next;
    });
  }, []);

  const clearProgress = useCallback(() => {
    setProgress(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return { progress, saveProgress, clearProgress };
}
