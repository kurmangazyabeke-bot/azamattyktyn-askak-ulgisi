import React from 'react';
import { ArrowRight, BookOpen, FileText, Users } from 'lucide-react';
import {
  allMemoirs,
  backMatterChapter,
  epilogueChapter,
  memoirsChapter,
} from '../data/bookData';
import {
  getLocalizedChapterTitle,
  getLocalizedMemoirInfo,
} from '../data/bookTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import type { AuthUser } from '../types/articles';
import type { UiLanguage } from '../types/book';
import { MemoirsConstellation } from './MemoirsConstellation';
import { Navbar, type TopPageTab } from './Navbar';
import { Reveal } from './Reveal';

interface AuthorsPageProps {
  lang: UiLanguage;
  user?: AuthUser | null;
  onChangeLang: (lang: UiLanguage) => void;
  hasProgress: boolean;
  onSelectTab: (tab: Exclude<TopPageTab, 'reader'>) => void;
  onOpenReader: () => void;
  onOpenMemoir: (memoirId: string, startPage: number) => void;
  onOpenSection: (sectionId: string, startPage: number) => void;
  onOpenPageInPdf: (pdfPage: number) => void;
  onOpenAuth?: () => void;
}

export const AuthorsPage: React.FC<AuthorsPageProps> = ({
  lang,
  user = null,
  onChangeLang,
  hasProgress,
  onSelectTab,
  onOpenReader,
  onOpenMemoir,
  onOpenSection,
  onOpenPageInPdf,
  onOpenAuth,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#16263B]">
      <Navbar
        lang={lang}
        activeTab="authors"
        user={user}
        onChangeLang={onChangeLang}
        onSelectTab={onSelectTab}
        onOpenReader={onOpenReader}
        onOpenAuth={onOpenAuth}
        hasProgress={hasProgress}
      />

      {/* Page Header */}
      <section className="border-b border-[#16263B]/10 bg-[#F3EFE8]/60">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#C59B27]/10 px-3 py-1 text-xs font-semibold text-[#9E7A19]">
            <Users className="h-3.5 w-3.5" />
            <span>
              114–211 {t.pagesUnit} • {allMemoirs.length} {t.authorsCountWord}
            </span>
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold text-[#16263B] sm:text-5xl">
            {t.authorsPageTitle}
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#16263B]/70 sm:text-base">
            {t.authorsPageSubtitle}
          </p>
        </div>
      </section>

      {/* Grid of ALL 9 Memoir Authors */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Reveal variant="up">
          <MemoirsConstellation
            lang={lang}
            onOpenMemoir={(chapterId, pdfPage, memoirId) => {
              if (memoirId) {
                onOpenMemoir(memoirId, pdfPage);
              } else {
                onOpenSection(chapterId, pdfPage);
              }
            }}
          />
        </Reveal>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {allMemoirs.map((memoir, idx) => {
            const firstExcerpt =
              memoir.paragraphs.find((b) => b.type === 'paragraph')?.text ?? '';
            const mInfo = getLocalizedMemoirInfo(memoir, lang);

            return (
              <Reveal key={memoir.id} variant="up" delayMs={(idx % 3) * 75}>
              <article
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#16263B]/12 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-[#C59B27] hover:shadow-lg"
              >
                {/* Top Portrait + Identity */}
                <div
                  onClick={() => onOpenMemoir(memoir.id, memoir.startPage)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      onOpenMemoir(memoir.id, memoir.startPage);
                    }
                  }}
                  className="flex cursor-pointer items-start gap-4 p-5 pb-4"
                >
                  <div className="relative h-28 w-22 shrink-0 overflow-hidden rounded-xl border border-[#C59B27]/35 bg-[#F3EFE8] shadow-sm">
                    <img
                      src={memoir.portraitPath}
                      alt={mInfo.authorName}
                      loading="lazy"
                      className="h-full w-24 object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-bold text-[#C59B27]">
                        0{idx + 1}
                      </span>
                      <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#16263B]/70 ring-1 ring-[#16263B]/10">
                        {memoir.startPage}–{memoir.endPage} {t.pagesUnit}
                      </span>
                    </div>

                    <h2 className="mt-1.5 font-display text-xl font-bold leading-snug text-[#16263B] transition-colors group-hover:text-[#9E7A19]">
                      {mInfo.authorName}
                    </h2>

                    {mInfo.authorRole && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#16263B]/65">
                        {mInfo.authorRole}
                      </p>
                    )}
                  </div>
                </div>

                {/* Essay Title & Verbatim Opening Excerpt */}
                <div
                  onClick={() => onOpenMemoir(memoir.id, memoir.startPage)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      onOpenMemoir(memoir.id, memoir.startPage);
                    }
                  }}
                  className="flex-1 cursor-pointer px-5 pb-4"
                >
                  {mInfo.essayTitle && (
                    <h3 className="mb-2 font-display text-lg font-bold italic text-[#9E7A19]">
                      «{mInfo.essayTitle}»
                    </h3>
                  )}
                  {firstExcerpt && lang === 'kk' && (
                    <p className="line-clamp-3 font-serif text-[13.5px] leading-relaxed text-[#16263B]/75">
                      {firstExcerpt}
                    </p>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center justify-between gap-2 border-t border-[#16263B]/8 bg-[#FAF8F5]/70 px-5 py-3.5 text-xs">
                  <button
                    type="button"
                    onClick={() => onOpenMemoir(memoir.id, memoir.startPage)}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#16263B] transition-colors hover:text-[#9E7A19]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#C59B27]" />
                    <span>{t.readMemoirBtn}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenPageInPdf(memoir.startPage)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#16263B]/15 bg-white px-2.5 py-1 font-semibold text-[#16263B]/75 transition-colors hover:border-[#C59B27] hover:text-[#16263B]"
                  >
                    <FileText className="h-3 w-3 text-[#C59B27]" />
                    <span>[{memoir.startPage}-бет]</span>
                  </button>
                </div>
              </article>
              </Reveal>
            );
          })}
        </div>

        {/* Closing Sections of Part II (pp. 206-211: Эпилог & Шығарылым деректері) */}
        <div className="mt-12 border-t border-[#16263B]/10 pt-8">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-[#16263B]/55">
            {t.epilogueAndColophonNote}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                onOpenSection(epilogueChapter.id, epilogueChapter.startPage)
              }
              className="group flex items-center justify-between rounded-2xl border border-[#16263B]/12 bg-white p-5 text-left shadow-card transition-all hover:border-[#C59B27] hover:shadow-md"
            >
              <div>
                <p className="text-[11px] font-semibold text-[#C59B27]">
                  {epilogueChapter.startPage}–{epilogueChapter.endPage}{' '}
                  {t.pagesUnit}
                </p>
                <p className="mt-1 font-display text-2xl font-bold group-hover:text-[#9E7A19]">
                  {getLocalizedChapterTitle(epilogueChapter.id, epilogueChapter.title, lang)}
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-[#C59B27] transition-transform group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() =>
                onOpenSection(backMatterChapter.id, backMatterChapter.startPage)
              }
              className="group flex items-center justify-between rounded-2xl border border-[#16263B]/12 bg-white p-5 text-left shadow-card transition-all hover:border-[#C59B27] hover:shadow-md"
            >
              <div>
                <p className="text-[11px] font-semibold text-[#C59B27]">
                  {backMatterChapter.startPage}–{backMatterChapter.endPage}{' '}
                  {t.pagesUnit}
                </p>
                <p className="mt-1 font-display text-xl font-bold group-hover:text-[#9E7A19]">
                  {getLocalizedChapterTitle(backMatterChapter.id, backMatterChapter.title, lang)}
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-[#C59B27] transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

// Keep memoirsChapter referenced cleanly for external consumers if needed
export { memoirsChapter };
