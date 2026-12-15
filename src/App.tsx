import React, { useState } from 'react';
import { AmbientBookBackdrop } from './components/AmbientBookBackdrop';
import { AuthorsPage } from './components/AuthorsPage';
import { HomePage } from './components/HomePage';
import type { TopPageTab } from './components/Navbar';
import { PhotoArchivePage } from './components/PhotoArchivePage';
import { ReaderView } from './components/ReaderView';
import {
  getMemoirByPage,
  getSectionByPage,
  memoirsChapter,
  prefaceChapter,
} from './data/bookData';
import {
  readStoredProgress,
  useReadingProgress,
} from './hooks/useReadingProgress';
import type {
  ReaderViewMode,
  ReadingProgress,
  UiLanguage,
} from './types/book';

type AppRoute =
  | { view: 'home' }
  | { view: 'archive' }
  | { view: 'authors' }
  | {
      view: 'reader';
      sectionId: string;
      targetPage?: number;
      targetMemoirId?: string | null;
      targetParagraphId?: string | null;
      targetScrollY?: number;
      initialViewMode?: ReaderViewMode;
      resumedProgress?: ReadingProgress | null;
    };

export const App: React.FC = () => {
  const [lang, setLang] = useState<UiLanguage>('kk');
  const { progress, saveProgress, clearProgress } = useReadingProgress();

  // Auto-restore reading position on revisit if saved progress exists in localStorage
  const [route, setRoute] = useState<AppRoute>(() => {
    const saved = readStoredProgress();
    if (saved) {
      return {
        view: 'reader',
        sectionId: saved.sectionId,
        targetPage: saved.pdfPage,
        targetMemoirId: saved.memoirId ?? null,
        targetParagraphId: saved.paragraphId ?? null,
        targetScrollY: saved.scrollY ?? 0,
        initialViewMode: saved.viewMode ?? 'text',
        resumedProgress: saved,
      };
    }
    return { view: 'home' };
  });

  const handleSelectTab = (tab: Exclude<TopPageTab, 'reader'>) => {
    setRoute({ view: tab });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenReader = (
    sectionId: string,
    pdfPage?: number,
    memoirId?: string | null,
    viewMode?: ReaderViewMode,
    paragraphId?: string | null
  ) => {
    const isResumingSaved =
      !paragraphId &&
      Boolean(progress) &&
      progress!.sectionId === sectionId &&
      progress!.pdfPage === pdfPage;

    setRoute({
      view: 'reader',
      sectionId,
      targetPage: pdfPage,
      targetMemoirId: memoirId ?? null,
      targetParagraphId:
        paragraphId !== undefined
          ? paragraphId
          : isResumingSaved
          ? progress?.paragraphId ?? null
          : null,
      targetScrollY:
        paragraphId !== undefined
          ? 0
          : isResumingSaved
          ? progress?.scrollY ?? 0
          : 0,
      initialViewMode:
        viewMode ?? (isResumingSaved ? progress?.viewMode ?? 'text' : 'text'),
      resumedProgress: isResumingSaved ? progress : null,
    });
  };

  const handleSmartOpenReader = () => {
    if (progress) {
      handleOpenReader(
        progress.sectionId,
        progress.pdfPage,
        progress.memoirId ?? null,
        progress.viewMode ?? 'text'
      );
    } else {
      handleOpenReader(prefaceChapter.id, prefaceChapter.startPage, null, 'text');
    }
  };

  const handleOpenPageInPdf = (pdfPage: number) => {
    const sec = getSectionByPage(pdfPage);
    const memoir = getMemoirByPage(pdfPage);
    handleOpenReader(sec.id, pdfPage, memoir?.id ?? null, 'pdf', null);
  };

  const renderView = () => {
    if (route.view === 'reader') {
      return (
        <div key="route-reader" className="animate-route-enter relative z-10">
          <ReaderView
            sectionId={route.sectionId}
            targetPage={route.targetPage}
            targetMemoirId={route.targetMemoirId}
            targetParagraphId={route.targetParagraphId}
            targetScrollY={route.targetScrollY}
            initialViewMode={route.initialViewMode}
            resumedProgress={route.resumedProgress}
            currentProgress={progress}
            lang={lang}
            onChangeLang={setLang}
            onSelectTab={handleSelectTab}
            onNavigateSection={handleOpenReader}
            onSaveProgress={saveProgress}
          />
        </div>
      );
    }

    if (route.view === 'archive') {
      return (
        <div key="route-archive" className="animate-route-enter relative z-10">
          <PhotoArchivePage
            lang={lang}
            onChangeLang={setLang}
            hasProgress={Boolean(progress)}
            onSelectTab={handleSelectTab}
            onOpenReader={handleSmartOpenReader}
            onOpenPageInPdf={handleOpenPageInPdf}
          />
        </div>
      );
    }

    if (route.view === 'authors') {
      return (
        <div key="route-authors" className="animate-route-enter relative z-10">
          <AuthorsPage
            lang={lang}
            onChangeLang={setLang}
            hasProgress={Boolean(progress)}
            onSelectTab={handleSelectTab}
            onOpenReader={handleSmartOpenReader}
            onOpenMemoir={(memoirId, startPage) =>
              handleOpenReader(memoirsChapter.id, startPage, memoirId, 'text', null)
            }
            onOpenSection={(sectionId, startPage) =>
              handleOpenReader(sectionId, startPage, null, 'text', null)
            }
            onOpenPageInPdf={handleOpenPageInPdf}
          />
        </div>
      );
    }

    return (
      <div key="route-home" className="animate-route-enter relative z-10">
        <HomePage
          lang={lang}
          onChangeLang={setLang}
          progress={progress}
          onClearProgress={clearProgress}
          onSelectTab={handleSelectTab}
          onOpenReader={(secId, page, memId) => handleOpenReader(secId, page, memId)}
          onOpenPageInPdf={handleOpenPageInPdf}
        />
      </div>
    );
  };

  return (
    <>
      <AmbientBookBackdrop />
      {renderView()}
    </>
  );
};

export default App;
