import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { CommunityArticle } from '../types/articles';
import type { UiLanguage } from '../types/book';

interface ArticleCardProps {
  article: CommunityArticle;
  lang: UiLanguage;
  onRead: (article: CommunityArticle) => void;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  lang,
  onRead,
}) => {
  const readBtnLabel =
    lang === 'en' ? 'Read Full' : lang === 'ru' ? 'Толық оқу' : 'Толық оқу';

  return (
    <article className="group flex h-full items-stretch gap-3.5 rounded-2xl border border-[#16263B]/12 bg-white p-3.5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-[#C59B27] hover:shadow-lg sm:gap-4 sm:p-4">
      {/* Left: Book / Article Cover */}
      <button
        type="button"
        onClick={() => onRead(article)}
        className="relative aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-xl border border-[#C59B27]/35 bg-[#F3EFE8] shadow-sm focus:outline-none sm:w-28"
      >
        {article.coverUrl ? (
          <img
            src={article.coverUrl}
            alt={article.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#16263B] p-2 text-center text-[#D9B650]">
            <BookOpen className="h-6 w-6" />
            <span className="mt-1.5 line-clamp-3 font-display text-[10px] font-semibold leading-tight text-white/85">
              {article.title}
            </span>
          </div>
        )}
      </button>

      {/* Right: Title, Author, Short Description + Small "Толық оқу" Button */}
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <p className="truncate text-[11px] font-semibold text-[#9E7A19]">
            {article.authorName}
          </p>
          <h3 className="mt-0.5 line-clamp-2 font-display text-base font-bold leading-snug text-[#16263B] transition-colors group-hover:text-[#9E7A19] sm:text-lg">
            {article.title}
          </h3>
          <p className="mt-1.5 line-clamp-3 font-serif text-xs leading-relaxed text-[#16263B]/75">
            {article.summary}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-end">
          <button
            type="button"
            onClick={() => onRead(article)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#C59B27]/50 bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-semibold text-[#16263B] transition-all hover:border-[#C59B27] hover:bg-[#16263B] hover:text-[#FAF8F5]"
          >
            <span>{readBtnLabel}</span>
            <ArrowRight className="h-3 w-3 text-[#C59B27]" />
          </button>
        </div>
      </div>
    </article>
  );
};
