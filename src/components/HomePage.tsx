import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  Camera,
  ChevronRight,
  FilePlus2,
  FileText,
  Info,
  RotateCcw,
  Users,
} from 'lucide-react';
import {
  allMemoirs,
  archiveImages,
  backCoverBiography,
  backMatterChapter,
  bookMetadata,
  epilogueChapter,
  formatProgressSummary,
  mainChapters,
  memoirsChapter,
  originalAnnotationParagraphs,
  photoArchiveChapter,
  prefaceChapter,
} from '../data/bookData';
import {
  getLocalizedChapterTitle,
  getLocalizedMemoirInfo,
  LOCALIZED_ANNOTATION,
  LOCALIZED_BIOGRAPHY,
  LOCALIZED_META,
} from '../data/bookTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import type { AuthUser, CommunityArticle } from '../types/articles';
import type { ReadingProgress, UiLanguage } from '../types/book';
import { ArticleCard } from './ArticleCard';
import { ArticleReaderModal } from './ArticleReaderModal';
import { ChaptersCarousel } from './ChaptersCarousel';
import { InteractiveBookCover } from './InteractiveBookCover';
import { KazakhOrnament } from './KazakhOrnament';
import { MemoirsConstellation } from './MemoirsConstellation';
import { Navbar, type TopPageTab } from './Navbar';
import { PhotoArchiveCarousel } from './PhotoArchiveCarousel';
import { PhotoLightbox } from './PhotoLightbox';
import { Reveal } from './Reveal';
import { SectionDivider } from './SectionDivider';
import { TypewriterBio } from './TypewriterBio';

interface HomePageProps {
  lang: UiLanguage;
  user: AuthUser | null;
  articles: CommunityArticle[];
  onChangeLang: (lang: UiLanguage) => void;
  progress: ReadingProgress | null;
  onClearProgress: () => void;
  onSelectTab: (tab: Exclude<TopPageTab, 'reader'>) => void;
  onOpenReader: (sectionId: string, pdfPage?: number, memoirId?: string | null) => void;
  onOpenPageInPdf: (pdfPage: number) => void;
  onOpenAuth: () => void;
}

// Curated 8-photo preview indices from the 20 archive photos (pp. 98-113)
const ARCHIVE_PREVIEW_IDS = [
  'archive-p098-1',
  'archive-p108-1',
  'archive-p109-1',
  'archive-p106-1',
  'archive-p111-1',
  'archive-p112-1',
  'archive-p104-2',
  'archive-p113-1',
];

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  user,
  articles,
  onChangeLang,
  progress,
  onClearProgress,
  onSelectTab,
  onOpenReader,
  onOpenPageInPdf,
  onOpenAuth,
}) => {
  const t = TRANSLATIONS[lang];
  const meta = LOCALIZED_META[lang];
  const [activeArticle, setActiveArticle] = useState<CommunityArticle | null>(null);
  const featuredArticles = articles.slice(0, 6);
  const annotationParagraphs =
    lang === 'kk' ? originalAnnotationParagraphs : LOCALIZED_ANNOTATION[lang];
  const bioData =
    lang === 'kk'
      ? backCoverBiography
      : {
          ...backCoverBiography,
          ...LOCALIZED_BIOGRAPHY[lang],
        };
  const [lightboxState, setLightboxState] = useState<{
    index: number;
    showOriginalPage: boolean;
  } | null>(null);

  const previewPhotos = ARCHIVE_PREVIEW_IDS.map((id) =>
    archiveImages.find((img) => img.id === id)
  ).filter((img): img is NonNullable<typeof img> => Boolean(img));

  const handleSmartReadClick = () => {
    if (progress) {
      onOpenReader(progress.sectionId, progress.pdfPage, progress.memoirId ?? null);
    } else {
      onOpenReader(prefaceChapter.id, prefaceChapter.startPage, null);
    }
  };

  // Exact first opening sentence of Алғы сөз (page 3) for TOC preview
  const prefaceOpeningText =
    prefaceChapter.paragraphs.find((b) => b.type === 'paragraph')?.text ?? '';

  return (
    <div id="top" className="min-h-screen bg-[#FAF8F5] text-[#16263B]">
      <Navbar
        lang={lang}
        activeTab="home"
        user={user}
        onChangeLang={onChangeLang}
        onSelectTab={onSelectTab}
        hasProgress={Boolean(progress)}
        onOpenReader={handleSmartReadClick}
        onOpenAuth={onOpenAuth}
      />

      {/* ================================================================= */}
      {/* 1. HERO SECTION WITH 3D INTERACTIVE OFFICIAL COVER                */}
      {/* ================================================================= */}
      <section className="academic-pattern relative overflow-hidden">
        {/* Subtle radial warm gold & navy atmosphere */}
        <div
          aria-hidden="true"
          className="animate-glow-pulse pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[#C59B27]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-glow-pulse pointer-events-none absolute bottom-0 left-0 h-80 w-80 rounded-full bg-[#16263B]/7 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left Column: 3D Interactive Official Hardcover (Front + Spine + Back Flip) */}
            <div className="flex flex-col items-center lg:col-span-5">
              <InteractiveBookCover
                lang={lang}
                onReadClick={handleSmartReadClick}
              />
            </div>

            {/* Right Column: Title, Author, Publication Details, Verbatim Annotation, Smart CTA */}
            <div className="lg:col-span-7">
              {/* Edition pill */}
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#C59B27]/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#9E7A19]">
                <span>{meta.subtitle}</span>
                <span className="text-[#C59B27]">•</span>
                <span>
                  {bookMetadata.year} {t.yearUnit}
                </span>
                <span className="text-[#C59B27]">•</span>
                <span>
                  {bookMetadata.totalPages} {t.pagesUnit}
                </span>
              </div>

              {/* Exact Book Title */}
              <h1 className="mt-4 font-display text-2xl font-bold leading-[1.15] tracking-tight text-[#16263B] sm:mt-5 sm:text-4xl lg:text-[2.85rem]">
                {meta.fullTitle}
              </h1>

              {/* Author & Publisher */}
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-b border-[#16263B]/10 pb-4 text-xs sm:mt-4 sm:gap-x-6 sm:pb-5 sm:text-sm">
                <div>
                  <span className="text-[#16263B]/55">{t.authorLabel}: </span>
                  <span className="font-semibold text-[#16263B]">
                    {meta.author}
                  </span>
                </div>
                <div>
                  <span className="text-[#16263B]/55">{t.publisherLabel}: </span>
                  <span className="font-medium text-[#16263B]">
                    {meta.city}: {meta.publisher}, {bookMetadata.year}
                  </span>
                </div>
              </div>

              {/* Exact Verbatim Annotation from Page 2 */}
              <div className="mt-5 sm:mt-6">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C59B27] sm:mb-3 sm:text-[11px]">
                  {t.annotationHeading}
                </p>
                <div className="space-y-2.5 font-serif text-[13px] leading-relaxed text-[#16263B]/85 sm:space-y-3 sm:text-base">
                  {annotationParagraphs.map((para, index) => (
                    <p key={index}>{para}</p>
                  ))}
                </div>
              </div>

              {/* Smart Continue Reading CTA Block */}
              <div className="mt-8 space-y-3">
                <div className="flex flex-wrap items-stretch gap-3">
                  <button
                    type="button"
                    onClick={handleSmartReadClick}
                    className="btn-gold-shimmer group relative flex min-w-[260px] flex-1 flex-col items-start justify-center overflow-hidden rounded-xl bg-[#16263B] px-6 py-4 text-left text-[#FAF8F5] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#223754] active:scale-[0.99] sm:flex-initial"
                  >
                    <div className="flex w-full items-center justify-between gap-4">
                      <span className="flex items-center gap-2.5 text-base font-semibold">
                        <BookOpen className="h-5 w-5 text-[#C59B27]" />
                        <span>
                          {progress ? t.continueReading : t.startReading}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#C59B27] transition-transform group-hover:translate-x-1" />
                    </div>

                    {progress && (
                      <div className="mt-2.5 w-full">
                        <p className="text-xs font-medium text-[#D9B650]">
                          {formatProgressSummary(progress, lang)}
                        </p>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                          <div
                            className="h-full rounded-full bg-[#C59B27] transition-all duration-300"
                            style={{ width: `${progress.percent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectTab('archive')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#16263B]/20 bg-white px-5 py-4 text-sm font-semibold text-[#16263B] shadow-sm transition-all hover:border-[#C59B27] hover:bg-[#F3EFE8]"
                  >
                    <Camera className="h-4 w-4 text-[#C59B27]" />
                    <span>
                      {t.openPhotoArchive} ({archiveImages.length})
                    </span>
                  </button>
                </div>

                {progress && (
                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#16263B]/60">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenReader(prefaceChapter.id, prefaceChapter.startPage, null)
                      }
                      className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:text-[#16263B] hover:underline"
                    >
                      <BookMarked className="h-3.5 w-3.5 text-[#C59B27]" />
                      {t.readFromStart}
                    </button>
                    <button
                      type="button"
                      onClick={onClearProgress}
                      className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:text-[#16263B] hover:underline"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {t.resetProgress}
                    </button>
                  </div>
                )}
              </div>

              {/* Quick authentic book stats */}
              <div className="mt-8 grid grid-cols-3 gap-3 border-t border-[#16263B]/10 pt-6 sm:gap-5">
                <div>
                  <p className="font-display text-2xl font-bold text-[#16263B] sm:text-3xl">
                    {bookMetadata.totalPages}
                  </p>
                  <p className="text-xs text-[#16263B]/60">
                    {t.pagesRangeWord} (PDF)
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#16263B] sm:text-3xl">
                    {bookMetadata.totalExtractedImages}
                  </p>
                  <p className="text-xs text-[#16263B]/60">
                    {t.photosCountWord}
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#16263B] sm:text-3xl">
                    {allMemoirs.length}
                  </p>
                  <p className="text-xs text-[#16263B]/60">
                    {t.tocMemoirsGroup}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sculpted Dome Arch Transition: Hero -> Biography */}
      <SectionDivider
        variant="arch-up"
        topColor="#FAF8F5"
        bottomColor="#0D223C"
        showMedallion
      />

      {/* ================================================================= */}
      {/* 1.5 OFFICIAL HERO BIOGRAPHY SECTION (ARCHITECTURAL NAVY HALL)     */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden bg-[#0D223C] py-10 text-[#FAF8F5] sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-[#C59B27]/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-[#38BDF8]/10 blur-3xl"
        />

        <div className="relative z-20 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Iconic arch-top frame inspired by the official back cover */}
          <Reveal variant="up">
          <div className="relative rounded-3xl border border-[#C59B27]/35 bg-[#122B4A]/70 p-6 shadow-2xl backdrop-blur-sm sm:p-10 lg:p-12">
            {/* Centered Arch Title Pill */}
            <div className="mb-8 text-center">
              <span className="inline-block rounded-full border border-[#C59B27]/45 bg-[#0D223C] px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B650]">
                {lang === 'kk'
                  ? 'Кітап кейіпкері • Артқы мұқабадан'
                  : lang === 'ru'
                  ? 'Герой книги • С обратной стороны обложки'
                  : 'Subject of the Book • Back Cover Biography'}
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold text-[#FAF8F5] sm:text-4xl">
                {bioData.fullName}
              </h2>
              <KazakhOrnament compact className="mt-3 sm:mt-4" />
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-10">
              {/* Official Portrait + Highlights */}
              <div className="flex flex-col items-center lg:col-span-4">
                <div className="w-full max-w-[175px] overflow-hidden rounded-2xl border-2 border-[#C59B27]/55 bg-[#0A1A2F] p-1.5 shadow-xl sm:max-w-[230px]">
                  <img
                    src={bioData.portraitPath}
                    alt={bioData.fullName}
                    loading="lazy"
                    className="block h-auto w-full rounded-xl object-cover"
                  />
                </div>

                <div className="mt-5 grid w-full grid-cols-1 gap-2 sm:mt-6 sm:grid-cols-2 sm:gap-2.5 lg:grid-cols-1">
                  {bioData.highlights.map((hl, i) => (
                    <Reveal key={i} variant="left" delayMs={i * 80}>
                      <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#0D223C]/75 px-3 py-2 transition-transform duration-300 hover:translate-x-1 hover:border-[#C59B27]/45 sm:px-3.5 sm:py-2.5">
                        <Award className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C59B27] sm:h-4 sm:w-4" />
                        <div>
                          <p className="text-[11px] font-semibold text-[#FAF8F5] sm:text-xs">
                            {hl.label}
                          </p>
                          <p className="text-[10px] text-white/55 sm:text-[11px]">
                            {hl.sub}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>

              {/* Exact Official Back Cover Biography Paragraphs with Live Typewriter Effect */}
              <div className="lg:col-span-8">
                <TypewriterBio paragraphs={bioData.paragraphs} langKey={lang} />
              </div>
            </div>
          </div>
          </Reveal>
        </div>
      </section>

      {/* Sculpted Concave Wave Transition: Biography -> Table of Contents */}
      <SectionDivider
        variant="wave-down"
        topColor="#0D223C"
        bottomColor="#FAF8F5"
        showMedallion
      />

      {/* ================================================================= */}
      {/* 2. FULL INTERACTIVE TABLE OF CONTENTS (МАЗМҰНЫ)                   */}
      {/* ================================================================= */}
      <section
        id="contents"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#16263B]/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C59B27]">
              МАЗМҰНЫ
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-[#16263B] sm:text-4xl">
              {t.tocHeading}
            </h2>
            <p className="mt-1.5 text-xs text-[#16263B]/65 sm:mt-2 sm:text-sm">
              {t.tocSubheading}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-[#16263B]/15 bg-white px-3 py-1 text-xs font-medium text-[#16263B]/70 sm:self-auto">
            <FileText className="h-3.5 w-3.5 text-[#C59B27]" />
            <span>1–{bookMetadata.totalPages} {t.pagesUnit}</span>
          </span>
        </div>

        <div className="space-y-10">
          {/* 2.1 Алғы сөз (pp. 3-8) */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#16263B]/55">
              {t.tocPrefaceGroup}
            </h3>
            <button
              type="button"
              onClick={() =>
                onOpenReader(prefaceChapter.id, prefaceChapter.startPage, null)
              }
              className="group flex w-full flex-col justify-between gap-4 rounded-2xl border border-[#16263B]/12 bg-white p-6 text-left shadow-card transition-all hover:border-[#C59B27] hover:shadow-md sm:flex-row sm:items-center"
            >
              <div className="max-w-3xl">
                <div className="flex items-center gap-3">
                  <span className="rounded bg-[#16263B] px-2.5 py-0.5 text-xs font-semibold text-[#C59B27]">
                    {prefaceChapter.startPage}–{prefaceChapter.endPage} {t.pagesUnit}
                  </span>
                  <span className="text-xs text-[#16263B]/50">
                    {prefaceChapter.paragraphsCount} {t.paragraphsCountWord}
                  </span>
                </div>
                <h4 className="mt-2.5 font-display text-2xl font-bold text-[#16263B] transition-colors group-hover:text-[#9E7A19]">
                  {getLocalizedChapterTitle(prefaceChapter.id, prefaceChapter.title, lang)}
                </h4>
                {prefaceOpeningText && (
                  <p className="mt-2 line-clamp-2 font-serif text-sm leading-relaxed text-[#16263B]/70">
                    {prefaceOpeningText}
                  </p>
                )}
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#16263B]/12 bg-[#FAF8F5] text-[#16263B] transition-all group-hover:border-[#C59B27] group-hover:bg-[#16263B] group-hover:text-[#C59B27]">
                <ChevronRight className="h-5 w-5" />
              </div>
            </button>
          </div>

          {/* 2.2 6 Main Biographical Chapters (pp. 9-97) — Compact Frameless Auto-Drifting Carousel */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#16263B]/55">
              {t.tocMainChaptersGroup} (6)
            </h3>
            <ChaptersCarousel
              chapters={mainChapters}
              currentSectionId={progress?.sectionId ?? null}
              lang={lang}
              onOpenChapter={(chapterId, startPage) =>
                onOpenReader(chapterId, startPage, null)
              }
            />
          </div>

          {/* 2.3 Фотошежіре Banner Card (pp. 98-113) */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#16263B]/55">
              {t.tocPhotoArchiveGroup}
            </h3>
            <button
              type="button"
              onClick={() =>
                onOpenReader(photoArchiveChapter.id, photoArchiveChapter.startPage, null)
              }
              className="group flex w-full flex-col justify-between gap-6 rounded-2xl border border-[#C59B27]/40 bg-[#16263B] p-6 text-left text-[#FAF8F5] shadow-lg transition-all hover:bg-[#223754] md:flex-row md:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C59B27]/20 px-3 py-0.5 text-xs font-semibold text-[#D9B650]">
                    <Camera className="h-3.5 w-3.5" />
                    {photoArchiveChapter.startPage}–{photoArchiveChapter.endPage}{' '}
                    {t.pagesUnit}
                  </span>
                  <span className="text-xs text-white/65">
                    {archiveImages.length} {t.photosCountWord}
                  </span>
                </div>
                <h4 className="mt-2.5 font-display text-2xl font-bold text-[#FAF8F5] sm:text-3xl">
                  {getLocalizedChapterTitle(photoArchiveChapter.id, photoArchiveChapter.title, lang)}
                </h4>
                <p className="mt-1.5 text-sm text-white/70">
                  {t.archivePreviewSubheading}
                </p>
              </div>

              {/* Real archive thumbnail strip */}
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {archiveImages.slice(0, 4).map((img) => (
                    <img
                      key={img.id}
                      src={img.path}
                      alt={img.caption}
                      loading="lazy"
                      className="h-12 w-12 rounded-lg border-2 border-[#16263B] object-cover shadow-md sm:h-14 sm:w-14"
                    />
                  ))}
                </div>
                <div className="ml-2 flex h-10 w-10 items-center justify-center rounded-full border border-[#C59B27]/50 bg-[#C59B27]/15 text-[#D9B650] transition-transform group-hover:translate-x-1">
                  <ChevronRight className="h-5 w-5" />
                </div>
              </div>
            </button>
          </div>

          {/* 2.4 ЕСТЕЛІКТЕР — Full List of ALL 9 Authors (pp. 114-205) */}
          <div id="memoirs" className="scroll-mt-24">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#16263B]/55">
                <Users className="h-3.5 w-3.5 text-[#C59B27]" />
                <span>
                  {getLocalizedChapterTitle(memoirsChapter.id, memoirsChapter.title, lang)} — {t.tocMemoirsGroup} ({allMemoirs.length})
                </span>
              </h3>
              <span className="text-xs font-medium text-[#16263B]/60">
                {memoirsChapter.startPage}–{memoirsChapter.endPage} {t.pagesUnit}
              </span>
            </div>

            {/* Interactive Radial Relationship Constellation (Hero + 9 Memoir Authors) */}
            <Reveal variant="up">
              <MemoirsConstellation lang={lang} onOpenMemoir={onOpenReader} />
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {allMemoirs.map((memoir, idx) => {
                const isCurrentMemoir = progress?.memoirId === memoir.id;
                const mInfo = getLocalizedMemoirInfo(memoir, lang);
                return (
                  <Reveal key={memoir.id} variant="up" delayMs={(idx % 3) * 70}>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenReader(memoirsChapter.id, memoir.startPage, memoir.id)
                      }
                      className={`group flex h-full w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#C59B27] hover:shadow-md ${
                        isCurrentMemoir
                          ? 'border-[#C59B27] bg-[#F3EFE8]/90 shadow-sm'
                          : 'border-[#16263B]/12 bg-white shadow-card'
                      }`}
                    >
                      {/* Real author portrait from public/images/authors/ */}
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-[#16263B]/15 bg-[#F3EFE8]">
                        <img
                          src={memoir.portraitPath}
                          alt={mInfo.authorName}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#C59B27]">
                            #{idx + 1}
                          </span>
                          <span className="text-[11px] font-medium text-[#16263B]/55">
                            {memoir.startPage}–{memoir.endPage} {t.pagesUnit}
                          </span>
                        </div>

                        <h4 className="mt-1 font-display text-lg font-bold leading-tight text-[#16263B] transition-colors group-hover:text-[#9E7A19]">
                          {mInfo.authorName}
                        </h4>

                        {mInfo.authorRole && (
                          <p className="mt-1 line-clamp-2 text-xs leading-snug text-[#16263B]/65">
                            {mInfo.authorRole}
                          </p>
                        )}

                        {mInfo.essayTitle && (
                          <p className="mt-2 line-clamp-1 font-serif text-xs font-semibold italic text-[#16263B]/85">
                            «{mInfo.essayTitle}»
                          </p>
                        )}
                      </div>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* 2.5 Epilogue (pp. 206-209) & Back Matter (pp. 210-211) */}
          <div className="grid gap-4 md:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                onOpenReader(epilogueChapter.id, epilogueChapter.startPage, null)
              }
              className="group flex items-center justify-between gap-4 rounded-2xl border border-[#16263B]/12 bg-white p-5 text-left shadow-card transition-all hover:border-[#C59B27] hover:shadow-md"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#C59B27]">
                  {t.tocEpilogueGroup} • {epilogueChapter.startPage}–
                  {epilogueChapter.endPage} {t.pagesUnit}
                </p>
                <h4 className="mt-1.5 font-display text-2xl font-bold text-[#16263B] group-hover:text-[#9E7A19]">
                  {getLocalizedChapterTitle(epilogueChapter.id, epilogueChapter.title, lang)}
                </h4>
                <p className="mt-1 text-xs text-[#16263B]/60">
                  {epilogueChapter.paragraphsCount} {t.paragraphsCountWord}
                </p>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#16263B]/45 transition-transform group-hover:translate-x-1 group-hover:text-[#C59B27]" />
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenReader(backMatterChapter.id, backMatterChapter.startPage, null)
              }
              className="group flex items-center justify-between gap-4 rounded-2xl border border-[#16263B]/12 bg-white p-5 text-left shadow-card transition-all hover:border-[#C59B27] hover:shadow-md"
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#C59B27]">
                  {t.tocBackMatterGroup} • {backMatterChapter.startPage}–
                  {backMatterChapter.endPage} {t.pagesUnit}
                </p>
                <h4 className="mt-1.5 font-display text-xl font-bold text-[#16263B] group-hover:text-[#9E7A19]">
                  {getLocalizedChapterTitle(backMatterChapter.id, backMatterChapter.title, lang)}
                </h4>
                <p className="mt-1 text-xs text-[#16263B]/60">
                  {meta.publisher} • {meta.city}
                </p>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#16263B]/45 transition-transform group-hover:translate-x-1 group-hover:text-[#C59B27]" />
            </button>
          </div>
        </div>
      </section>

      {/* Soft S-Wave Transition: Contents -> Photo Chronicle */}
      <SectionDivider
        variant="soft-wave"
        topColor="#FAF8F5"
        bottomColor="#F3EFE8"
        showMedallion={false}
      />

      {/* ================================================================= */}
      {/* 3. ФОТОШЕЖІРЕ PREVIEW GALLERY                                     */}
      {/* ================================================================= */}
      <section
        id="archive"
        className="scroll-mt-20 bg-[#F3EFE8] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C59B27]">
                98–113 {t.pagesUnit}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-[#16263B] sm:text-4xl">
                {t.archivePreviewHeading}
              </h2>
              <p className="mt-1.5 max-w-2xl text-xs text-[#16263B]/65 sm:mt-2 sm:text-sm">
                {t.archivePreviewSubheading}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab('archive')}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-[#16263B] px-5 py-3 text-sm font-semibold text-[#FAF8F5] shadow-sm transition-all hover:bg-[#223754] sm:self-auto"
            >
              <Camera className="h-4 w-4 text-[#C59B27]" />
              <span>{t.archiveOpenAll}</span>
              <ArrowRight className="h-4 w-4 text-[#C59B27]" />
            </button>
          </div>

          <PhotoArchiveCarousel
            images={previewPhotos}
            lang={lang}
            onOpenLightbox={(photo, showOriginal = false) => {
              const fullArchiveIndex = archiveImages.findIndex(
                (a) => a.id === photo.id
              );
              if (fullArchiveIndex >= 0) {
                setLightboxState({
                  index: fullArchiveIndex,
                  showOriginalPage: showOriginal,
                });
              }
            }}
            onOpenPageInPdf={onOpenPageInPdf}
          />
        </div>
      </section>

      {/* Soft S-Wave Transition: Photo Chronicle -> Community Articles */}
      <SectionDivider
        variant="soft-wave"
        topColor="#F3EFE8"
        bottomColor="#FAF8F5"
        showMedallion={false}
      />

      {/* ================================================================= */}
      {/* 4. COMMUNITY ARTICLES SECTION (MAX 6 ARTICLES = 2 ROWS x 3 COLS)  */}
      {/* ================================================================= */}
      <section
        id="articles"
        className="scroll-mt-20 bg-[#FAF8F5] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C59B27]">
                {lang === 'en'
                  ? 'READERS & AUTHORS'
                  : lang === 'ru'
                  ? 'СТАТЬИ ЧИТАТЕЛЕЙ'
                  : 'ОҚЫРМАНДАР МАҚАЛАЛАРЫ'}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-[#16263B] sm:text-4xl">
                {lang === 'en'
                  ? 'Published Articles'
                  : lang === 'ru'
                  ? 'Опубликованные статьи'
                  : 'Жарияланған мақалалар'}
              </h2>
              <p className="mt-1.5 max-w-2xl text-xs text-[#16263B]/65 sm:mt-2 sm:text-sm">
                {lang === 'en'
                  ? 'Articles and memoirs submitted through personal cabinets and approved by the administrator.'
                  : lang === 'ru'
                  ? 'Статьи и воспоминания пользователей, прошедшие модерацию администратора.'
                  : 'Жеке кабинет арқылы жіберіліп, әкімші модерациясынан өткен мақалалар мен естеліктер.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab('cabinet')}
              className="inline-flex items-center gap-2 self-start rounded-xl border border-[#C59B27]/50 bg-white px-4 py-2.5 text-xs font-semibold text-[#16263B] shadow-sm transition-all hover:border-[#C59B27] hover:bg-[#16263B] hover:text-[#FAF8F5] sm:self-auto sm:text-sm"
            >
              <FilePlus2 className="h-4 w-4 text-[#C59B27]" />
              <span>
                {lang === 'en'
                  ? 'Submit Article'
                  : lang === 'ru'
                  ? 'Отправить статью'
                  : 'Мақала жіберу'}
              </span>
            </button>
          </div>

          {featuredArticles.length === 0 ? (
            <div className="rounded-3xl border border-[#16263B]/10 bg-white/90 px-6 py-10 text-center shadow-card">
              <BookOpen className="mx-auto h-9 w-9 text-[#C59B27]" />
              <p className="mt-3 font-display text-xl font-bold text-[#16263B]">
                {lang === 'en'
                  ? 'No published articles yet'
                  : lang === 'ru'
                  ? 'Пока нет опубликованных статей'
                  : 'Әзірге жарияланған мақалалар жоқ'}
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-xs text-[#16263B]/65 sm:text-sm">
                {lang === 'en'
                  ? 'Sign in to your cabinet to submit the first article with a cover image for moderation.'
                  : lang === 'ru'
                  ? 'Войдите в личный кабинет и отправьте первую статью с обложкой на модерацию.'
                  : 'Жеке кабинетке кіріп, алғашқы мақалаңызды мұқабасымен бірге модерацияға жіберіңіз.'}
              </p>
              <button
                type="button"
                onClick={() => onSelectTab('cabinet')}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#16263B] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] shadow-sm transition-colors hover:bg-[#1E314A] sm:text-sm"
              >
                <FilePlus2 className="h-4 w-4 text-[#D9B650]" />
                <span>
                  {lang === 'en'
                    ? 'Open Cabinet'
                    : lang === 'ru'
                    ? 'Открыть кабинет'
                    : 'Жеке кабинетке өту'}
                </span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredArticles.map((art, idx) => (
                <Reveal key={art.id} variant="up" delayMs={(idx % 3) * 70}>
                  <ArticleCard
                    article={art}
                    lang={lang}
                    onRead={setActiveArticle}
                  />
                </Reveal>
              ))}
            </div>
          )}

          {/* Bottom "Барлық мақалалар" / "Все статьи" button */}
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => onSelectTab('articles')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#16263B] px-6 py-3 text-sm font-semibold text-[#FAF8F5] shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#223754]"
            >
              <span>
                {lang === 'en'
                  ? 'All Articles'
                  : lang === 'ru'
                  ? 'Все статьи'
                  : 'Барлық мақалалар'}
              </span>
              <ArrowRight className="h-4 w-4 text-[#C59B27]" />
            </button>
          </div>
        </div>
      </section>

      {/* Sculpted Dome Arch Transition: Community Articles -> Colophon Footer */}
      <SectionDivider
        variant="arch-up"
        topColor="#FAF8F5"
        bottomColor="#16263B"
        showMedallion
      />

      {/* ================================================================= */}
      {/* 4. AUTHENTIC BOOK COLOPHON FOOTER                                 */}
      {/* ================================================================= */}
      <footer className="relative bg-[#16263B] text-[#FAF8F5]">
        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="font-display text-xl font-bold text-[#FAF8F5] sm:text-2xl">
                {meta.fullTitle}
              </p>
              <p className="mt-1 text-sm text-[#D9B650]">
                {meta.author}
              </p>
              <p className="mt-4 text-xs leading-relaxed text-white/65">
                {meta.publisher} • {meta.address}
              </p>
            </div>

            <div className="md:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C59B27]">
                {t.editorialBoardHeading}
              </p>
              <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2">
                <div className="flex justify-between gap-2 border-b border-white/10 pb-1">
                  <dt className="text-white/55">{t.editorRole}:</dt>
                  <dd className="font-medium text-white/90">
                    {meta.editorialBoard.editor}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-white/10 pb-1">
                  <dt className="text-white/55">{t.technicalEditorRole}:</dt>
                  <dd className="font-medium text-white/90">
                    {meta.editorialBoard.technicalEditor}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-white/10 pb-1">
                  <dt className="text-white/55">{t.artEditorRole}:</dt>
                  <dd className="font-medium text-white/90">
                    {meta.editorialBoard.artEditor}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-white/10 pb-1">
                  <dt className="text-white/55">{t.proofreaderRole}:</dt>
                  <dd className="font-medium text-white/90">
                    {meta.editorialBoard.proofreader}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-b border-white/10 pb-1 sm:col-span-2">
                  <dt className="text-white/55">{t.typesetterRole}:</dt>
                  <dd className="font-medium text-white/90">
                    {meta.editorialBoard.typesetter}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </footer>

      {/* Lightbox for inspecting any archive photo or its 300 DPI PDF page */}
      {lightboxState !== null && (
        <PhotoLightbox
          images={archiveImages}
          currentIndex={lightboxState.index}
          initialShowOriginalPage={lightboxState.showOriginalPage}
          lang={lang}
          onClose={() => setLightboxState(null)}
          onNavigate={(idx) =>
            setLightboxState((prev) =>
              prev ? { ...prev, index: idx } : { index: idx, showOriginalPage: false }
            )
          }
          onOpenInPdf={(pdfPage) => onOpenPageInPdf(pdfPage)}
        />
      )}

      {/* Community Article Full Reader Modal */}
      {activeArticle && (
        <ArticleReaderModal
          article={activeArticle}
          lang={lang}
          onClose={() => setActiveArticle(null)}
        />
      )}
    </div>
  );
};
