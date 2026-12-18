import React, { useMemo, useState } from 'react';
import { BookOpen, FilePlus2, Search } from 'lucide-react';
import type { AuthUser, CommunityArticle } from '../types/articles';
import type { UiLanguage } from '../types/book';
import { ArticleCard } from './ArticleCard';
import { ArticleReaderModal } from './ArticleReaderModal';
import { Navbar, type TopPageTab } from './Navbar';
import { Reveal } from './Reveal';

interface ArticlesPageProps {
  lang: UiLanguage;
  user: AuthUser | null;
  articles: CommunityArticle[];
  hasProgress: boolean;
  onChangeLang: (lang: UiLanguage) => void;
  onSelectTab: (tab: Exclude<TopPageTab, 'reader'>) => void;
  onOpenReader: () => void;
  onOpenAuth: () => void;
}

const COPY: Record<
  UiLanguage,
  {
    badge: string;
    title: string;
    subtitle: string;
    submitCta: string;
    searchPlaceholder: string;
    emptyTitle: string;
    emptyDesc: string;
    countLabel: string;
  }
> = {
  kk: {
    badge: 'ОҚЫРМАНДАР МАҚАЛАЛАРЫ',
    title: 'Барлық мақалалар',
    subtitle:
      'Әкімші модерациясынан өтіп, сайтта жарияланған барлық мақалалар мен естеліктер жинағы.',
    submitCta: 'Мақала жіберу',
    searchPlaceholder: 'Мақала атауы немесе автор бойынша іздеу...',
    emptyTitle: 'Әзірге жарияланған мақалалар жоқ',
    emptyDesc: 'Алғашқы болып өз мақалаңызды жеке кабинет арқылы жіберіңіз.',
    countLabel: 'мақала',
  },
  ru: {
    badge: 'СТАТЬИ ЧИТАТЕЛЕЙ',
    title: 'Все статьи',
    subtitle:
      'Полный архив статей и воспоминаний, прошедших модерацию и опубликованных на платформе.',
    submitCta: 'Отправить статью',
    searchPlaceholder: 'Поиск по названию или автору...',
    emptyTitle: 'Пока нет опубликованных статей',
    emptyDesc: 'Станьте первым, кто отправит статью через личный кабинет.',
    countLabel: 'статей',
  },
  en: {
    badge: 'COMMUNITY ARTICLES',
    title: 'All Articles',
    subtitle:
      'Complete archive of community articles and memoirs reviewed and published on the platform.',
    submitCta: 'Submit Article',
    searchPlaceholder: 'Search by title or author...',
    emptyTitle: 'No published articles yet',
    emptyDesc: 'Be the first to submit an article through your personal cabinet.',
    countLabel: 'articles',
  },
};

export const ArticlesPage: React.FC<ArticlesPageProps> = ({
  lang,
  user,
  articles,
  hasProgress,
  onChangeLang,
  onSelectTab,
  onOpenReader,
  onOpenAuth,
}) => {
  const c = COPY[lang];
  const [query, setQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<CommunityArticle | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.authorName.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q)
    );
  }, [articles, query]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#16263B]">
      <Navbar
        lang={lang}
        activeTab="articles"
        user={user}
        onChangeLang={onChangeLang}
        onSelectTab={onSelectTab}
        onOpenReader={onOpenReader}
        onOpenAuth={onOpenAuth}
        hasProgress={hasProgress}
      />

      {/* Page Header */}
      <section className="border-b border-[#16263B]/10 bg-[#F3EFE8]/70">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#C59B27]/10 px-3 py-1 text-xs font-semibold text-[#9E7A19]">
                <BookOpen className="h-3.5 w-3.5" />
                <span>
                  {c.badge} • {articles.length} {c.countLabel}
                </span>
              </div>
              <h1 className="mt-3 font-display text-4xl font-bold text-[#16263B] sm:text-5xl">
                {c.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#16263B]/70 sm:text-base">
                {c.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab('cabinet')}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-[#16263B] px-5 py-3 text-xs font-semibold text-[#FAF8F5] shadow-md transition-all hover:bg-[#1E314A] sm:self-auto sm:text-sm"
            >
              <FilePlus2 className="h-4 w-4 text-[#D9B650]" />
              <span>{c.submitCta}</span>
            </button>
          </div>

          {/* Search input */}
          {articles.length > 0 && (
            <div className="relative mt-6 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#16263B]/45" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={c.searchPlaceholder}
                className="w-full rounded-xl border border-[#16263B]/15 bg-white py-2.5 pl-10 pr-4 text-sm text-[#16263B] outline-none transition-colors focus:border-[#C59B27]"
              />
            </div>
          )}
        </div>
      </section>

      {/* All Articles 3-column Grid */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {filtered.length === 0 ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-[#16263B]/12 bg-white p-10 text-center shadow-card">
            <BookOpen className="mx-auto h-10 w-10 text-[#C59B27]" />
            <h2 className="mt-4 font-display text-2xl font-bold text-[#16263B]">
              {c.emptyTitle}
            </h2>
            <p className="mt-2 text-sm text-[#16263B]/65">{c.emptyDesc}</p>
            <button
              type="button"
              onClick={() => onSelectTab('cabinet')}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#16263B] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] hover:bg-[#1E314A]"
            >
              <FilePlus2 className="h-4 w-4 text-[#D9B650]" />
              <span>{c.submitCta}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((art, idx) => (
              <Reveal key={art.id} variant="up" delayMs={(idx % 3) * 70}>
                <ArticleCard article={art} lang={lang} onRead={setActiveArticle} />
              </Reveal>
            ))}
          </div>
        )}
      </main>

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
