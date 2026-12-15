import React, { useEffect, useMemo, useRef, useState } from 'react';

interface TypewriterBioProps {
  paragraphs: string[];
  langKey: string;
}

/**
 * Smooth typewriter / live-writing animation for the official Hero Biography block.
 * Starts automatically when scrolled into view, uses a ghost layout layer so the page
 * never jumps vertically, and supports instant completion on click.
 */
export const TypewriterBio: React.FC<TypewriterBioProps> = ({
  paragraphs,
  langKey,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [started, setStarted] = useState(false);
  const [typedChars, setTypedChars] = useState(0);

  const totalChars = useMemo(
    () => paragraphs.reduce((sum, p) => sum + p.length, 0),
    [paragraphs]
  );

  // Reset typing cleanly whenever the language changes
  useEffect(() => {
    setTypedChars(0);
  }, [langKey, totalChars]);

  // Trigger animation when scrolled into view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setStarted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Smooth RAF-based typing (~110 chars/sec = fluid calligraphic feel)
  useEffect(() => {
    if (!started || typedChars >= totalChars) return;

    // Respect prefers-reduced-motion
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setTypedChars(totalChars);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let carry = 0;
    const CHARS_PER_SEC = 340;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      carry += CHARS_PER_SEC * dt;
      const step = Math.floor(carry);
      if (step > 0) {
        carry -= step;
        setTypedChars((prev) => {
          const next = Math.min(totalChars, prev + step);
          return next;
        });
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [started, typedChars >= totalChars, totalChars]);

  const isFinished = typedChars >= totalChars;

  // Compute visible slice for each paragraph and which paragraph currently holds the caret
  let remaining = typedChars;
  let caretParaIdx = -1;
  const visibleSlices = paragraphs.map((para, idx) => {
    if (remaining <= 0) return '';
    if (remaining >= para.length) {
      remaining -= para.length;
      return para;
    }
    caretParaIdx = idx;
    const slice = para.slice(0, remaining);
    remaining = 0;
    return slice;
  });

  if (!isFinished && caretParaIdx === -1) {
    caretParaIdx = Math.min(
      paragraphs.length - 1,
      visibleSlices.findIndex((s, i) => s.length < paragraphs[i].length)
    );
  }

  return (
    <div
      ref={containerRef}
      onClick={() => {
        if (!isFinished) setTypedChars(totalChars);
      }}
      title={!isFinished ? 'Click to show full text' : undefined}
      className={`relative ${!isFinished ? 'cursor-pointer' : ''}`}
    >
      {/* Invisible ghost layer reserves exact height to prevent any layout shift */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none space-y-3 font-serif text-[13px] leading-relaxed opacity-0 sm:space-y-4 sm:text-[15.5px]"
      >
        {paragraphs.map((para, i, arr) => (
          <p
            key={i}
            className={
              i === arr.length - 1
                ? 'pt-1 font-display text-lg font-semibold sm:text-xl'
                : ''
            }
          >
            {para}
          </p>
        ))}
      </div>

      {/* Active live-typing overlay */}
      <div className="absolute inset-0 space-y-3 font-serif text-[13px] leading-relaxed text-[#FAF8F5]/90 sm:space-y-4 sm:text-[15.5px]">
        {visibleSlices.map((text, i, arr) => {
          if (!text && i !== caretParaIdx) return null;
          const isLast = i === arr.length - 1;
          const showCaret = !isFinished && i === caretParaIdx;
          return (
            <p
              key={i}
              className={
                isLast
                  ? 'pt-1 font-display text-lg font-semibold text-[#D9B650] sm:text-xl'
                  : ''
              }
            >
              {text}
              {showCaret && (
                <span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] animate-pulse bg-[#D9B650]"
                />
              )}
            </p>
          );
        })}
      </div>
    </div>
  );
};
