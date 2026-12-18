import React, { useMemo, useState } from 'react';
import { Camera, FileText, LayoutGrid, Search, SlidersHorizontal, ZoomIn } from 'lucide-react';
import { archiveImages } from '../data/bookData';
import { getLocalizedArchiveCaption } from '../data/bookTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import type { AuthUser } from '../types/articles';
import type { BookImageItem, UiLanguage } from '../types/book';
import { Navbar, type TopPageTab } from './Navbar';
import { PhotoArchiveCarousel } from './PhotoArchiveCarousel';
import { PhotoLightbox } from './PhotoLightbox';

interface PhotoArchivePageProps {
  lang: UiLanguage;
  user?: AuthUser | null;
  onChangeLang: (lang: UiLanguage) => void;
  hasProgress: boolean;
  onSelectTab: (tab: Exclude<TopPageTab, 'reader'>) => void;
  onOpenReader: () => void;
  onOpenPageInPdf: (pdfPage: number) => void;
  onOpenAuth?: () => void;
}

export const PhotoArchivePage: React.FC<PhotoArchivePageProps> = ({
  lang,
  user = null,
  onChangeLang,
  hasProgress,
  onSelectTab,
  onOpenReader,
  onOpenPageInPdf,
  onOpenAuth,
}) => {
  const t = TRANSLATIONS[lang];
  const [filterQuery, setFilterQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<'carousel' | 'grid'>('carousel');
  const [lightboxState, setLightboxState] = useState<{
    index: number;
    showOriginalPage: boolean;
  } | null>(null);

  const filteredImages = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return archiveImages;
    return archiveImages.filter((img) => {
      const locCaption = getLocalizedArchiveCaption(img.id, img.caption, lang);
      return (
        img.caption.toLowerCase().includes(q) ||
        locCaption.toLowerCase().includes(q) ||
        String(img.pdfPage).includes(q)
      );
    });
  }, [filterQuery, lang]);

  const handleOpenLightboxForImage = (
    img: BookImageItem,
    openOriginalPage = false
  ) => {
    const globalIdx = archiveImages.findIndex((a) => a.id === img.id);
    if (globalIdx >= 0) {
      setLightboxState({
        index: globalIdx,
        showOriginalPage: openOriginalPage,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#16263B]">
      <Navbar
        lang={lang}
        activeTab="archive"
        user={user}
        onChangeLang={onChangeLang}
        onSelectTab={onSelectTab}
        onOpenReader={onOpenReader}
        onOpenAuth={onOpenAuth}
        hasProgress={hasProgress}
      />

      {/* Page Header */}
      <section className="border-b border-[#16263B]/10 bg-[#F3EFE8]/60">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B27]/40 bg-[#C59B27]/10 px-3 py-1 text-xs font-semibold text-[#9E7A19]">
                <Camera className="h-3.5 w-3.5" />
                <span>
                  98–113 {t.pagesUnit} • {archiveImages.length}{' '}
                  {t.photosCountWord}
                </span>
              </div>
              <h1 className="mt-3 font-display text-4xl font-bold text-[#16263B] sm:text-5xl">
                {t.photoArchivePageTitle}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#16263B]/70 sm:text-base">
                {t.photoArchivePageSubtitle}
              </p>
            </div>

            {/* Search + Carousel/Grid View Toggle */}
            <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center md:w-auto">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#16263B]/15 bg-white px-3.5 py-2.5 shadow-sm focus-within:border-[#C59B27] md:w-72">
                <Search className="h-4 w-4 shrink-0 text-[#C59B27]" />
                <input
                  type="text"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder={t.photoArchiveFilterPlaceholder}
                  className="w-full bg-transparent text-xs outline-none placeholder:text-[#16263B]/45 sm:text-sm"
                />
                {filterQuery && (
                  <button
                    type="button"
                    onClick={() => setFilterQuery('')}
                    className="text-xs font-bold text-[#16263B]/50 hover:text-[#16263B]"
                  >
                    ×
                  </button>
                )}
              </div>

              <div className="inline-flex self-start rounded-xl border border-[#16263B]/15 bg-white p-1 shadow-sm sm:self-auto">
                <button
                  type="button"
                  onClick={() => setLayoutMode('carousel')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    layoutMode === 'carousel'
                      ? 'bg-[#16263B] text-[#FAF8F5]'
                      : 'text-[#16263B]/65 hover:text-[#16263B]'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#C59B27]" />
                  <span>
                    {lang === 'kk'
                      ? 'Карусель'
                      : lang === 'ru'
                      ? 'Карусель'
                      : 'Carousel'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode('grid')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    layoutMode === 'grid'
                      ? 'bg-[#16263B] text-[#FAF8F5]'
                      : 'text-[#16263B]/65 hover:text-[#16263B]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-[#C59B27]" />
                  <span>
                    {lang === 'kk' ? 'Тор' : lang === 'ru' ? 'Сетка' : 'Grid'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: 3D Carousel (default) or Full Grid */}
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {filteredImages.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#16263B]/60">
            {t.searchNoResults}
          </div>
        ) : layoutMode === 'carousel' ? (
          <PhotoArchiveCarousel
            images={filteredImages}
            lang={lang}
            onOpenLightbox={handleOpenLightboxForImage}
            onOpenPageInPdf={onOpenPageInPdf}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredImages.map((photo) => {
              const globalIdx = archiveImages.findIndex(
                (a) => a.id === photo.id
              );
              return (
                <figure
                  key={photo.id}
                  className="group flex flex-col overflow-hidden rounded-[22px] border border-[#16263B]/12 bg-white shadow-card transition-all hover:-translate-y-1 hover:border-[#C59B27] hover:shadow-lg"
                >
                  <div
                    onClick={() => handleOpenLightboxForImage(photo, false)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        handleOpenLightboxForImage(photo, false);
                      }
                    }}
                    className="relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-[#16263B]/5"
                  >
                    <img
                      src={photo.path}
                      alt={photo.caption}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#16263B] shadow-sm">
                      {lang === 'kk'
                        ? `${photo.pdfPage}-бет`
                        : `Стр. ${photo.pdfPage}`}
                    </span>
                    <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#16263B]/80 text-[#D9B650] opacity-0 transition-opacity group-hover:opacity-100">
                      <ZoomIn className="h-4 w-4" />
                    </span>
                  </div>

                  <figcaption className="flex flex-1 flex-col justify-between p-5">
                    <p className="font-serif text-[14.5px] leading-relaxed text-[#16263B]/90">
                      {getLocalizedArchiveCaption(photo.id, photo.caption, lang)}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-[#16263B]/8 pt-3 text-xs">
                      <span className="text-[#16263B]/45">
                        #{globalIdx + 1} / {archiveImages.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenPageInPdf(photo.pdfPage)}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#9E7A19] transition-colors hover:text-[#16263B]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>{t.openPageInPdfReaderBtn}</span>
                      </button>
                    </div>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}
      </main>

      {/* Lightbox with «Бұл бетті PDF-тен ашу» button */}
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
    </div>
  );
};
