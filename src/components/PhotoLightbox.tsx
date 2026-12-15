import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileImage,
  FileText,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { getLocalizedArchiveCaption } from '../data/bookTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import type { BookImageItem, UiLanguage } from '../types/book';

interface PhotoLightboxProps {
  images: BookImageItem[];
  currentIndex: number;
  lang: UiLanguage;
  initialShowOriginalPage?: boolean;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
  onOpenInPdf?: (pdfPage: number) => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  images,
  currentIndex,
  lang,
  initialShowOriginalPage = false,
  onClose,
  onNavigate,
  onOpenInPdf,
}) => {
  const t = TRANSLATIONS[lang];
  const [showOriginalPage, setShowOriginalPage] = useState(
    initialShowOriginalPage
  );
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const item = images[currentIndex];

  useEffect(() => {
    setShowOriginalPage(initialShowOriginalPage);
  }, [currentIndex, initialShowOriginalPage]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onNavigate(currentIndex - 1);
      }
      if (e.key === 'ArrowRight' && currentIndex < images.length - 1) {
        onNavigate(currentIndex + 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [currentIndex, images.length, onClose, onNavigate]);

  if (!item) return null;

  const imgSrc = showOriginalPage ? item.pageRenderPath : item.path;
  const localizedCaption =
    item.category === 'archive'
      ? getLocalizedArchiveCaption(item.id, item.caption, lang)
      : item.caption;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#0E1928]/95 text-[#FAF8F5] backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 text-xs sm:text-sm">
          <span className="rounded-full border border-[#C59B27]/50 bg-[#C59B27]/15 px-2.5 py-0.5 font-semibold text-[#D9B650]">
            {lang === 'kk'
              ? `${item.pdfPage}-бет`
              : lang === 'ru'
              ? `Стр. ${item.pdfPage}`
              : `Page ${item.pdfPage}`}
          </span>
          <span className="text-white/60">
            {currentIndex + 1} / {images.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {onOpenInPdf && (
            <button
              type="button"
              onClick={() => {
                const targetPage = item.pdfPage;
                onClose();
                onOpenInPdf(targetPage);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C59B27] px-3 py-1.5 text-xs font-semibold text-[#16263B] shadow-sm transition-colors hover:bg-[#D9B650]"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{t.openPageInPdfReaderBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowOriginalPage((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-white/20"
          >
            {showOriginalPage ? (
              <>
                <ImageIcon className="h-3.5 w-3.5 text-[#C59B27]" />
                <span>{t.viewExtractedPhoto}</span>
              </>
            ) : (
              <>
                <FileImage className="h-3.5 w-3.5 text-[#C59B27]" />
                <span>{t.viewOriginalPage}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="rounded-lg border border-white/15 p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Image Area with Touch Swipe */}
      <div
        onTouchStart={(e) => {
          if (e.touches.length === 1) {
            touchStartRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current || e.changedTouches.length !== 1) return;
          const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
          const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            if (dx < 0 && currentIndex < images.length - 1) {
              onNavigate(currentIndex + 1);
            } else if (dx > 0 && currentIndex > 0) {
              onNavigate(currentIndex - 1);
            }
          }
        }}
        className="relative flex flex-1 items-center justify-center overflow-hidden p-3 sm:p-8"
      >
        {currentIndex > 0 && (
          <button
            type="button"
            onClick={() => onNavigate(currentIndex - 1)}
            aria-label={t.prevPhoto}
            className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#16263B]/80 text-white transition-all hover:border-[#C59B27] hover:bg-[#16263B] sm:left-6"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <img
          src={imgSrc}
          alt={item.caption}
          className="max-h-[72vh] max-w-full rounded-md object-contain shadow-2xl"
        />

        {currentIndex < images.length - 1 && (
          <button
            type="button"
            onClick={() => onNavigate(currentIndex + 1)}
            aria-label={t.nextPhoto}
            className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#16263B]/80 text-white transition-all hover:border-[#C59B27] hover:bg-[#16263B] sm:right-6"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Caption Footer */}
      <div className="border-t border-white/10 bg-[#0E1928]/80 px-4 py-4 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-serif text-sm leading-relaxed text-[#FAF8F5] sm:text-base">
            {localizedCaption}
          </p>
          <p className="mt-1 text-xs text-white/45">
            {item.width} × {item.height} px • {t.pdfPageBadge}: {item.pdfPage}
          </p>
        </div>
      </div>
    </div>
  );
};
