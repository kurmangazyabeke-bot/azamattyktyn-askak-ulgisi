import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
  type RenderTask,
} from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { bookMetadata, getSectionByPage } from '../data/bookData';
import { TRANSLATIONS } from '../i18n/translations';
import { assetUrl } from '../utils/assetUrl';
import type { ReaderTheme, UiLanguage } from '../types/book';

GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

// Cache PDFDocumentProxy across component remounts so switching Text <-> PDF is instant
let cachedPdfPromise: Promise<PDFDocumentProxy> | null = null;

function loadBookPdf(): Promise<PDFDocumentProxy> {
  if (!cachedPdfPromise) {
    cachedPdfPromise = getDocument({ url: assetUrl('/book.pdf') }).promise.catch((err) => {
      cachedPdfPromise = null;
      throw err;
    });
  }
  return cachedPdfPromise;
}

interface PdfPageViewerProps {
  pageNumber: number;
  onChangePage: (newPage: number) => void;
  onSwitchToText: (pdfPage: number) => void;
  lang: UiLanguage;
  theme: ReaderTheme;
}

export const PdfPageViewer: React.FC<PdfPageViewerProps> = ({
  pageNumber,
  onChangePage,
  onSwitchToText,
  lang,
  theme,
}) => {
  const t = TRANSLATIONS[lang];
  const totalPages = bookMetadata.totalPages;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [loadingDoc, setLoadingDoc] = useState<boolean>(true);
  const [renderingPage, setRenderingPage] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(1.0);
  const [pageInput, setPageInput] = useState<string>(String(pageNumber));
  const [containerWidth, setContainerWidth] = useState<number>(760);
  const prevPageRef = useRef<number>(pageNumber);
  const [flipAnim, setFlipAnim] = useState<'next' | 'prev' | 'none'>('none');
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const isNight = theme === 'dark';

  useEffect(() => {
    setPageInput(String(pageNumber));
    if (pageNumber > prevPageRef.current) {
      setFlipAnim('next');
    } else if (pageNumber < prevPageRef.current) {
      setFlipAnim('prev');
    }
    prevPageRef.current = pageNumber;
  }, [pageNumber]);

  // Observe container width so 100% zoom cleanly fits the reading column
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      setContainerWidth(Math.max(260, Math.min(820, el.clientWidth - 28)));
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Load PDF document once
  useEffect(() => {
    let cancelled = false;
    setLoadingDoc(true);
    setError(null);

    loadBookPdf()
      .then((doc) => {
        if (!cancelled) {
          setPdfDoc(doc);
          setLoadingDoc(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(t.pdfError);
          setLoadingDoc(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [t.pdfError]);

  // Render active PDF page onto HiDPI canvas
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;

    const renderPage = async () => {
      setRenderingPage(true);
      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
          renderTaskRef.current = null;
        }

        const safePage = Math.min(pdfDoc.numPages, Math.max(1, pageNumber));
        const page = await pdfDoc.getPage(safePage);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const fitScale = containerWidth / baseViewport.width;
        const effectiveScale = fitScale * zoom;
        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

        const viewport = page.getViewport({ scale: effectiveScale });
        const outputViewport = page.getViewport({ scale: effectiveScale * dpr });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(outputViewport.width);
        canvas.height = Math.floor(outputViewport.height);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const task = page.render({
          canvasContext: ctx,
          viewport: outputViewport,
          canvas,
        });
        renderTaskRef.current = task;
        await task.promise;
        if (!cancelled) {
          setRenderingPage(false);
        }
      } catch (err: unknown) {
        const isCancel =
          err instanceof Error && err.name === 'RenderingCancelledException';
        if (!cancelled && !isCancel) {
          setRenderingPage(false);
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [pdfDoc, pageNumber, zoom, containerWidth]);

  // Keyboard navigation in PDF mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft' && pageNumber > 1) {
        e.preventDefault();
        onChangePage(pageNumber - 1);
      } else if (e.key === 'ArrowRight' && pageNumber < totalPages) {
        e.preventDefault();
        onChangePage(pageNumber + 1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom((z) => Math.min(2.5, Number((z + 0.2).toFixed(2))));
      } else if (e.key === '-') {
        e.preventDefault();
        setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pageNumber, totalPages, onChangePage]);

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(pageInput, 10);
    if (!Number.isNaN(num)) {
      const clamped = Math.min(totalPages, Math.max(1, num));
      onChangePage(clamped);
      setPageInput(String(clamped));
    } else {
      setPageInput(String(pageNumber));
    }
  };

  const handlePdfTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1 || zoom > 1.05) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handlePdfTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1 || zoom > 1.05)
      return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0 && pageNumber < totalPages) onChangePage(pageNumber + 1);
      else if (dx > 0 && pageNumber > 1) onChangePage(pageNumber - 1);
    }
  };

  const activeSection = getSectionByPage(pageNumber);

  return (
    <div ref={containerRef} className="mx-auto max-w-5xl px-3 py-6 sm:px-6">
      {/* PDF Controls Bar */}
      <div
        className={`mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 shadow-sm ${
          isNight
            ? 'border-white/15 bg-[#1E314A] text-[#FAF8F5]'
            : 'border-[#16263B]/12 bg-white text-[#16263B]'
        }`}
      >
        {/* Page Navigation */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => onChangePage(pageNumber - 1)}
            aria-label={t.pdfPrevPage}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-35 ${
              isNight
                ? 'border-white/15 hover:border-[#C59B27]'
                : 'border-[#16263B]/15 hover:border-[#C59B27]'
            }`}
          >
            <ChevronLeft className="h-4 w-4 text-[#C59B27]" />
            <span className="hidden sm:inline">{t.pdfPrevPage}</span>
          </button>

          <form onSubmit={handlePageSubmit} className="flex items-center gap-1.5 text-xs">
            <input
              type="text"
              inputMode="numeric"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value.replace(/[^\d]/g, ''))}
              onBlur={handlePageSubmit}
              aria-label={t.pdfPageBadge}
              className={`w-12 rounded-lg border px-2 py-1.5 text-center font-bold outline-none focus:border-[#C59B27] ${
                isNight
                  ? 'border-white/20 bg-[#16263B] text-white'
                  : 'border-[#16263B]/20 bg-[#FAF8F5] text-[#16263B]'
              }`}
            />
            <span className={isNight ? 'text-white/60' : 'text-[#16263B]/60'}>
              / {totalPages}
            </span>
          </form>

          <button
            type="button"
            disabled={pageNumber >= totalPages}
            onClick={() => onChangePage(pageNumber + 1)}
            aria-label={t.pdfNextPage}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-35 ${
              isNight
                ? 'border-white/15 hover:border-[#C59B27]'
                : 'border-[#16263B]/15 hover:border-[#C59B27]'
            }`}
          >
            <span className="hidden sm:inline">{t.pdfNextPage}</span>
            <ChevronRight className="h-4 w-4 text-[#C59B27]" />
          </button>
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(2))))}
            aria-label={t.pdfZoomOut}
            className={`rounded-lg border p-1.5 transition-colors ${
              isNight
                ? 'border-white/15 hover:border-[#C59B27]'
                : 'border-[#16263B]/15 hover:border-[#C59B27]'
            }`}
          >
            <ZoomOut className="h-4 w-4" />
          </button>

          <span className="w-12 text-center text-xs font-bold">
            {Math.round(zoom * 100)}%
          </span>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.2).toFixed(2))))}
            aria-label={t.pdfZoomIn}
            className={`rounded-lg border p-1.5 transition-colors ${
              isNight
                ? 'border-white/15 hover:border-[#C59B27]'
                : 'border-[#16263B]/15 hover:border-[#C59B27]'
            }`}
          >
            <ZoomIn className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setZoom(1.0)}
            title={t.pdfResetZoom}
            className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
              isNight
                ? 'border-white/15 hover:border-[#C59B27]'
                : 'border-[#16263B]/15 hover:border-[#C59B27]'
            }`}
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Quick Sync Switch to Text Mode on Same Page */}
        <button
          type="button"
          onClick={() => onSwitchToText(pageNumber)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#16263B] px-3 py-1.5 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#223754]"
        >
          <BookOpen className="h-3.5 w-3.5 text-[#C59B27]" />
          <span>{t.backToTextOnPage}</span>
        </button>
      </div>

      {/* Section subtitle indicator */}
      <div className="mb-3 flex items-center justify-between px-1 text-xs">
        <span className={isNight ? 'text-white/65' : 'text-[#16263B]/65'}>
          {activeSection.title}
        </span>
        <span className="font-semibold text-[#C59B27]">
          [{pageNumber}-бет]
        </span>
      </div>

      {/* PDF Canvas Viewport with Touch Swipe */}
      <div
        onTouchStart={handlePdfTouchStart}
        onTouchEnd={handlePdfTouchEnd}
        className={`relative flex min-h-[60vh] items-start justify-center overflow-x-auto rounded-2xl border p-2 sm:p-6 ${
          isNight
            ? 'border-white/10 bg-[#0E1928]/80'
            : 'border-[#16263B]/10 bg-[#ECE7DD]/70'
        }`}
      >
        {(loadingDoc || renderingPage) && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/5 backdrop-blur-[1px]">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#16263B] px-4 py-2 text-xs font-semibold text-[#FAF8F5] shadow-lg">
              <Loader2 className="h-4 w-4 animate-spin text-[#C59B27]" />
              <span>{t.pdfLoading}</span>
            </div>
          </div>
        )}

        {error ? (
          <div className="py-16 text-center text-sm text-red-600">{error}</div>
        ) : (
          <div
            key={`pdf-frame-${pageNumber}`}
            className={
              flipAnim === 'next'
                ? 'animate-page-next'
                : flipAnim === 'prev'
                ? 'animate-page-prev'
                : 'animate-mode-reveal'
            }
          >
            <canvas
              ref={canvasRef}
              className="rounded-sm bg-white shadow-book"
            />
          </div>
        )}
      </div>

      {/* Bottom Quick Page Stepper */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={pageNumber <= 1}
          onClick={() => {
            onChangePage(pageNumber - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-35 ${
            isNight
              ? 'border-white/15 bg-[#1E314A] hover:border-[#C59B27]'
              : 'border-[#16263B]/15 bg-white hover:border-[#C59B27]'
          }`}
        >
          <ChevronLeft className="h-4 w-4 text-[#C59B27]" />
          <span>{t.pdfPrevPage}</span>
        </button>

        <span className="text-xs font-semibold text-[#C59B27]">
          {pageNumber} / {totalPages}
        </span>

        <button
          type="button"
          disabled={pageNumber >= totalPages}
          onClick={() => {
            onChangePage(pageNumber + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-35 ${
            isNight
              ? 'border-white/15 bg-[#1E314A] hover:border-[#C59B27]'
              : 'border-[#16263B]/15 bg-white hover:border-[#C59B27]'
          }`}
        >
          <span>{t.pdfNextPage}</span>
          <ChevronRight className="h-4 w-4 text-[#C59B27]" />
        </button>
      </div>
    </div>
  );
};
