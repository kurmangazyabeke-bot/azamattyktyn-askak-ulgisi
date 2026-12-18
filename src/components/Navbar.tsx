import React, { useState } from 'react';
import {
  BookOpen,
  Camera,
  FileText,
  Globe,
  Home,
  LogIn,
  Menu,
  Shield,
  User,
  Users,
  X,
} from 'lucide-react';
import { LOCALIZED_META } from '../data/bookTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import type { AuthUser } from '../types/articles';
import type { UiLanguage } from '../types/book';

export type TopPageTab =
  | 'home'
  | 'archive'
  | 'authors'
  | 'articles'
  | 'cabinet'
  | 'reader';

interface NavbarProps {
  lang: UiLanguage;
  activeTab: TopPageTab;
  user?: AuthUser | null;
  onChangeLang: (lang: UiLanguage) => void;
  onSelectTab: (tab: Exclude<TopPageTab, 'reader'>) => void;
  onOpenReader: () => void;
  onOpenAuth?: () => void;
  hasProgress: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  activeTab,
  user = null,
  onChangeLang,
  onSelectTab,
  onOpenReader,
  onOpenAuth,
  hasProgress,
}) => {
  const t = TRANSLATIONS[lang];
  const meta = LOCALIZED_META[lang];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navArticlesLabel =
    lang === 'en' ? 'Articles' : lang === 'ru' ? 'Статьи' : 'Мақалалар';
  const navCabinetLabel = user
    ? user.role === 'admin'
      ? lang === 'en'
        ? 'Admin'
        : lang === 'ru'
        ? 'Админ'
        : 'Әкімші'
      : lang === 'en'
      ? 'Cabinet'
      : lang === 'ru'
      ? 'Кабинет'
      : 'Кабинет'
    : lang === 'en'
    ? 'Sign In'
    : lang === 'ru'
    ? 'Войти'
    : 'Кіру';

  const handleNavClick = (tab: Exclude<TopPageTab, 'reader'>) => {
    setMobileMenuOpen(false);
    onSelectTab(tab);
  };

  const handleReadClick = () => {
    setMobileMenuOpen(false);
    onOpenReader();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#16263B]/10 bg-[#FAF8F5]/95 backdrop-blur-md">
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C59B27] to-transparent opacity-70" />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3.5 py-3 sm:px-6 lg:px-8">
        {/* Brand / Book Monogram */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="group flex min-w-0 items-center gap-2.5 text-left focus:outline-none sm:gap-3"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#C59B27]/50 bg-[#16263B] text-[#FAF8F5] shadow-sm transition-transform group-hover:scale-[1.02] sm:h-9 sm:w-9">
            <BookOpen className="h-4 w-4 text-[#C59B27]" />
          </div>
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-display text-base font-bold tracking-tight text-[#16263B] sm:text-xl">
              {meta.title}
            </span>
            <span className="hidden text-[11px] font-medium tracking-wider text-[#16263B]/60 uppercase sm:block">
              {meta.author}
            </span>
          </div>
        </button>

        {/* Desktop Unified Navigation */}
        <nav className="hidden items-center gap-1.5 md:flex">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'home'
                ? 'bg-[#16263B]/10 font-semibold text-[#16263B]'
                : 'text-[#16263B]/70 hover:text-[#16263B]'
            }`}
          >
            <Home className="h-3.5 w-3.5 text-[#C59B27]" />
            <span>{t.navHome}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('archive')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'archive'
                ? 'bg-[#16263B]/10 font-semibold text-[#16263B]'
                : 'text-[#16263B]/70 hover:text-[#16263B]'
            }`}
          >
            <Camera className="h-3.5 w-3.5 text-[#C59B27]" />
            <span>{t.navArchive}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('authors')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'authors'
                ? 'bg-[#16263B]/10 font-semibold text-[#16263B]'
                : 'text-[#16263B]/70 hover:text-[#16263B]'
            }`}
          >
            <Users className="h-3.5 w-3.5 text-[#C59B27]" />
            <span>{t.navAuthors}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('articles')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
              activeTab === 'articles'
                ? 'bg-[#16263B]/10 font-semibold text-[#16263B]'
                : 'text-[#16263B]/70 hover:text-[#16263B]'
            }`}
          >
            <FileText className="h-3.5 w-3.5 text-[#C59B27]" />
            <span>{navArticlesLabel}</span>
          </button>
        </nav>

        {/* Right Controls: Language Switcher + Desktop Read CTA + Mobile Hamburger Button */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <div
            className="inline-flex items-center rounded-full border border-[#16263B]/15 bg-white/85 p-0.5 shadow-sm"
            role="group"
            aria-label="Language"
          >
            <Globe className="ml-2 mr-1 hidden h-3.5 w-3.5 text-[#C59B27] sm:block" />
            {(
              [
                ['kk', 'ҚАЗ'],
                ['ru', 'РУС'],
                ['en', 'ENG'],
              ] as Array<[UiLanguage, string]>
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`rounded-full px-2 py-1 text-[11px] font-semibold transition-all sm:px-2.5 sm:text-xs ${
                  lang === code
                    ? 'bg-[#16263B] text-[#FAF8F5] shadow-sm'
                    : 'text-[#16263B]/65 hover:text-[#16263B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (!user && onOpenAuth) {
                onOpenAuth();
              } else {
                handleNavClick('cabinet');
              }
            }}
            className={`hidden items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-all md:inline-flex ${
              activeTab === 'cabinet'
                ? 'border-[#C59B27] bg-[#C59B27]/15 text-[#16263B]'
                : 'border-[#16263B]/15 bg-white text-[#16263B] hover:border-[#C59B27]'
            }`}
          >
            {user?.role === 'admin' ? (
              <Shield className="h-3.5 w-3.5 text-[#C59B27]" />
            ) : user ? (
              <User className="h-3.5 w-3.5 text-[#C59B27]" />
            ) : (
              <LogIn className="h-3.5 w-3.5 text-[#C59B27]" />
            )}
            <span>{navCabinetLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleReadClick}
            className={`hidden items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all md:inline-flex ${
              activeTab === 'reader'
                ? 'bg-[#C59B27] text-[#16263B] shadow-sm'
                : 'bg-[#16263B] text-[#FAF8F5] hover:bg-[#223754]'
            }`}
          >
            <BookOpen
              className={`h-3.5 w-3.5 ${
                activeTab === 'reader' ? 'text-[#16263B]' : 'text-[#C59B27]'
              }`}
            />
            <span>{hasProgress ? t.continueReading : t.navRead}</span>
          </button>

          {/* Mobile Menu Toggle Button (☰ / X) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={lang === 'kk' ? 'Мәзірді ашу' : 'Открыть меню'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#16263B]/15 bg-white text-[#16263B] shadow-sm transition-colors hover:border-[#C59B27] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5 text-[#16263B]" />
            ) : (
              <Menu className="h-5 w-5 text-[#16263B]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="animate-mode-reveal border-t border-[#16263B]/10 bg-[#FAF8F5] px-4 py-3 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-colors ${
                activeTab === 'home'
                  ? 'bg-[#16263B] text-[#FAF8F5]'
                  : 'bg-white text-[#16263B] ring-1 ring-[#16263B]/10 hover:bg-[#F3EFE8]'
              }`}
            >
              <Home className="h-4 w-4 text-[#C59B27]" />
              <span>{t.navHome}</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('archive')}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-colors ${
                activeTab === 'archive'
                  ? 'bg-[#16263B] text-[#FAF8F5]'
                  : 'bg-white text-[#16263B] ring-1 ring-[#16263B]/10 hover:bg-[#F3EFE8]'
              }`}
            >
              <Camera className="h-4 w-4 text-[#C59B27]" />
              <span>{t.navArchive}</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('authors')}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-colors ${
                activeTab === 'authors'
                  ? 'bg-[#16263B] text-[#FAF8F5]'
                  : 'bg-white text-[#16263B] ring-1 ring-[#16263B]/10 hover:bg-[#F3EFE8]'
              }`}
            >
              <Users className="h-4 w-4 text-[#C59B27]" />
              <span>{t.navAuthors}</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('articles')}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-colors ${
                activeTab === 'articles'
                  ? 'bg-[#16263B] text-[#FAF8F5]'
                  : 'bg-white text-[#16263B] ring-1 ring-[#16263B]/10 hover:bg-[#F3EFE8]'
              }`}
            >
              <FileText className="h-4 w-4 text-[#C59B27]" />
              <span>{navArticlesLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (!user && onOpenAuth) {
                  onOpenAuth();
                } else {
                  handleNavClick('cabinet');
                }
              }}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-colors ${
                activeTab === 'cabinet'
                  ? 'bg-[#16263B] text-[#FAF8F5]'
                  : 'bg-white text-[#16263B] ring-1 ring-[#16263B]/10 hover:bg-[#F3EFE8]'
              }`}
            >
              {user?.role === 'admin' ? (
                <Shield className="h-4 w-4 text-[#C59B27]" />
              ) : user ? (
                <User className="h-4 w-4 text-[#C59B27]" />
              ) : (
                <LogIn className="h-4 w-4 text-[#C59B27]" />
              )}
              <span>{navCabinetLabel}</span>
            </button>

            <button
              type="button"
              onClick={handleReadClick}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-colors ${
                activeTab === 'reader'
                  ? 'bg-[#C59B27] text-[#16263B]'
                  : 'bg-[#16263B] text-[#FAF8F5]'
              }`}
            >
              <BookOpen
                className={`h-4 w-4 ${
                  activeTab === 'reader' ? 'text-[#16263B]' : 'text-[#C59B27]'
                }`}
              />
              <span>{hasProgress ? t.continueReading : t.startReading}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
