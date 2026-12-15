import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  ChevronLeft,
  ChevronRight,
  FileImage,
  FileText,
  Loader2,
} from 'lucide-react';
import {
  allPages,
  archiveImages,
  bookMetadata,
  getMainChapterIndex,
  getMemoirByPage,
  getSectionByPage,
  memoirsChapter,
} from '../data/bookData';
import {
  getLocalizedArchiveCaption,
  getLocalizedChapterTitle,
  getLocalizedMemoirInfo,
  LOCALIZED_META,
} from '../data/bookTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import { assetUrl } from '../utils/assetUrl';
import { translatePageParagraphs } from '../utils/pageTranslator';
import type {
  BookImageItem,
  BookPage,
  ReaderSettings,
  UiLanguage,
} from '../types/book';
import { KazakhOrnament } from './KazakhOrnament';

interface BookPaperSheetProps {
  pageNumber: number;
  settings: ReaderSettings;
  lang: UiLanguage;
  bookmarkedParaSet: Set<string | null | undefined>;
  highlightedParaId: string | null;
  onChangePage: (newPage: number) => void;
  onSwitchToPdf: (pdfPage: number) => void;
  onBookmarkParagraph: (opts: {
    pdfPage: number;
    paragraphId: string;
    excerpt: string;
  }) => void;
  onOpenLightbox: (images: BookImageItem[], index: number) => void;
}

interface FlipState {
  direction: 'next' | 'prev';
  fromPage: number;
  toPage: number;
}

const FLIP_DURATION_MS = 620;

export const BookPaperSheet: React.FC<BookPaperSheetProps> = ({
  pageNumber,
  settings,
  lang,
  bookmarkedParaSet,
  highlightedParaId,
  onChangePage,
  onSwitchToPdf,
  onBookmarkParagraph,
  onOpenLightbox,
}) => {
  const t = TRANSLATIONS[lang];
  const totalPages = bookMetadata.totalPages;

  const [flipState, setFlipState] = useState<FlipState | null>(null);
  const [pageInput, setPageInput] = useState<string>(String(pageNumber));
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [translatedMap, setTranslatedMap] = useState<Record<string, string[]>>({});
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const flipTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Translate active page on demand when lang is 'ru' or 'en', and prefetch next page
  useEffect(() => {
    if (lang === 'kk') {
      setIsTranslating(false);
      return;
    }

    let cancelled = false;
    const ensurePageTranslated = async (pNum: number, showLoader: boolean) => {
      const pObj = allPages[pNum - 1];
      if (!pObj || pObj.paragraphs.length === 0) return;
      const cacheKey = `${lang}_${pNum}`;
      if (translatedMap[cacheKey]) return;

      if (showLoader) setIsTranslating(true);
      const texts = pObj.paragraphs.map((s) => s.text);
      const translated = await translatePageParagraphs(pNum, texts, lang);
      if (!cancelled) {
        setTranslatedMap((prev) => ({ ...prev, [cacheKey]: translated }));
        if (showLoader) setIsTranslating(false);
      }
    };

    ensurePageTranslated(pageNumber, true).then(() => {
      // Prefetch next page quietly so page turning feels instant
      if (!cancelled && pageNumber < totalPages) {
        ensurePageTranslated(pageNumber + 1, false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [pageNumber, lang, totalPages]);

  useEffect(() => {
    setPageInput(String(pageNumber));
  }, [pageNumber]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const triggerFlip = useCallback(
    (targetPage: number) => {
      const clamped = Math.min(totalPages, Math.max(1, targetPage));
      if (clamped === pageNumber || flipState !== null) return;

      const direction: 'next' | 'prev' = clamped > pageNumber ? 'next' : 'prev';
      setFlipState({ direction, fromPage: pageNumber, toPage: clamped });

      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = window.setTimeout(() => {
        onChangePage(clamped);
        setFlipState(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, FLIP_DURATION_MS);
    },
    [pageNumber, totalPages, flipState, onChangePage]
  );

  // Keyboard Left/Right arrows flip pages like a real book
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' && pageNumber < totalPages) {
        e.preventDefault();
        triggerFlip(pageNumber + 1);
      } else if (e.key === 'ArrowLeft' && pageNumber > 1) {
        e.preventDefault();
        triggerFlip(pageNumber - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [pageNumber, totalPages, triggerFlip]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    const sel = window.getSelection()?.toString().trim();
    if (sel && sel.length > 0) return;

    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0 && pageNumber < totalPages) {
        triggerFlip(pageNumber + 1);
      } else if (dx > 0 && pageNumber > 1) {
        triggerFlip(pageNumber - 1);
      }
    }
  };

  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(pageInput, 10);
    if (!Number.isNaN(num)) {
      triggerFlip(num);
    } else {
      setPageInput(String(pageNumber));
    }
  };

  // On mobile phones (<640px), scale font down gently by 3px so book text feels crisp and readable
  const effectiveFontSize = isMobile
    ? Math.max(13, settings.fontSize - 3)
    : settings.fontSize;
  const lineStepPx = Math.round(effectiveFontSize * settings.lineHeight);

  const paperClass =
    settings.theme === 'dark'
      ? 'lined-paper-dark book-stack-shadow-dark text-[#F3EFE8] border border-white/15'
      : settings.theme === 'sepia'
      ? 'lined-paper-sepia book-stack-shadow text-[#2B2118] border border-[#2B2118]/15'
      : 'lined-paper-light book-stack-shadow text-[#16263B] border border-[#16263B]/15';

  const mutedClass =
    settings.theme === 'dark'
      ? 'text-[#F3EFE8]/60'
      : settings.theme === 'sepia'
      ? 'text-[#2B2118]/60'
      : 'text-[#16263B]/55';

  // Renders the exact contents of a single PDF page (1..211) on a ruled paper leaf
  const renderSinglePageContent = (pNum: number, interactive: boolean) => {
    const pageObj: BookPage | undefined = allPages[pNum - 1];
    if (!pageObj) return null;

    const sec = getSectionByPage(pNum);
    const secTitle = getLocalizedChapterTitle(sec.id, sec.title, lang);
    const memoir = getMemoirByPage(pNum);
    const memoirInfo = memoir ? getLocalizedMemoirInfo(memoir, lang) : null;
    const meta = LOCALIZED_META[lang];
    const mainIdx = getMainChapterIndex(sec.id);
    const isChapterOpening = pNum === sec.startPage && sec.type === 'chapter';
    const isArchivePage = pNum >= 98 && pNum <= 113;
    const authorPortraitImg = pageObj.images.find(
      (im) => im.category === 'author'
    );
    const translatedParagraphs =
      lang === 'kk' ? null : translatedMap[`${lang}_${pNum}`] ?? null;

    const handleRightZoneClick = (e: React.MouseEvent) => {
      if (!interactive) return;
      const sel = window.getSelection()?.toString().trim();
      if (sel && sel.length > 0) return;
      if ((e.target as HTMLElement).closest('button, a, input, img')) return;
      if (pNum < totalPages) triggerFlip(pNum + 1);
    };

    const handleLeftZoneClick = (e: React.MouseEvent) => {
      if (!interactive) return;
      const sel = window.getSelection()?.toString().trim();
      if (sel && sel.length > 0) return;
      if ((e.target as HTMLElement).closest('button, a, input, img')) return;
      if (pNum > 1) triggerFlip(pNum - 1);
    };

    return (
      <div
        style={{ ['--line-step' as string]: `${lineStepPx}px` }}
        className={`relative flex min-h-[68vh] flex-col justify-between overflow-hidden px-4 py-5 sm:min-h-[840px] sm:py-10 sm:pl-16 sm:pr-12 ${paperClass}`}
      >
        {/* Subtle left book-spine binding crease */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-[#0E1928]/15 to-transparent"
        />

        {/* Interactive Left Click Zone (Previous Page) */}
        {interactive && pNum > 1 && (
          <div
            onClick={handleLeftZoneClick}
            title={t.pdfPrevPage}
            className="group/leftzone absolute inset-y-0 left-0 z-10 flex w-[14%] cursor-pointer items-center justify-start pl-2 sm:w-[16%]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#16263B]/80 text-[#D9B650] opacity-0 shadow-lg backdrop-blur-sm transition-all duration-200 group-hover/leftzone:opacity-100">
              <ChevronLeft className="h-5 w-5" />
            </span>
          </div>
        )}

        {/* Interactive Right Click Zone (Next Page + Corner Page Curl Cue) */}
        {interactive && pNum < totalPages && (
          <div
            onClick={handleRightZoneClick}
            title={t.pdfNextPage}
            className="group/rightzone absolute inset-y-0 right-0 z-10 flex w-[22%] cursor-pointer items-center justify-end pr-2 sm:w-[24%]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#16263B]/80 text-[#D9B650] opacity-0 shadow-lg backdrop-blur-sm transition-all duration-200 group-hover/rightzone:opacity-100">
              <ChevronRight className="h-5 w-5" />
            </span>
            <div className="page-curl-corner" />
          </div>
        )}

        {/* TOP RUNNING BOOK HEADER */}
        <div className="relative z-20 mb-5 flex items-center justify-between gap-2 border-b border-[#C59B27]/30 pb-2.5 text-[11px] font-medium">
          <span className={`truncate font-serif italic ${mutedClass}`}>
            {meta.title}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            {interactive && isTranslating && lang !== 'kk' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C59B27]/15 px-2 py-0.5 text-[10px] font-semibold text-[#C59B27]">
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>{t.translatingPage}</span>
              </span>
            )}
            <span className={`hidden sm:inline ${mutedClass}`}>
              {mainIdx !== null
                ? lang === 'kk'
                  ? `${mainIdx}-тарау`
                  : lang === 'ru'
                  ? `Глава ${mainIdx}`
                  : `Chapter ${mainIdx}`
                : memoirInfo
                ? memoirInfo.authorName
                : secTitle}
            </span>
            {settings.showPageMarkers && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSwitchToPdf(pNum);
                }}
                title={t.openPageInPdfHint}
                className="inline-flex items-center gap-1 rounded border border-[#C59B27]/40 bg-[#C59B27]/10 px-2 py-0.5 font-sans text-[11px] font-semibold text-[#9E7A19] transition-colors hover:bg-[#C59B27] hover:text-[#16263B]"
              >
                <FileText className="h-3 w-3" />
                <span>[{pNum}-бет]</span>
              </button>
            )}
          </div>
        </div>

        {/* MAIN PAGE CONTENT */}
        <div
          className="relative z-20 flex-1"
          data-pdf-page={pNum}
          data-paragraph-id={`page-${pNum}`}
        >
          {/* PAGE 1: Official Cover */}
          {pNum === 1 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <img
                src={assetUrl('/images/cover/front.jpg')}
                alt={bookMetadata.title}
                className="max-h-[540px] w-auto rounded-md border border-[#C59B27]/40 shadow-book"
              />
              <p className={`mt-4 font-serif text-xs ${mutedClass}`}>
                {bookMetadata.city}: {bookMetadata.publisher}, {bookMetadata.year}
              </p>
            </div>
          ) : isArchivePage ? (
            /* PAGES 98–113: ФОТОШЕЖІРЕ */
            <div className="space-y-6 py-2">
              {pageObj.images.map((img) => {
                const archiveIdx = archiveImages.findIndex(
                  (a) => a.id === img.id
                );
                return (
                  <figure
                    key={img.id}
                    className="overflow-hidden rounded-xl border border-[#C59B27]/30 bg-black/5 p-2"
                  >
                    <img
                      src={img.path}
                      alt={img.caption}
                      onClick={() => {
                        if (archiveIdx >= 0) {
                          onOpenLightbox(archiveImages, archiveIdx);
                        }
                      }}
                      className="mx-auto max-h-[430px] w-full cursor-zoom-in rounded-lg object-contain"
                    />
                    <figcaption className="mt-3 flex items-center justify-between gap-3 px-2 pb-1">
                      <p className="font-serif text-sm leading-relaxed sm:text-base">
                        {getLocalizedArchiveCaption(img.id, img.caption, lang)}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (archiveIdx >= 0) {
                            onOpenLightbox(archiveImages, archiveIdx);
                          }
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#C59B27]/40 px-2 py-1 text-[11px] font-semibold text-[#C59B27] hover:bg-[#C59B27] hover:text-[#16263B]"
                      >
                        <FileImage className="h-3.5 w-3.5" />
                        <span>300 DPI</span>
                      </button>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          ) : (
            /* ALL TEXT PAGES (2–97, 114–211) */
            <div>
              {/* Chapter Title Header on opening page of a chapter */}
              {isChapterOpening && (
                <div className="mb-5 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C59B27]">
                    {mainIdx !== null
                      ? lang === 'kk'
                        ? `${mainIdx}-тарау`
                        : lang === 'ru'
                        ? `Глава ${mainIdx}`
                        : `Chapter ${mainIdx}`
                      : sec.title === 'АЛҒЫ СӨЗ'
                      ? t.tocPrefaceGroup
                      : ''}
                  </p>
                  <h1 className="mt-1 font-display text-2xl font-bold leading-snug sm:text-3xl">
                    {secTitle}
                  </h1>
                  <KazakhOrnament compact className="mt-2.5" />
                </div>
              )}

              {/* Author Portrait + Identity Card on Memoir Opening Pages (114, 127, ...) */}
              {authorPortraitImg && memoir && memoirInfo && (
                <div className="mb-5 flex flex-col items-center gap-4 rounded-xl border border-[#C59B27]/35 bg-[#C59B27]/8 p-4 sm:flex-row sm:items-start">
                  <img
                    src={memoir.portraitPath}
                    alt={memoirInfo.authorName}
                    onClick={() => {
                      const aIdx = memoirsChapter.images.findIndex(
                        (im) => im.pdfPage === memoir.startPage
                      );
                      if (aIdx >= 0) {
                        onOpenLightbox(memoirsChapter.images, aIdx);
                      }
                    }}
                    className="h-36 w-28 shrink-0 cursor-zoom-in rounded-lg border border-[#C59B27]/45 object-cover object-top shadow-md"
                  />
                  <div className="text-center sm:text-left">
                    <h2 className="font-display text-2xl font-bold leading-tight">
                      {memoirInfo.authorName}
                    </h2>
                    {memoirInfo.authorRole && (
                      <p className={`mt-1 font-serif text-sm italic ${mutedClass}`}>
                        {memoirInfo.authorRole}
                      </p>
                    )}
                    {memoirInfo.essayTitle && (
                      <p className="mt-2 font-display text-xl font-bold text-[#C59B27]">
                        {memoirInfo.essayTitle}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Verbatim Page Paragraphs aligned to Ruled Paper Lines */}
              <div>
                {pageObj.paragraphs.map((seg, idx) => {
                  // Avoid duplicating chapter title / author header already rendered nicely above
                  const normText = seg.text.trim().toUpperCase();
                  if (isChapterOpening && normText === sec.title.trim().toUpperCase()) {
                    return null;
                  }
                  if (
                    authorPortraitImg &&
                    memoir &&
                    (normText === memoir.authorName.trim().toUpperCase() ||
                      (memoir.authorRole &&
                        seg.text.trim() === memoir.authorRole.trim()) ||
                      (memoir.essayTitle &&
                        seg.text.trim() === memoir.essayTitle.trim()) ||
                      normText === 'ЕСТЕЛІКТЕР')
                  ) {
                    return null;
                  }

                  const paraId = `page-${pNum}-p-${idx}`;
                  const isBookmarked = bookmarkedParaSet.has(paraId);
                  const isHighlighted = highlightedParaId === paraId;

                  const displayText =
                    translatedParagraphs && translatedParagraphs[idx]
                      ? translatedParagraphs[idx]
                      : seg.text;

                  if (seg.type === 'heading') {
                    return (
                      <h3
                        key={paraId}
                        id={paraId}
                        data-pdf-page={pNum}
                        data-paragraph-id={paraId}
                        style={{
                          lineHeight: `${lineStepPx}px`,
                          marginTop: `${lineStepPx}px`,
                        }}
                        className="font-display text-xl font-bold sm:text-2xl"
                      >
                        {displayText}
                      </h3>
                    );
                  }

                  return (
                    <div
                      key={paraId}
                      id={paraId}
                      data-pdf-page={pNum}
                      data-paragraph-id={paraId}
                      className={`group/para relative rounded transition-colors duration-300 ${
                        isHighlighted ? 'bg-[#C59B27]/25 px-1' : ''
                      }`}
                    >
                      {interactive && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onBookmarkParagraph({
                              pdfPage: pNum,
                              paragraphId: paraId,
                              excerpt:
                                displayText.length > 140
                                  ? `${displayText.slice(0, 140)}…`
                                  : displayText,
                            });
                          }}
                          title={t.bookmarkParagraphTooltip}
                          className={`absolute -left-9 top-1 hidden rounded p-1 transition-opacity sm:block ${
                            isBookmarked
                              ? 'text-[#C59B27] opacity-100'
                              : 'text-[#C59B27]/60 opacity-0 hover:text-[#C59B27] group-hover/para:opacity-100'
                          }`}
                        >
                          {isBookmarked ? (
                            <BookmarkCheck className="h-4 w-4" />
                          ) : (
                            <BookmarkPlus className="h-4 w-4" />
                          )}
                        </button>
                      )}

                      <p
                        style={{
                          fontSize: `${effectiveFontSize}px`,
                          lineHeight: `${lineStepPx}px`,
                        }}
                        className={`font-serif text-justify ${
                          seg.isContinuationFromPrevPage ? 'indent-0' : 'indent-8'
                        }`}
                      >
                        {displayText}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM PRINTED PAGE NUMBER & TAP/SWIPE HINT */}
        <div className="relative z-20 mt-6 flex items-center justify-between border-t border-[#C59B27]/25 pt-3 text-xs">
          <span className={`text-[10px] sm:text-[11px] ${mutedClass}`}>
            {pNum > 1
              ? lang === 'kk'
                ? '← Алдыңғы'
                : lang === 'ru'
                ? '← Назад'
                : '← Prev'
              : ''}
          </span>

          <span className="font-display text-base font-bold tracking-widest text-[#C59B27]">
            — {pNum} —
          </span>

          <span className={`text-[10px] sm:text-[11px] ${mutedClass}`}>
            {pNum < totalPages
              ? lang === 'kk'
                ? 'Келесі →'
                : lang === 'ru'
                ? 'Далее →'
                : 'Next →'
              : ''}
          </span>
        </div>
      </div>
    );
  };

  // Determine which page sits on the bottom stationary layer and which flips on top
  const bottomPage = flipState
    ? flipState.direction === 'next'
      ? flipState.toPage
      : flipState.fromPage
    : pageNumber;

  const flippingPage = flipState
    ? flipState.direction === 'next'
      ? flipState.fromPage
      : flipState.toPage
    : null;

  return (
    <div className="mx-auto px-2.5 py-4 sm:px-6 sm:py-10">
      {/* 2-Layer Physical Book Stage with Touch Swipe Support */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="book-leaf-stage mx-auto touch-pan-y"
      >
        {/* Stationary Bottom Sheet (revealed underneath during forward turn) */}
        <div>{renderSinglePageContent(bottomPage, !flipState)}</div>

        {/* Top Flipping Sheet (3D rotateY around left book spine) */}
        {flipState && flippingPage !== null && (
          <div
            key={`flip-${flipState.direction}-${flipState.fromPage}-${flipState.toPage}`}
            className={`pointer-events-none absolute inset-0 z-30 ${
              flipState.direction === 'next'
                ? 'leaf-flipping-next'
                : 'leaf-flipping-prev'
            }`}
          >
            {renderSinglePageContent(flippingPage, false)}
          </div>
        )}
      </div>

      {/* Bottom Real-Book Page Navigation Bar */}
      <div className="mt-5 flex items-center justify-between gap-2 rounded-2xl border border-[#C59B27]/25 bg-white/90 px-3 py-2.5 text-[#16263B] shadow-sm backdrop-blur-sm sm:mt-6 sm:px-4 sm:py-3">
        <button
          type="button"
          disabled={pageNumber <= 1 || flipState !== null}
          onClick={() => triggerFlip(pageNumber - 1)}
          className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-[#16263B]/15 bg-white px-3 py-2 text-xs font-semibold transition-all hover:border-[#C59B27] hover:text-[#9E7A19] disabled:opacity-35 sm:gap-1.5 sm:px-4"
        >
          <ChevronLeft className="h-4 w-4 text-[#C59B27]" />
          <span className="hidden xs:inline sm:inline">{t.pdfPrevPage}</span>
        </button>

        <form
          onSubmit={handlePageJumpSubmit}
          className="flex items-center gap-1.5 text-xs font-semibold sm:gap-2"
        >
          <input
            type="text"
            inputMode="numeric"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value.replace(/[^\d]/g, ''))}
            onBlur={handlePageJumpSubmit}
            aria-label={t.pdfPageBadge}
            className="w-12 rounded-lg border border-[#16263B]/20 bg-[#FAF8F5] px-2 py-1.5 text-center font-bold text-[#16263B] outline-none focus:border-[#C59B27] sm:w-14"
          />
          <span className="text-[#16263B]/60">/ {totalPages}</span>
        </form>

        <button
          type="button"
          disabled={pageNumber >= totalPages || flipState !== null}
          onClick={() => triggerFlip(pageNumber + 1)}
          className="inline-flex min-h-[42px] items-center gap-1 rounded-xl bg-[#16263B] px-3 py-2 text-xs font-semibold text-[#FAF8F5] transition-all hover:bg-[#223754] disabled:opacity-35 sm:gap-1.5 sm:px-4"
        >
          <span className="hidden xs:inline sm:inline">{t.pdfNextPage}</span>
          <ChevronRight className="h-4 w-4 text-[#C59B27]" />
        </button>
      </div>
    </div>
  );
};
