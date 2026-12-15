import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getLocalizedChapterTitle } from '../data/bookTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import type { BookChapter, UiLanguage } from '../types/book';

interface ChaptersCarouselProps {
  chapters: BookChapter[];
  currentSectionId?: string | null;
  lang: UiLanguage;
  onOpenChapter: (chapterId: string, startPage: number) => void;
}

export const ChaptersCarousel: React.FC<ChaptersCarouselProps> = ({
  chapters,
  currentSectionId,
  lang,
  onOpenChapter,
}) => {
  const t = TRANSLATIONS[lang];
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const isLoopable = chapters.length >= 3;
  const displayItems = useMemo(
    () => (isLoopable ? [...chapters, ...chapters] : chapters),
    [chapters, isLoopable]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const pausedByProximityRef = useRef<boolean>(false);
  const manualPauseUntilRef = useRef<number>(0);
  const velocityRef = useRef<number>(1);

  const CARD_STEP = 340; // 320px card + 20px gap

  const updateActiveDot = useCallback(() => {
    const el = trackRef.current;
    if (!el || chapters.length === 0) return;
    const rawIdx = Math.round(el.scrollLeft / CARD_STEP);
    setActiveIndex(((rawIdx % chapters.length) + chapters.length) % chapters.length);
  }, [chapters.length]);

  // Smoothly pause when mouse cursor approaches within 55px of the carousel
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

  // Continuous slow leftward drift via requestAnimationFrame
  useEffect(() => {
    if (!isLoopable) return;
    let rafId = 0;
    let lastTime = performance.now();
    const DRIFT_PX_PER_SEC = 30;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const el = trackRef.current;
      if (el) {
        const shouldPause =
          pausedByProximityRef.current || now < manualPauseUntilRef.current;
        const targetVel = shouldPause ? 0 : 1;
        velocityRef.current +=
          (targetVel - velocityRef.current) * Math.min(1, dt * 8);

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
    if (isLoopable && direction === 'prev' && el.scrollLeft < CARD_STEP) {
      el.scrollLeft += el.scrollWidth / 2;
    }
    el.scrollBy({
      left: direction === 'next' ? CARD_STEP : -CARD_STEP,
      behavior: 'smooth',
    });
  };

  const scrollToIndex = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    manualPauseUntilRef.current = performance.now() + 900;
    el.scrollTo({
      left: idx * CARD_STEP,
      behavior: 'smooth',
    });
    setActiveIndex(idx);
  };

  return (
    <div ref={wrapperRef} className="relative py-1">
      {/* Floating Left Circular Arrow (hidden on small phones where touch swipe is native) */}
      <button
        type="button"
        onClick={() => scrollByCards('prev')}
        aria-label={t.prevSection}
        className="absolute left-1 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#16263B]/10 bg-white/95 text-[#16263B] shadow-lg backdrop-blur-sm transition-all hover:scale-105 hover:border-[#C59B27] hover:text-[#9E7A19] sm:left-2 sm:flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      {/* Floating Right Circular Arrow */}
      <button
        type="button"
        onClick={() => scrollByCards('next')}
        aria-label={t.nextSection}
        className="absolute right-1 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#16263B]/10 bg-white/95 text-[#16263B] shadow-lg backdrop-blur-sm transition-all hover:scale-105 hover:border-[#C59B27] hover:text-[#9E7A19] sm:right-2 sm:flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Frameless Horizontal Track with Soft Edge Fade & Touch-Pause */}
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
          scrollbarWidth: 'none',
          maskImage:
            'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)',
        }}
        className="flex gap-4 overflow-x-auto px-4 py-4 sm:gap-5 sm:px-14 [&::-webkit-scrollbar]:hidden"
      >
        {displayItems.map((chapter, idx) => {
          const num = (idx % chapters.length) + 1;
          const firstPara =
            chapter.paragraphs.find((b) => b.type === 'paragraph')?.text ?? '';
          const isCurrent = currentSectionId === chapter.id;

          return (
            <button
              key={`${chapter.id}-${idx}`}
              type="button"
              onClick={() => onOpenChapter(chapter.id, chapter.startPage)}
              className={`group flex w-[270px] shrink-0 flex-col justify-between rounded-[22px] border p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#C59B27] hover:shadow-lg sm:w-[320px] sm:p-5 ${
                isCurrent
                  ? 'border-[#C59B27] bg-[#F3EFE8]/90 shadow-md'
                  : 'border-[#16263B]/10 bg-white shadow-[0_14px_32px_-12px_rgba(22,38,59,0.14)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-2xl font-bold text-[#C59B27]">
                    0{num}
                  </span>
                  <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-xs font-medium text-[#16263B]/70 ring-1 ring-[#16263B]/10">
                    {chapter.startPage}–{chapter.endPage} {t.pagesUnit}
                  </span>
                </div>

                <h4 className="mt-2.5 font-display text-xl font-bold leading-snug text-[#16263B] transition-colors group-hover:text-[#9E7A19]">
                  {getLocalizedChapterTitle(chapter.id, chapter.title, lang)}
                </h4>

                {firstPara && (
                  <p className="mt-2 line-clamp-3 font-serif text-[13.5px] leading-relaxed text-[#16263B]/65">
                    {firstPara}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#16263B]/8 pt-3 text-xs text-[#16263B]/55">
                <span>
                  {chapter.pageCount} {t.pagesUnit} • {chapter.paragraphsCount}{' '}
                  {t.paragraphsCountWord}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#16263B] transition-colors group-hover:text-[#9E7A19]">
                  {t.navRead}
                  <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Indicator Dots */}
      <div className="mt-1 flex items-center justify-center gap-1.5">
        {chapters.map((ch, idx) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => scrollToIndex(idx)}
            title={ch.title}
            className={`h-2 rounded-full transition-all ${
              idx === activeIndex
                ? 'w-7 bg-[#C59B27]'
                : 'w-2 bg-[#16263B]/20 hover:bg-[#16263B]/45'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
