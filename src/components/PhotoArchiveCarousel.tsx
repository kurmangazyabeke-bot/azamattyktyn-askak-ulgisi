import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  FileImage,
  FileText,
  ZoomIn,
} from 'lucide-react';
import { getLocalizedArchiveCaption } from '../data/bookTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import type { BookImageItem, UiLanguage } from '../types/book';

interface PhotoArchiveCarouselProps {
  images: BookImageItem[];
  lang: UiLanguage;
  onOpenLightbox: (image: BookImageItem, openOriginalPage?: boolean) => void;
  onOpenPageInPdf: (pdfPage: number) => void;
}

/**
 * Extracts a concise year or era tag from the authentic Kazakh caption (strictly from PDF text).
 */
function extractYearTag(caption: string): string | null {
  const rangeMatch = caption.match(/\b(19|20)\d{2}[–-](19|20)\d{2}\b/);
  if (rangeMatch) return rangeMatch[0];
  const singleMatch = caption.match(/\b(19|20)\d{2}\b/);
  return singleMatch ? `${singleMatch[0]} ж.` : null;
}

export const PhotoArchiveCarousel: React.FC<PhotoArchiveCarouselProps> = ({
  images,
  lang,
  onOpenLightbox,
  onOpenPageInPdf,
}) => {
  const t = TRANSLATIONS[lang];
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const isLoopable = images.length >= 3;
  // Duplicate cards for seamless infinite leftward drift
  const displayItems = useMemo(
    () => (isLoopable ? [...images, ...images] : images),
    [images, isLoopable]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const pausedByProximityRef = useRef<boolean>(false);
  const manualPauseUntilRef = useRef<number>(0);
  const velocityRef = useRef<number>(1); // 1 = full drift, 0 = paused (smooth easing)

  const updateActiveDot = useCallback(() => {
    const el = trackRef.current;
    if (!el || images.length === 0) return;
    const cardStep = 316; // 296px card + 20px gap
    const rawIdx = Math.round(el.scrollLeft / cardStep);
    setActiveIndex(((rawIdx % images.length) + images.length) % images.length);
  }, [images.length]);

  // Pause smoothly when cursor approaches within 55px of the carousel
  useEffect(() => {
    const PROXIMITY_PX = 55;

    const handleMouseMove = (e: MouseEvent) => {
      const box = wrapperRef.current?.getBoundingClientRect();
      if (!box) return;
      const nearX =
        e.clientX >= box.left - PROXIMITY_PX &&
        e.clientX <= box.right + PROXIMITY_PX;
      const nearY =
        e.clientY >= box.top - PROXIMITY_PX &&
        e.clientY <= box.bottom + PROXIMITY_PX;
      pausedByProximityRef.current = nearX && nearY;
    };

    const handleMouseLeaveWindow = () => {
      pausedByProximityRef.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeaveWindow);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeaveWindow);
    };
  }, []);

  // Slow continuous leftward drift via requestAnimationFrame with smooth proximity deceleration
  useEffect(() => {
    if (!isLoopable) return;
    let rafId = 0;
    let lastTime = performance.now();
    const DRIFT_PX_PER_SEC = 34;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const el = trackRef.current;
      if (el) {
        const shouldPause =
          pausedByProximityRef.current || now < manualPauseUntilRef.current;
        const targetVel = shouldPause ? 0 : 1;
        // Smooth ease into/out of pause
        velocityRef.current += (targetVel - velocityRef.current) * Math.min(1, dt * 8);

        if (velocityRef.current > 0.01) {
          el.scrollLeft += DRIFT_PX_PER_SEC * velocityRef.current * dt;
          const halfWidth = el.scrollWidth / 2;
          if (halfWidth > 0 && el.scrollLeft >= halfWidth) {
            el.scrollLeft -= halfWidth;
          }
          updateActiveDot();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isLoopable, updateActiveDot]);

  const scrollByCards = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    manualPauseUntilRef.current = performance.now() + 900;
    const step = 316;
    if (isLoopable && direction === 'prev' && el.scrollLeft < step) {
      el.scrollLeft += el.scrollWidth / 2;
    }
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const scrollToIndex = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    manualPauseUntilRef.current = performance.now() + 900;
    const cardStep = 316;
    el.scrollTo({
      left: idx * cardStep,
      behavior: 'smooth',
    });
    setActiveIndex(idx);
  };

  return (
    <div ref={wrapperRef} className="relative py-2">
      {/* Frameless floating Left Circular Arrow Button (hidden on small phones where touch swipe is used) */}
      <button
        type="button"
        onClick={() => scrollByCards('prev')}
        aria-label={t.prevPhoto}
        className="absolute left-1 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#16263B]/10 bg-white/95 text-[#16263B] shadow-lg backdrop-blur-sm transition-all hover:scale-105 hover:border-[#C59B27] hover:text-[#9E7A19] sm:left-2 sm:flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Frameless floating Right Circular Arrow Button */}
      <button
        type="button"
        onClick={() => scrollByCards('next')}
        aria-label={t.nextPhoto}
        className="absolute right-1 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#16263B]/10 bg-white/95 text-[#16263B] shadow-lg backdrop-blur-sm transition-all hover:scale-105 hover:border-[#C59B27] hover:text-[#9E7A19] sm:right-2 sm:flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Borderless Horizontal 3D Perspective Card Track (soft alpha edge fade, zero box frame) */}
      <div
        ref={trackRef}
        onScroll={updateActiveDot}
        onTouchStart={() => {
          manualPauseUntilRef.current = performance.now() + 60000;
        }}
        onTouchEnd={() => {
          manualPauseUntilRef.current = performance.now() + 2600;
        }}
        style={{
          perspective: '1400px',
          scrollbarWidth: 'none',
          maskImage:
            'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)',
        }}
        className="flex gap-4 overflow-x-auto px-4 py-5 sm:gap-5 sm:px-14 sm:py-6 [&::-webkit-scrollbar]:hidden"
      >
        {displayItems.map((photo, idx) => {
          const originalIdx = idx % images.length;
          const yearTag = extractYearTag(photo.caption);
          const caption = getLocalizedArchiveCaption(photo.id, photo.caption, lang);

          return (
            <article
              key={`${photo.id}-${idx}`}
              className="group relative flex w-[258px] shrink-0 flex-col overflow-hidden rounded-[24px] border border-[#16263B]/8 bg-white shadow-[0_18px_40px_-14px_rgba(22,38,59,0.16)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C59B27]/50 hover:shadow-[0_24px_48px_-12px_rgba(22,38,59,0.24)] sm:w-[296px] sm:rounded-[26px]"
            >
              {/* Upper Visual Area with Top Floating Header Pill */}
              <div
                onClick={() => onOpenLightbox(photo, false)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    onOpenLightbox(photo, false);
                  }
                }}
                className="relative h-[220px] w-full cursor-zoom-in overflow-hidden bg-gradient-to-b from-[#EDE6D8] to-[#F7F4EE]"
              >
                <img
                  src={photo.path}
                  alt={caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0E1928]/65 via-[#0E1928]/25 to-transparent" />

                <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/95 text-[#C59B27] shadow-sm">
                      <Camera className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate text-xs font-bold tracking-wide text-white drop-shadow-sm">
                      {yearTag ?? `#${originalIdx + 1}`}
                    </span>
                  </div>

                  <span className="shrink-0 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#16263B] shadow-sm">
                    {lang === 'kk'
                      ? `${photo.pdfPage}-бет`
                      : lang === 'ru'
                      ? `Стр. ${photo.pdfPage}`
                      : `p. ${photo.pdfPage}`}
                  </span>
                </div>
              </div>

              {/* Lower White Card Body: Caption + Pill Action Rows */}
              <div className="flex flex-1 flex-col justify-between p-4">
                <p className="line-clamp-3 font-serif text-[13.5px] leading-relaxed text-[#16263B]/90">
                  {caption}
                </p>

                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(photo, false)}
                    className="flex w-full items-center justify-between rounded-xl border border-[#16263B]/8 bg-[#FAF8F5] px-3 py-2 text-left text-xs font-semibold text-[#16263B] transition-all hover:border-[#C59B27]/60 hover:bg-[#F3EFE8]"
                  >
                    <span className="flex items-center gap-2">
                      <ZoomIn className="h-3.5 w-3.5 text-[#C59B27]" />
                      <span>
                        {lang === 'kk'
                          ? 'Толық өлшемде ашу'
                          : lang === 'ru'
                          ? 'Открыть крупно'
                          : 'View Full Size'}
                      </span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-[#16263B]/40" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenPageInPdf(photo.pdfPage)}
                    className="flex w-full items-center justify-between rounded-xl border border-[#16263B]/8 bg-[#FAF8F5] px-3 py-2 text-left text-xs font-semibold text-[#16263B] transition-all hover:border-[#C59B27]/60 hover:bg-[#F3EFE8]"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5 text-[#C59B27]" />
                      <span>{t.openPageInPdfReaderBtn}</span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-[#16263B]/40" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenLightbox(photo, true)}
                    className="flex w-full items-center justify-between rounded-xl border border-[#16263B]/8 bg-[#FAF8F5] px-3 py-2 text-left text-xs font-semibold text-[#16263B] transition-all hover:border-[#C59B27]/60 hover:bg-[#F3EFE8]"
                  >
                    <span className="flex items-center gap-2">
                      <FileImage className="h-3.5 w-3.5 text-[#C59B27]" />
                      <span>{t.viewOriginalPage}</span>
                    </span>
                    <ChevronRight className="h-3.5 w-3.5 text-[#16263B]/40" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom Page Dots Indicator */}
      {images.length > 1 && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-1.5 px-4">
          {images.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => scrollToIndex(idx)}
              title={`${photo.pdfPage}-бет`}
              className={`h-2 rounded-full transition-all ${
                idx === activeIndex
                  ? 'w-7 bg-[#C59B27]'
                  : 'w-2 bg-[#16263B]/20 hover:bg-[#16263B]/45'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};
