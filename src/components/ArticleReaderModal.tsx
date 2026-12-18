import React, { useEffect } from 'react';
import { BookOpen, Calendar, User, X } from 'lucide-react';
import type { CommunityArticle } from '../types/articles';
import type { UiLanguage } from '../types/book';

interface ArticleReaderModalProps {
  article: CommunityArticle;
  lang: UiLanguage;
  onClose: () => void;
}

const LABELS: Record<
  UiLanguage,
  {
    badge: string;
    authorLabel: string;
    publishedLabel: string;
    closeBtn: string;
  }
> = {
  kk: {
    badge: 'ОҚЫРМАН МАҚАЛАСЫ',
    authorLabel: 'Авторы',
    publishedLabel: 'Жарияланған күні',
    closeBtn: 'Жабу',
  },
  ru: {
    badge: 'СТАТЬЯ ЧИТАТЕЛЯ',
    authorLabel: 'Автор',
    publishedLabel: 'Дата публикации',
    closeBtn: 'Закрыть',
  },
  en: {
    badge: 'COMMUNITY ARTICLE',
    authorLabel: 'Author',
    publishedLabel: 'Published',
    closeBtn: 'Close',
  },
};

export const ArticleReaderModal: React.FC<ArticleReaderModalProps> = ({
  article,
  lang,
  onClose,
}) => {
  const l = LABELS[lang];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const dateText = new Date(article.publishedAt || article.createdAt).toLocaleDateString(
    lang === 'en' ? 'en-US' : lang === 'ru' ? 'ru-RU' : 'kk-KZ',
    { year: 'numeric', month: 'long', day: 'numeric' }
  );

  const paragraphs = article.content
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D1827]/75 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#C59B27]/35 bg-[#FAF8F5] text-[#16263B] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#16263B]/10 bg-[#16263B] px-5 py-3.5 text-[#FAF8F5] sm:px-7">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#D9B650]">
            <BookOpen className="h-4 w-4" />
            <span>{l.badge}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={l.closeBtn}
            className="rounded-lg p-1.5 text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            {article.coverUrl ? (
              <div className="mx-auto w-36 shrink-0 overflow-hidden rounded-xl border border-[#C59B27]/40 bg-[#F3EFE8] shadow-md sm:mx-0 sm:w-40">
                <img
                  src={article.coverUrl}
                  alt={article.title}
                  className="aspect-[3/4] h-full w-full object-cover"
                />
              </div>
            ) : (
              <div className="mx-auto flex aspect-[3/4] w-36 shrink-0 flex-col items-center justify-center rounded-xl border border-[#C59B27]/35 bg-[#16263B] p-4 text-center text-[#D9B650] shadow-md sm:mx-0 sm:w-40">
                <BookOpen className="h-8 w-8" />
                <span className="mt-2 font-display text-xs font-semibold text-white/85 line-clamp-3">
                  {article.title}
                </span>
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h2 className="font-display text-2xl font-bold leading-tight text-[#16263B] sm:text-3xl">
                {article.title}
              </h2>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#16263B]/70">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#16263B]">
                  <User className="h-3.5 w-3.5 text-[#C59B27]" />
                  {article.authorName}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#C59B27]" />
                  {dateText}
                </span>
              </div>

              {article.authorRole && (
                <p className="mt-1.5 text-xs italic text-[#16263B]/65">
                  {article.authorRole}
                </p>
              )}

              <div className="mt-4 rounded-xl border border-[#C59B27]/25 bg-[#F3EFE8]/80 px-4 py-3 font-serif text-sm italic leading-relaxed text-[#16263B]/85">
                {article.summary}
              </div>
            </div>
          </div>

          {/* Full Text */}
          <div className="mt-7 space-y-4 border-t border-[#16263B]/10 pt-6 font-serif text-base leading-[1.85] text-[#16263B]/90">
            {paragraphs.map((para, idx) => (
              <p key={idx} className="indent-6">
                {para}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
