import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileImage,
  FileText,
  Globe,
  HardDriveDownload,
  Image as ImageIcon,
  List,
  Minus,
  Plus,
  Quote,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  allChapters,
  allMemoirs,
  archiveImages,
  bookMetadata,
  formatResumeBannerMessage,
  getMainChapterIndex,
  getMemoirByPage,
  getSectionById,
  getSectionByPage,
  memoirsChapter,
  searchBookPassages,
} from '../data/bookData';
import {
  getLocalizedChapterTitle,
  getLocalizedMemoirInfo,
  LOCALIZED_META,
} from '../data/bookTranslations';
import { useReaderTools } from '../hooks/useReaderTools';
import type { SaveProgressPayload } from '../hooks/useReadingProgress';
import { TRANSLATIONS } from '../i18n/translations';
import type { AuthUser } from '../types/articles';
import type {
  BookImageItem,
  BookParagraphBlock,
  ReaderColumnWidth,
  ReaderTheme,
  ReaderViewMode,
  ReadingProgress,
  UiLanguage,
} from '../types/book';
import { BookPaperSheet } from './BookPaperSheet';
import { Navbar, type TopPageTab } from './Navbar';
import { PdfPageViewer } from './PdfPageViewer';
import { PhotoLightbox } from './PhotoLightbox';
import { QuoteCardModal, type QuoteCardInput } from './QuoteCardModal';

type DrawerTab = 'toc' | 'bookmarks' | 'quotes' | 'backup';

interface ReaderViewProps {
  sectionId: string;
  targetPage?: number;
  targetMemoirId?: string | null;
  targetParagraphId?: string | null;
  targetScrollY?: number;
  initialViewMode?: ReaderViewMode;
  resumedProgress?: ReadingProgress | null;
  currentProgress: ReadingProgress | null;
  lang: UiLanguage;
  user?: AuthUser | null;
  onChangeLang: (lang: UiLanguage) => void;
  onSelectTab: (tab: Exclude<TopPageTab, 'reader'>) => void;
  onOpenAuth?: () => void;
  onNavigateSection: (
    sectionId: string,
    pdfPage?: number,
    memoirId?: string | null,
    viewMode?: ReaderViewMode,
    paragraphId?: string | null
  ) => void;
  onSaveProgress: (payload: SaveProgressPayload) => void;
}

const THEME_STYLES: Record<
  ReaderTheme,
  {
    bg: string;
    headerBg: string;
    surface: string;
    text: string;
    muted: string;
    border: string;
  }
> = {
  light: {
    bg: 'bg-[#FAF8F5]',
    headerBg: 'bg-[#FAF8F5]/95',
    surface: 'bg-white',
    text: 'text-[#16263B]',
    muted: 'text-[#16263B]/60',
    border: 'border-[#16263B]/12',
  },
  sepia: {
    bg: 'bg-[#F4ECD8]',
    headerBg: 'bg-[#F4ECD8]/95',
    surface: 'bg-[#EFE4C8]',
    text: 'text-[#2B2118]',
    muted: 'text-[#2B2118]/65',
    border: 'border-[#2B2118]/15',
  },
  dark: {
    bg: 'bg-[#16263B]',
    headerBg: 'bg-[#16263B]/95',
    surface: 'bg-[#1E314A]',
    text: 'text-[#F3EFE8]',
    muted: 'text-[#F3EFE8]/65',
    border: 'border-white/12',
  },
};

const COLUMN_WIDTH_CLASS: Record<ReaderColumnWidth, string> = {
  narrow: 'max-w-[640px]',
  medium: 'max-w-[768px]',
  wide: 'max-w-[920px]',
};

const LINE_HEIGHT_OPTIONS = [1.5, 1.75, 1.95, 2.15];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedSnippet(snippet: string, query: string): React.ReactNode {
  const q = query.trim();
  if (q.length < 2) return snippet;
  const regex = new RegExp(`(${escapeRegExp(q)})`, 'gi');
  const parts = snippet.split(regex);
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark
        key={i}
        className="rounded bg-[#C59B27]/30 px-0.5 font-semibold text-[#16263B]"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

export const ReaderView: React.FC<ReaderViewProps> = ({
  sectionId,
  targetPage,
  targetMemoirId,
  targetParagraphId,
  targetScrollY,
  initialViewMode = 'text',
  resumedProgress,
  currentProgress,
  lang,
  user = null,
  onChangeLang,
  onSelectTab,
  onNavigateSection,
  onSaveProgress,
  onOpenAuth,
}) => {
  const t = TRANSLATIONS[lang];
  const section = getSectionById(sectionId);
  const sectionIdx = allChapters.findIndex((c) => c.id === section.id);
  const prevSection = sectionIdx > 0 ? allChapters[sectionIdx - 1] : null;
  const nextSection =
    sectionIdx >= 0 && sectionIdx < allChapters.length - 1
      ? allChapters[sectionIdx + 1]
      : null;

  const {
    settings,
    updateSettings,
    bookmarks,
    addBookmark,
    removeBookmark,
    quotes,
    addQuote,
    removeQuote,
    exportBackupJson,
    importBackupData,
  } = useReaderTools();

  const [viewMode, setViewMode] = useState<ReaderViewMode>(initialViewMode);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('toc');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [currentVisiblePage, setCurrentVisiblePage] = useState<number>(
    targetPage ?? section.startPage
  );
  const [currentParagraphId, setCurrentParagraphId] = useState<string | null>(
    targetParagraphId ?? null
  );
  const [highlightedParaId, setHighlightedParaId] = useState<string | null>(null);

  const [resumeBanner, setResumeBanner] = useState<ReadingProgress | null>(
    resumedProgress ?? null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Bookmark composer modal state
  const [bookmarkDraft, setBookmarkDraft] = useState<{
    sectionId: string;
    chapterTitle: string;
    pdfPage: number;
    memoirId: string | null;
    paragraphId: string | null;
    excerpt: string;
  } | null>(null);
  const [bookmarkNoteInput, setBookmarkNoteInput] = useState('');

  // Floating selection toolbar state for saving quotes / generating PNG card
  const [selectionPopup, setSelectionPopup] = useState<{
    text: string;
    top: number;
    left: number;
    pdfPage: number;
    paragraphId: string | null;
    chapterTitle: string;
  } | null>(null);

  // PNG Quote Card Generator modal
  const [quoteCardInput, setQuoteCardInput] = useState<QuoteCardInput | null>(null);

  // Lightbox for archive & author photos
  const [lightboxState, setLightboxState] = useState<{
    images: BookImageItem[];
    index: number;
  } | null>(null);

  // Track chapter turn direction for smooth 3D book page-turn animation
  const prevSectionIdxRef = useRef<number>(sectionIdx);
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev' | 'fade'>(
    'fade'
  );

  useEffect(() => {
    if (sectionIdx > prevSectionIdxRef.current) {
      setTurnDirection('next');
    } else if (sectionIdx < prevSectionIdxRef.current) {
      setTurnDirection('prev');
    } else {
      setTurnDirection('fade');
    }
    prevSectionIdxRef.current = sectionIdx;
  }, [sectionIdx]);

  const contentRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isRestoringRef = useRef<boolean>(false);
  const styles = THEME_STYLES[settings.theme];

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!resumeBanner) return;
    const timer = window.setTimeout(() => setResumeBanner(null), 9000);
    return () => window.clearTimeout(timer);
  }, [resumeBanner]);

  // Restore exact reading position (paragraphId -> scrollY -> memoirId -> pdfPage -> top)
  useEffect(() => {
    const initialPage = targetPage ?? section.startPage;
    setCurrentVisiblePage(initialPage);
    if (targetParagraphId) {
      setCurrentParagraphId(targetParagraphId);
    }

    if (viewMode === 'pdf') {
      onSaveProgress({
        pdfPage: initialPage,
        sectionId: getSectionByPage(initialPage).id,
        memoirId: getMemoirByPage(initialPage)?.id ?? null,
        viewMode: 'pdf',
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    isRestoringRef.current = true;
    const timer = window.setTimeout(() => {
      if (targetParagraphId) {
        const paraEl = document.getElementById(targetParagraphId);
        if (paraEl) {
          paraEl.scrollIntoView({ behavior: 'auto', block: 'center' });
          setHighlightedParaId(targetParagraphId);
          window.setTimeout(() => setHighlightedParaId(null), 2600);
          window.setTimeout(() => {
            isRestoringRef.current = false;
          }, 300);
          return;
        }
      }
      if (typeof targetScrollY === 'number' && targetScrollY > 40) {
        window.scrollTo({ top: targetScrollY, behavior: 'auto' });
        window.setTimeout(() => {
          isRestoringRef.current = false;
        }, 300);
        return;
      }
      if (targetMemoirId) {
        const memoirEl = document.getElementById(`reader-memoir-${targetMemoirId}`);
        if (memoirEl) {
          memoirEl.scrollIntoView({ behavior: 'auto', block: 'start' });
          window.setTimeout(() => {
            isRestoringRef.current = false;
          }, 300);
          return;
        }
      }
      if (targetPage && targetPage > section.startPage) {
        const pageEl = document.querySelector(`[data-pdf-page="${targetPage}"]`);
        if (pageEl) {
          pageEl.scrollIntoView({ behavior: 'auto', block: 'start' });
          window.setTimeout(() => {
            isRestoringRef.current = false;
          }, 300);
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
      window.setTimeout(() => {
        isRestoringRef.current = false;
      }, 250);
    }, 50);

    onSaveProgress({
      pdfPage: initialPage,
      sectionId: section.id,
      memoirId: targetMemoirId ?? getMemoirByPage(initialPage)?.id ?? null,
      paragraphId: targetParagraphId ?? null,
      scrollY: targetScrollY ?? 0,
      viewMode: 'text',
    });

    return () => window.clearTimeout(timer);
  }, [
    section.id,
    section.startPage,
    targetPage,
    targetMemoirId,
    targetParagraphId,
    targetScrollY,
    viewMode,
    onSaveProgress,
  ]);

  // Track visible paragraphId & PDF page via IntersectionObserver in Text Mode
  useEffect(() => {
    if (viewMode !== 'text') return;
    const container = contentRef.current;
    if (!container) return;
    const nodes = Array.from(
      container.querySelectorAll<HTMLElement>('[data-pdf-page]')
    );
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isRestoringRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const el = visible[0].target as HTMLElement;
          const pAttr = el.getAttribute('data-pdf-page');
          const paraId = el.getAttribute('data-paragraph-id') || el.id || null;
          if (pAttr) {
            const pageNum = Number(pAttr);
            if (!Number.isNaN(pageNum)) {
              setCurrentVisiblePage(pageNum);
              if (paraId) setCurrentParagraphId(paraId);
              onSaveProgress({
                pdfPage: pageNum,
                sectionId: section.id,
                memoirId: getMemoirByPage(pageNum)?.id ?? null,
                paragraphId: paraId,
                scrollY: window.scrollY,
                viewMode: 'text',
              });
            }
          }
        }
      },
      {
        rootMargin: '-12% 0px -68% 0px',
        threshold: 0,
      }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [section.id, viewMode, onSaveProgress]);

  // Debounced scrollY auto-save
  useEffect(() => {
    if (viewMode !== 'text') return;
    let debounceTimer: number | null = null;

    const handleScroll = () => {
      if (isRestoringRef.current) return;
      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        onSaveProgress({
          pdfPage: currentVisiblePage,
          sectionId: section.id,
          memoirId: getMemoirByPage(currentVisiblePage)?.id ?? null,
          paragraphId: currentParagraphId,
          scrollY: window.scrollY,
          viewMode: 'text',
        });
      }, 250);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (debounceTimer) window.clearTimeout(debounceTimer);
    };
  }, [
    viewMode,
    currentVisiblePage,
    currentParagraphId,
    section.id,
    onSaveProgress,
  ]);

  // Detect text selection inside the reader to show floating «Дәйексөзге сақтау» button
  useEffect(() => {
    if (viewMode !== 'text') {
      setSelectionPopup(null);
      return;
    }

    const handleSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        setSelectionPopup(null);
        return;
      }
      const text = sel.toString().replace(/\s+/g, ' ').trim();
      if (text.length < 8) {
        setSelectionPopup(null);
        return;
      }

      const anchorNode = sel.anchorNode;
      const container = contentRef.current;
      if (!anchorNode || !container || !container.contains(anchorNode)) {
        setSelectionPopup(null);
        return;
      }

      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        setSelectionPopup(null);
        return;
      }

      const startEl =
        anchorNode.nodeType === Node.ELEMENT_NODE
          ? (anchorNode as HTMLElement)
          : anchorNode.parentElement;
      const blockEl = startEl?.closest<HTMLElement>('[data-pdf-page]');
      const pageAttr = blockEl?.getAttribute('data-pdf-page');
      const pdfPage = pageAttr ? Number(pageAttr) : currentVisiblePage;
      const paragraphId = blockEl?.getAttribute('data-paragraph-id') ?? null;

      const memoir = getMemoirByPage(pdfPage);
      const sec = getSectionByPage(pdfPage);
      const chapterTitle = memoir
        ? `${sec.title} • ${memoir.authorName}`
        : sec.title;

      const popupWidth = 290;
      const rawLeft = rect.left + rect.width / 2;
      const clampedLeft = Math.min(
        window.innerWidth - popupWidth / 2 - 12,
        Math.max(popupWidth / 2 + 12, rawLeft)
      );
      const top = Math.max(70, rect.top - 52);

      setSelectionPopup({
        text,
        top,
        left: clampedLeft,
        pdfPage,
        paragraphId,
        chapterTitle,
      });
    };

    const handleMouseUp = () => {
      window.setTimeout(handleSelectionChange, 10);
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('keyup', handleMouseUp);
    document.addEventListener('touchend', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('keyup', handleMouseUp);
      document.removeEventListener('touchend', handleMouseUp);
    };
  }, [viewMode, currentVisiblePage]);

  // Synchronized mode switchers
  const switchToPdfMode = useCallback(
    (pdfPage: number) => {
      const clamped = Math.min(bookMetadata.totalPages, Math.max(1, pdfPage));
      const sec = getSectionByPage(clamped);
      setSelectionPopup(null);
      setCurrentVisiblePage(clamped);
      setViewMode('pdf');
      onSaveProgress({
        pdfPage: clamped,
        sectionId: sec.id,
        memoirId: getMemoirByPage(clamped)?.id ?? null,
        viewMode: 'pdf',
      });
    },
    [onSaveProgress]
  );

  const switchToTextModeOnPage = useCallback(
    (pdfPage: number, paragraphId?: string | null) => {
      const clamped = Math.min(bookMetadata.totalPages, Math.max(1, pdfPage));
      const sec = getSectionByPage(clamped);
      const memoir = getMemoirByPage(clamped);
      setCurrentVisiblePage(clamped);
      setViewMode('text');
      if (sec.id !== section.id || paragraphId) {
        onNavigateSection(
          sec.id,
          clamped,
          memoir?.id ?? null,
          'text',
          paragraphId ?? null
        );
      } else {
        window.setTimeout(() => {
          const el = document.querySelector(`[data-pdf-page="${clamped}"]`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 60);
        onSaveProgress({
          pdfPage: clamped,
          sectionId: sec.id,
          memoirId: memoir?.id ?? null,
          viewMode: 'text',
        });
      }
    },
    [section.id, onNavigateSection, onSaveProgress]
  );

  const handlePdfPageChange = useCallback(
    (newPage: number) => {
      const clamped = Math.min(bookMetadata.totalPages, Math.max(1, newPage));
      const sec = getSectionByPage(clamped);
      setCurrentVisiblePage(clamped);
      onSaveProgress({
        pdfPage: clamped,
        sectionId: sec.id,
        memoirId: getMemoirByPage(clamped)?.id ?? null,
        viewMode: 'pdf',
      });
    },
    [onSaveProgress]
  );

  const handleTextPageChange = useCallback(
    (newPage: number) => {
      const clamped = Math.min(bookMetadata.totalPages, Math.max(1, newPage));
      const sec = getSectionByPage(clamped);
      const memoir = getMemoirByPage(clamped);
      setSelectionPopup(null);
      setCurrentVisiblePage(clamped);
      setCurrentParagraphId(`page-${clamped}`);
      onSaveProgress({
        pdfPage: clamped,
        sectionId: sec.id,
        memoirId: memoir?.id ?? null,
        paragraphId: `page-${clamped}`,
        scrollY: 0,
        viewMode: 'text',
      });
    },
    [onSaveProgress]
  );

  // Open Bookmark Modal for either current page or a specific paragraph
  const openBookmarkComposer = useCallback(
    (opts?: { pdfPage?: number; paragraphId?: string | null; excerpt?: string }) => {
      const page = opts?.pdfPage ?? currentVisiblePage;
      const sec = getSectionByPage(page);
      const memoir = getMemoirByPage(page);
      const chapterTitle = memoir
        ? `${sec.title} • ${memoir.authorName}`
        : sec.title;
      setBookmarkNoteInput('');
      setBookmarkDraft({
        sectionId: sec.id,
        chapterTitle,
        pdfPage: page,
        memoirId: memoir?.id ?? null,
        paragraphId: opts?.paragraphId ?? currentParagraphId,
        excerpt:
          opts?.excerpt ??
          (lang === 'kk'
            ? `${chapterTitle}, ${page}-бет`
            : `${chapterTitle}, стр. ${page}`),
      });
    },
    [currentVisiblePage, currentParagraphId, lang]
  );

  const handleConfirmBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookmarkDraft) return;
    addBookmark({
      sectionId: bookmarkDraft.sectionId,
      chapterTitle: bookmarkDraft.chapterTitle,
      pdfPage: bookmarkDraft.pdfPage,
      memoirId: bookmarkDraft.memoirId,
      paragraphId: bookmarkDraft.paragraphId,
      excerpt: bookmarkDraft.excerpt,
      note: bookmarkNoteInput.trim(),
    });
    setBookmarkDraft(null);
    setBookmarkNoteInput('');
    showToast(t.bookmarkSavedToast);
  };

  // Save Quote from selection
  const handleSaveSelectedQuote = (openCardAfter = false) => {
    if (!selectionPopup) return;
    const sec = getSectionByPage(selectionPopup.pdfPage);
    const memoir = getMemoirByPage(selectionPopup.pdfPage);
    addQuote({
      text: selectionPopup.text,
      sectionId: sec.id,
      chapterTitle: selectionPopup.chapterTitle,
      pdfPage: selectionPopup.pdfPage,
      memoirId: memoir?.id ?? null,
      paragraphId: selectionPopup.paragraphId,
    });
    const cardPayload: QuoteCardInput = {
      text: selectionPopup.text,
      chapterTitle: selectionPopup.chapterTitle,
      pdfPage: selectionPopup.pdfPage,
    };
    window.getSelection()?.removeAllRanges();
    setSelectionPopup(null);
    showToast(t.quoteSavedToast);
    if (openCardAfter) {
      setQuoteCardInput(cardPayload);
    }
  };

  // Import backup JSON handler
  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = importBackupData(text);
      if (!res.ok) {
        showToast(t.importErrorToast);
        return;
      }
      if (res.data.readingProgress) {
        const rp = res.data.readingProgress;
        onSaveProgress({
          pdfPage: rp.pdfPage,
          sectionId: rp.sectionId,
          memoirId: rp.memoirId ?? null,
          paragraphId: rp.paragraphId ?? null,
          scrollY: rp.scrollY ?? 0,
          viewMode: rp.viewMode ?? 'text',
        });
        setResumeBanner(rp);
        onNavigateSection(
          rp.sectionId,
          rp.pdfPage,
          rp.memoirId ?? null,
          rp.viewMode ?? 'text',
          rp.paragraphId ?? null
        );
      }
      showToast(t.importSuccessToast);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  // Instant full-text search across every paragraph of extractedBook.json
  const searchResults = useMemo(
    () => searchBookPassages(searchQuery, 50),
    [searchQuery]
  );

  const progressPct = Math.min(
    100,
    Math.max(1, Math.round((currentVisiblePage / bookMetadata.totalPages) * 100))
  );

  const activeHeaderSection = getSectionByPage(currentVisiblePage);
  const mainChapterIdx = getMainChapterIndex(activeHeaderSection.id);

  // Set of bookmarked paragraphIds for visual bookmark indicators
  const bookmarkedParaSet = useMemo(
    () => new Set(bookmarks.map((b) => b.paragraphId).filter(Boolean)),
    [bookmarks]
  );

  // Render full unabridged text blocks with `[45-бет]` markers & per-paragraph bookmarking
  const renderParagraphBlocks = (
    blocks: BookParagraphBlock[],
    idPrefix: string
  ) => {
    let lastShownPage: number | null = null;
    return blocks.map((block, idx) => {
      if (block.type === 'chapter_title') return null;

      const paraId = `${idPrefix}-b-${idx}`;
      const isNewPage = block.pdfPageStart !== lastShownPage;
      lastShownPage = block.pdfPageStart;
      const isBookmarked = bookmarkedParaSet.has(paraId);
      const isHighlighted = highlightedParaId === paraId;

      const pageMarkerBadge =
        settings.showPageMarkers && isNewPage ? (
          <div className="mb-2.5 mt-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#C59B27]/20" />
            <button
              type="button"
              onClick={() => switchToPdfMode(block.pdfPageStart)}
              title={t.openPageInPdfHint}
              className="rounded-md border border-[#C59B27]/35 bg-[#C59B27]/10 px-2 py-0.5 font-sans text-[11px] font-semibold tracking-wide text-[#9E7A19] transition-colors hover:border-[#C59B27] hover:bg-[#C59B27] hover:text-white"
            >
              [{block.pdfPageStart}-бет]
            </button>
            <span className="h-px flex-1 bg-[#C59B27]/20" />
          </div>
        ) : null;

      if (block.type === 'subheading' || block.type === 'heading') {
        return (
          <div
            key={paraId}
            id={paraId}
            data-paragraph-id={paraId}
            data-pdf-page={block.pdfPageStart}
            className="mt-8 mb-3 scroll-mt-28"
          >
            {pageMarkerBadge}
            <h3 className="font-display text-2xl font-bold leading-snug">
              {block.text}
            </h3>
          </div>
        );
      }

      if (block.type === 'essay_title') {
        return (
          <h4
            key={paraId}
            id={paraId}
            data-paragraph-id={paraId}
            data-pdf-page={block.pdfPageStart}
            className="mb-5 scroll-mt-28 font-display text-2xl font-bold italic text-[#C59B27]"
          >
            {block.text}
          </h4>
        );
      }

      return (
        <div
          key={paraId}
          id={paraId}
          data-paragraph-id={paraId}
          data-pdf-page={block.pdfPageStart}
          className={`group relative scroll-mt-28 rounded-lg px-2 py-0.5 transition-colors duration-500 ${
            isHighlighted ? 'bg-[#C59B27]/20 ring-1 ring-[#C59B27]/50' : ''
          }`}
        >
          {pageMarkerBadge}

          <div className="relative">
            <button
              type="button"
              onClick={() =>
                openBookmarkComposer({
                  pdfPage: block.pdfPageStart,
                  paragraphId: paraId,
                  excerpt:
                    block.text.length > 140
                      ? `${block.text.slice(0, 140)}…`
                      : block.text,
                })
              }
              title={t.bookmarkParagraphTooltip}
              className={`absolute -left-7 top-1.5 hidden rounded p-1 transition-opacity sm:block ${
                isBookmarked
                  ? 'text-[#C59B27] opacity-100'
                  : 'text-[#C59B27]/60 opacity-0 hover:text-[#C59B27] group-hover:opacity-100'
              }`}
            >
              {isBookmarked ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <BookmarkPlus className="h-4 w-4" />
              )}
            </button>

            <p
              style={{
                fontSize: `${settings.fontSize}px`,
                lineHeight: settings.lineHeight,
              }}
              className="mb-4 indent-7 font-serif text-justify"
            >
              {block.text}
            </p>
          </div>
        </div>
      );
    });
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${styles.bg} ${styles.text}`}
    >
      {/* UNIFIED SITE NAVBAR (IDENTICAL ACROSS ALL PAGES + MOBILE MENU BUTTON) */}
      <Navbar
        lang={lang}
        activeTab="reader"
        user={user}
        onChangeLang={onChangeLang}
        onSelectTab={onSelectTab}
        onOpenReader={() => {}}
        onOpenAuth={onOpenAuth}
        hasProgress={Boolean(currentProgress)}
      />

      {/* ================================================================= */}
      {/* COMPACT READER CONTROLS SUB-BAR                                   */}
      {/* ================================================================= */}
      <div
        className={`sticky top-[58px] z-30 border-b backdrop-blur-md sm:top-[64px] ${styles.border} ${styles.headerBg}`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-1.5 px-2.5 py-2 sm:gap-2 sm:px-6 sm:py-2">
          {/* Left: TOC Drawer + Quick Bookmark */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDrawerTab('toc');
                setDrawerOpen(true);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${styles.border} hover:border-[#C59B27]`}
            >
              <List className="h-4 w-4 text-[#C59B27]" />
              <span className="hidden md:inline">{t.tableOfContents}</span>
            </button>

            <button
              type="button"
              onClick={() => openBookmarkComposer()}
              title={t.addBookmarkTitle}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-semibold transition-colors ${styles.border} hover:border-[#C59B27]`}
            >
              <BookmarkPlus className="h-4 w-4 text-[#C59B27]" />
              <span className="hidden xl:inline">{t.bookmarkPageBtn}</span>
            </button>
          </div>

          {/* Center: Synchronized Mode Switcher («Кітап мәтіні» | «PDF Түпнұсқа») */}
          <div className="flex items-center gap-3">
            <div
              className={`inline-flex items-center rounded-xl border p-0.5 shadow-sm ${
                settings.theme === 'dark'
                  ? 'border-white/15 bg-[#0E1928]'
                  : 'border-[#16263B]/15 bg-white'
              }`}
              role="tablist"
              aria-label="Reading mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'text'}
                onClick={() => {
                  if (viewMode !== 'text') {
                    switchToTextModeOnPage(currentVisiblePage);
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all sm:px-3 ${
                  viewMode === 'text'
                    ? 'bg-[#16263B] text-[#FAF8F5] shadow-sm'
                    : settings.theme === 'dark'
                    ? 'text-white/65 hover:text-white'
                    : 'text-[#16263B]/65 hover:text-[#16263B]'
                }`}
              >
                <BookOpen
                  className={`h-3.5 w-3.5 ${
                    viewMode === 'text' ? 'text-[#C59B27]' : ''
                  }`}
                />
                <span>{t.modeText}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'pdf'}
                onClick={() => {
                  if (viewMode !== 'pdf') {
                    switchToPdfMode(currentVisiblePage);
                  }
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all sm:px-3 ${
                  viewMode === 'pdf'
                    ? 'bg-[#16263B] text-[#FAF8F5] shadow-sm'
                    : settings.theme === 'dark'
                    ? 'text-white/65 hover:text-white'
                    : 'text-[#16263B]/65 hover:text-[#16263B]'
                }`}
              >
                <FileText
                  className={`h-3.5 w-3.5 ${
                    viewMode === 'pdf' ? 'text-[#C59B27]' : ''
                  }`}
                />
                <span>{t.modePdf}</span>
              </button>
            </div>

            <div className="hidden text-left xl:block">
              <p className="max-w-[190px] truncate font-display text-sm font-bold leading-tight">
                {getLocalizedChapterTitle(
                  activeHeaderSection.id,
                  activeHeaderSection.title,
                  lang
                )}
              </p>
              <p className={`text-[11px] font-medium ${styles.muted}`}>
                [{currentVisiblePage}-{t.pageWord}] • {progressPct}%
              </p>
            </div>
          </div>

          {/* Right: Search, Bookmarks/Quotes Drawer shortcuts, Aa Settings, Language */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.searchButton}
              title={t.searchButton}
              className={`rounded-lg border p-1.5 transition-colors ${styles.border} hover:border-[#C59B27]`}
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setDrawerTab('bookmarks');
                setDrawerOpen(true);
              }}
              aria-label={t.bookmarksTab}
              title={t.bookmarksTab}
              className={`relative rounded-lg border p-1.5 transition-colors ${styles.border} hover:border-[#C59B27]`}
            >
              <Bookmark className="h-4 w-4" />
              {bookmarks.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C59B27] px-1 text-[9px] font-bold text-white">
                  {bookmarks.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setDrawerTab('quotes');
                setDrawerOpen(true);
              }}
              aria-label={t.quotesTab}
              title={t.quotesTab}
              className={`relative hidden rounded-lg border p-1.5 transition-colors sm:inline-flex ${styles.border} hover:border-[#C59B27]`}
            >
              <Quote className="h-4 w-4" />
              {quotes.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C59B27] px-1 text-[9px] font-bold text-white">
                  {quotes.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              aria-label={t.typographySettings}
              title={t.typographySettings}
              className={`inline-flex items-center justify-center rounded-lg border px-2 py-1 text-xs font-bold transition-colors ${
                settingsOpen
                  ? 'border-[#C59B27] bg-[#C59B27]/15 text-[#C59B27]'
                  : `${styles.border} hover:border-[#C59B27]`
              }`}
            >
              Aa
            </button>
          </div>
        </div>

        {/* Thin Gold Reading Progress Bar */}
        <div className="h-[2px] w-full bg-[#C59B27]/15">
          <div
            className="h-full bg-[#C59B27] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* =============================================================== */}
        {/* 1. READER SETTINGS PANEL (Aa)                                   */}
        {/* =============================================================== */}
        {settingsOpen && (
          <div
            className={`border-t px-4 py-5 shadow-lg ${styles.border} ${styles.surface}`}
          >
            <div className="mx-auto grid max-w-5xl gap-5 text-xs sm:grid-cols-2 lg:grid-cols-4">
              {/* Theme: Светлая / Сепия / Тёмная */}
              <div>
                <p className={`mb-2 font-semibold ${styles.muted}`}>
                  {t.themeLabel}
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['light', t.themeLight, 'bg-[#FAF8F5] text-[#16263B]'],
                      ['sepia', t.themeSepia, 'bg-[#F4ECD8] text-[#2B2118]'],
                      ['dark', t.themeDark, 'bg-[#16263B] text-[#FAF8F5]'],
                    ] as Array<[ReaderTheme, string, string]>
                  ).map(([key, label, swatch]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => updateSettings({ theme: key })}
                      className={`rounded-lg border px-2 py-2 font-semibold transition-all ${swatch} ${
                        settings.theme === key
                          ? 'border-[#C59B27] ring-2 ring-[#C59B27]/40'
                          : 'border-[#16263B]/20'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size: 14–24px */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className={`font-semibold ${styles.muted}`}>
                    {t.fontSizeLabel}
                  </span>
                  <span className="font-bold text-[#C59B27]">
                    {settings.fontSize}px
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({
                        fontSize: Math.max(14, settings.fontSize - 1),
                      })
                    }
                    className={`rounded-lg border p-1.5 ${styles.border} hover:border-[#C59B27]`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <input
                    type="range"
                    min={14}
                    max={24}
                    step={1}
                    value={settings.fontSize}
                    onChange={(e) =>
                      updateSettings({ fontSize: Number(e.target.value) })
                    }
                    className="flex-1 accent-[#C59B27]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({
                        fontSize: Math.min(24, settings.fontSize + 1),
                      })
                    }
                    className={`rounded-lg border p-1.5 ${styles.border} hover:border-[#C59B27]`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Line Height */}
              <div>
                <p className={`mb-2 font-semibold ${styles.muted}`}>
                  {t.lineHeightLabel}
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {LINE_HEIGHT_OPTIONS.map((lh) => (
                    <button
                      key={lh}
                      type="button"
                      onClick={() => updateSettings({ lineHeight: lh })}
                      className={`rounded-lg border py-2 font-semibold transition-all ${
                        Math.abs(settings.lineHeight - lh) < 0.05
                          ? 'border-[#C59B27] bg-[#C59B27]/15 text-[#C59B27]'
                          : `${styles.border} hover:border-[#C59B27]`
                      }`}
                    >
                      {lh}
                    </button>
                  ))}
                </div>
              </div>

              {/* Column Width + Page Markers */}
              <div>
                <p className={`mb-2 font-semibold ${styles.muted}`}>
                  {t.columnWidthLabel}
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['narrow', t.widthNarrow],
                      ['medium', t.widthMedium],
                      ['wide', t.widthWide],
                    ] as Array<[ReaderColumnWidth, string]>
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => updateSettings({ columnWidth: key })}
                      className={`rounded-lg border px-2 py-2 font-semibold transition-all ${
                        settings.columnWidth === key
                          ? 'border-[#C59B27] bg-[#C59B27]/15 text-[#C59B27]'
                          : `${styles.border} hover:border-[#C59B27]`
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mx-auto mt-4 flex max-w-5xl items-center justify-between border-t border-current/10 pt-3 text-xs">
              <label className="flex cursor-pointer items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={settings.showPageMarkers}
                  onChange={(e) =>
                    updateSettings({ showPageMarkers: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#C59B27]"
                />
                <span>{t.showPageNumbers}</span>
              </label>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="font-semibold text-[#C59B27] hover:underline"
              >
                {t.closeLabel}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* AUTO-RESTORE RESUME BANNER                                        */}
      {/* ================================================================= */}
      {resumeBanner && (
        <div className="border-b border-[#C59B27]/35 bg-[#16263B] px-4 py-2.5 text-[#FAF8F5] shadow-md">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2.5">
              <BookmarkCheck className="h-4 w-4 shrink-0 text-[#C59B27]" />
              <span className="font-medium">
                {formatResumeBannerMessage(resumeBanner, lang)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setResumeBanner(null)}
              aria-label={t.closeLabel}
              className="rounded-md p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* FLOATING SELECTION POPOVER («Дәйексөзге сақтау» + PNG Card)       */}
      {/* ================================================================= */}
      {selectionPopup && (
        <div
          style={{
            top: `${selectionPopup.top}px`,
            left: `${selectionPopup.left}px`,
          }}
          onMouseDown={(e) => e.preventDefault()}
          className="animate-modal-pop fixed z-40 flex max-w-[calc(100vw-20px)] -translate-x-1/2 items-center gap-1 rounded-xl border border-[#C59B27]/60 bg-[#16263B] p-1 text-xs font-semibold text-[#FAF8F5] shadow-2xl"
        >
          <button
            type="button"
            onClick={() => handleSaveSelectedQuote(false)}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors hover:bg-[#223754]"
          >
            <Quote className="h-3.5 w-3.5 text-[#C59B27]" />
            <span>{t.saveToQuotesBtn}</span>
          </button>
          <span className="h-4 w-px bg-white/15" />
          <button
            type="button"
            onClick={() => handleSaveSelectedQuote(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C59B27] px-3 py-1.5 text-[#16263B] transition-colors hover:bg-[#D9B650]"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>{t.generateCardBtn}</span>
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 2: PDF ТҮПНҰСҚА (ORIGINAL PDF VIA PDFJS-DIST)                */}
      {/* ================================================================= */}
      {viewMode === 'pdf' ? (
        <div key="reader-pdf-mode" className="animate-mode-reveal">
          <PdfPageViewer
            pageNumber={currentVisiblePage}
            onChangePage={handlePdfPageChange}
            onSwitchToText={(p) => switchToTextModeOnPage(p)}
            lang={lang}
            theme={settings.theme}
          />
        </div>
      ) : (
        /* =============================================================== */
        /* MODE 1: КІТАП МӘТІНІ — INDIVIDUAL LINED BOOK PAGE WITH 3D FLIP  */
        /* =============================================================== */
        <main
          ref={contentRef}
          className={`mx-auto transition-all duration-200 ${
            COLUMN_WIDTH_CLASS[settings.columnWidth]
          }`}
        >
          <BookPaperSheet
            pageNumber={currentVisiblePage}
            settings={settings}
            lang={lang}
            bookmarkedParaSet={bookmarkedParaSet}
            highlightedParaId={highlightedParaId}
            onChangePage={handleTextPageChange}
            onSwitchToPdf={switchToPdfMode}
            onBookmarkParagraph={(opts) => openBookmarkComposer(opts)}
            onOpenLightbox={(images, index) =>
              setLightboxState({ images, index })
            }
          />
        </main>
      )}

      {/* ================================================================= */}
      {/* SIDE DRAWER: TOC | BOOKMARKS | QUOTES | EXPORT/IMPORT BACKUP      */}
      {/* ================================================================= */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0E1928]/60 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="animate-drawer-in relative z-10 flex h-full w-[92vw] max-w-md flex-col bg-[#FAF8F5] text-[#16263B] shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-[#16263B]/10 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#C59B27]" />
                <span className="font-display text-lg font-bold">
                  {LOCALIZED_META[lang].title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1 hover:bg-[#16263B]/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 4 Tabs */}
            <div className="grid grid-cols-4 border-b border-[#16263B]/10 bg-[#F3EFE8]/70 p-1 text-[11px] font-semibold">
              {(
                [
                  ['toc', t.tableOfContents, null],
                  ['bookmarks', t.bookmarksTab, bookmarks.length],
                  ['quotes', t.quotesTab, quotes.length],
                  ['backup', t.backupTab, null],
                ] as Array<[DrawerTab, string, number | null]>
              ).map(([tabKey, label, count]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setDrawerTab(tabKey)}
                  className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-2 transition-all ${
                    drawerTab === tabKey
                      ? 'bg-[#16263B] text-[#FAF8F5] shadow-sm'
                      : 'text-[#16263B]/70 hover:text-[#16263B]'
                  }`}
                >
                  <span className="truncate">{label}</span>
                  {count !== null && count > 0 && (
                    <span
                      className={`rounded-full px-1.5 text-[10px] ${
                        drawerTab === tabKey
                          ? 'bg-[#C59B27] text-[#16263B]'
                          : 'bg-[#16263B]/10 text-[#16263B]'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-4">
              {/* TAB 1: TABLE OF CONTENTS */}
              {drawerTab === 'toc' && (
                <div className="space-y-1">
                  {allChapters.map((ch) => {
                    const isActive = ch.id === activeHeaderSection.id;
                    const mIdx = getMainChapterIndex(ch.id);
                    return (
                      <div key={ch.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerOpen(false);
                            if (viewMode === 'pdf') {
                              handlePdfPageChange(ch.startPage);
                            } else {
                              onNavigateSection(
                                ch.id,
                                ch.startPage,
                                null,
                                'text',
                                null
                              );
                            }
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                            isActive
                              ? 'bg-[#16263B] font-semibold text-[#FAF8F5]'
                              : 'hover:bg-[#16263B]/8'
                          }`}
                        >
                          <span className="truncate">
                            {mIdx !== null ? `${mIdx}. ` : ''}
                            {getLocalizedChapterTitle(ch.id, ch.title, lang)}
                          </span>
                          <span
                            className={`shrink-0 text-xs ${
                              isActive ? 'text-[#D9B650]' : 'text-[#16263B]/50'
                            }`}
                          >
                            {ch.startPage}
                          </span>
                        </button>

                        {ch.id === memoirsChapter.id && (
                          <div className="ml-3 mt-1 space-y-0.5 border-l border-[#C59B27]/35 pl-3">
                            {allMemoirs.map((m) => (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  setDrawerOpen(false);
                                  if (viewMode === 'pdf') {
                                    handlePdfPageChange(m.startPage);
                                  } else {
                                    onNavigateSection(
                                      memoirsChapter.id,
                                      m.startPage,
                                      m.id,
                                      'text',
                                      null
                                    );
                                  }
                                }}
                                className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs text-[#16263B]/80 transition-colors hover:bg-[#C59B27]/15 hover:text-[#16263B]"
                              >
                                <span className="truncate">
                                  {getLocalizedMemoirInfo(m, lang).authorName}
                                </span>
                                <span className="shrink-0 text-[11px] text-[#16263B]/50">
                                  {m.startPage}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 2: BOOKMARKS (БЕТБЕЛГІЛЕР) */}
              {drawerTab === 'bookmarks' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      openBookmarkComposer();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16263B] px-4 py-2.5 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#223754]"
                  >
                    <BookmarkPlus className="h-4 w-4 text-[#C59B27]" />
                    <span>
                      {t.addBookmarkTitle} ([{currentVisiblePage}-бет])
                    </span>
                  </button>

                  {bookmarks.length === 0 ? (
                    <p className="py-10 text-center text-xs leading-relaxed text-[#16263B]/55">
                      {t.noBookmarksYet}
                    </p>
                  ) : (
                    bookmarks.map((bm) => (
                      <div
                        key={bm.id}
                        className="rounded-xl border border-[#16263B]/12 bg-white p-3.5 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-semibold text-[#16263B]">
                            {bm.chapterTitle}
                          </span>
                          <span className="shrink-0 rounded bg-[#C59B27]/15 px-2 py-0.5 font-semibold text-[#9E7A19]">
                            [{bm.pdfPage}-бет]
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 font-serif text-xs text-[#16263B]/75">
                          {bm.excerpt}
                        </p>
                        {bm.note && (
                          <p className="mt-2 rounded-lg bg-[#FAF8F5] px-2.5 py-1.5 text-xs italic text-[#16263B]/90 ring-1 ring-[#C59B27]/25">
                            {bm.note}
                          </p>
                        )}
                        <div className="mt-3 flex items-center justify-between border-t border-[#16263B]/8 pt-2 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              setDrawerOpen(false);
                              if (viewMode === 'pdf') {
                                handlePdfPageChange(bm.pdfPage);
                              } else {
                                onNavigateSection(
                                  bm.sectionId,
                                  bm.pdfPage,
                                  bm.memoirId ?? null,
                                  'text',
                                  bm.paragraphId ?? null
                                );
                              }
                            }}
                            className="font-semibold text-[#16263B] hover:text-[#C59B27]"
                          >
                            {t.goToLocationLabel} →
                          </button>
                          <button
                            type="button"
                            onClick={() => removeBookmark(bm.id)}
                            aria-label={t.deleteLabel}
                            className="rounded p-1 text-[#16263B]/45 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: QUOTES (ДӘЙЕКСӨЗДЕР) */}
              {drawerTab === 'quotes' && (
                <div className="space-y-3">
                  {quotes.length === 0 ? (
                    <p className="py-10 text-center text-xs leading-relaxed text-[#16263B]/55">
                      {t.noQuotesYet}
                    </p>
                  ) : (
                    quotes.map((qt) => (
                      <div
                        key={qt.id}
                        className="rounded-xl border border-[#16263B]/12 bg-white p-3.5 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-semibold text-[#16263B]">
                            {qt.chapterTitle}
                          </span>
                          <span className="shrink-0 rounded bg-[#C59B27]/15 px-2 py-0.5 font-semibold text-[#9E7A19]">
                            [{qt.pdfPage}-бет]
                          </span>
                        </div>
                        <blockquote className="mt-2 border-l-2 border-[#C59B27] pl-3 font-serif text-xs italic leading-relaxed text-[#16263B]/85">
                          «{qt.text}»
                        </blockquote>
                        <div className="mt-3 flex items-center justify-between border-t border-[#16263B]/8 pt-2 text-xs">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setDrawerOpen(false);
                                onNavigateSection(
                                  qt.sectionId,
                                  qt.pdfPage,
                                  qt.memoirId ?? null,
                                  'text',
                                  qt.paragraphId ?? null
                                );
                              }}
                              className="font-semibold text-[#16263B] hover:text-[#C59B27]"
                            >
                              {t.goToLocationLabel} →
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDrawerOpen(false);
                                setQuoteCardInput({
                                  text: qt.text,
                                  chapterTitle: qt.chapterTitle,
                                  pdfPage: qt.pdfPage,
                                });
                              }}
                              className="inline-flex items-center gap-1 font-semibold text-[#9E7A19] hover:underline"
                            >
                              <ImageIcon className="h-3.5 w-3.5" />
                              <span>PNG</span>
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeQuote(qt.id)}
                            aria-label={t.deleteLabel}
                            className="rounded p-1 text-[#16263B]/45 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 4: EXPORT / IMPORT BACKUP (progress.json) */}
              {drawerTab === 'backup' && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#16263B]/12 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2">
                      <HardDriveDownload className="h-4 w-4 text-[#C59B27]" />
                      <h4 className="font-display text-lg font-bold">
                        {t.backupTitle}
                      </h4>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#16263B]/70">
                      {t.backupDescription}
                    </p>

                    <dl className="mt-4 space-y-1.5 rounded-lg bg-[#FAF8F5] p-3 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-[#16263B]/60">
                          {t.backupStatsPosition}:
                        </dt>
                        <dd className="font-semibold">
                          [{currentVisiblePage}-бет] ({progressPct}%)
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#16263B]/60">
                          {t.backupStatsBookmarks}:
                        </dt>
                        <dd className="font-semibold">{bookmarks.length}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#16263B]/60">
                          {t.backupStatsQuotes}:
                        </dt>
                        <dd className="font-semibold">{quotes.length}</dd>
                      </div>
                    </dl>

                    <div className="mt-4 space-y-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          exportBackupJson(currentProgress);
                          showToast(t.exportSuccessToast);
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16263B] px-4 py-2.5 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#223754]"
                      >
                        <Download className="h-4 w-4 text-[#C59B27]" />
                        <span>{t.exportProgressBtn}</span>
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="application/json,.json"
                        onChange={handleImportFile}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#16263B]/20 bg-white px-4 py-2.5 text-xs font-semibold text-[#16263B] transition-colors hover:border-[#C59B27] hover:bg-[#FAF8F5]"
                      >
                        <Upload className="h-4 w-4 text-[#C59B27]" />
                        <span>{t.importProgressBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ================================================================= */}
      {/* BOOKMARK NOTE COMPOSER MODAL                                      */}
      {/* ================================================================= */}
      {bookmarkDraft && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1928]/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmBookmark}
            className="animate-modal-pop w-full max-w-md overflow-hidden rounded-2xl bg-[#FAF8F5] text-[#16263B] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#16263B]/10 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <BookmarkPlus className="h-4 w-4 text-[#C59B27]" />
                <h3 className="font-display text-xl font-bold">
                  {t.addBookmarkTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookmarkDraft(null)}
                className="rounded-lg p-1 hover:bg-[#16263B]/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-semibold">
                  {bookmarkDraft.chapterTitle}
                </span>
                <span className="rounded bg-[#C59B27]/15 px-2 py-0.5 font-semibold text-[#9E7A19]">
                  [{bookmarkDraft.pdfPage}-бет]
                </span>
              </div>
              <p className="rounded-lg bg-white p-3 font-serif text-xs leading-relaxed text-[#16263B]/75 ring-1 ring-[#16263B]/10">
                {bookmarkDraft.excerpt}
              </p>
              <textarea
                rows={3}
                autoFocus
                value={bookmarkNoteInput}
                onChange={(e) => setBookmarkNoteInput(e.target.value)}
                placeholder={t.bookmarkNotePlaceholder}
                className="w-full rounded-xl border border-[#16263B]/20 bg-white p-3 text-sm outline-none focus:border-[#C59B27]"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-[#16263B]/10 bg-white px-5 py-3.5">
              <button
                type="button"
                onClick={() => setBookmarkDraft(null)}
                className="rounded-lg border border-[#16263B]/15 px-4 py-2 text-xs font-semibold hover:bg-[#FAF8F5]"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#16263B] px-4 py-2 text-xs font-semibold text-[#FAF8F5] hover:bg-[#223754]"
              >
                {t.saveBookmarkBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================================================================= */}
      {/* FULL-TEXT SEARCH MODAL WITH MATCH HIGHLIGHTING                    */}
      {/* ================================================================= */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#0E1928]/65 p-4 pt-14 backdrop-blur-sm">
          <div className="animate-modal-pop w-full max-w-2xl overflow-hidden rounded-2xl bg-[#FAF8F5] text-[#16263B] shadow-2xl">
            <div className="flex items-center gap-3 border-b border-[#16263B]/10 px-4 py-3.5">
              <Search className="h-5 w-5 text-[#C59B27]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#16263B]/45"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-semibold text-[#16263B]/50 hover:text-[#16263B]"
                >
                  ×
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-lg p-1 hover:bg-[#16263B]/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-4">
              {searchQuery.trim().length < 2 ? (
                <p className="py-8 text-center text-xs leading-relaxed text-[#16263B]/55">
                  {t.searchHint}
                </p>
              ) : searchResults.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#16263B]/60">
                  {t.searchNoResults}
                </p>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#16263B]/55">
                    {t.searchResultsCount}: {searchResults.length}
                  </p>
                  {searchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        if (viewMode === 'pdf') {
                          handlePdfPageChange(res.pdfPage);
                        } else {
                          onNavigateSection(
                            res.sectionId,
                            res.pdfPage,
                            res.memoirId,
                            'text',
                            res.paragraphId
                          );
                        }
                      }}
                      className="block w-full rounded-xl border border-[#16263B]/10 bg-white p-3.5 text-left transition-colors hover:border-[#C59B27]"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-[#16263B]">
                          {res.chapterTitle}
                        </span>
                        <span className="shrink-0 rounded bg-[#C59B27]/15 px-2 py-0.5 font-semibold text-[#9E7A19]">
                          [{res.pdfPage}-бет]
                        </span>
                      </div>
                      <p className="mt-1.5 font-serif text-xs leading-relaxed text-[#16263B]/80">
                        {renderHighlightedSnippet(res.snippet, searchQuery)}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PNG Quote Card Modal */}
      {quoteCardInput && (
        <QuoteCardModal
          quote={quoteCardInput}
          lang={lang}
          onClose={() => setQuoteCardInput(null)}
        />
      )}

      {/* Photo Lightbox */}
      {lightboxState && (
        <PhotoLightbox
          images={lightboxState.images}
          currentIndex={lightboxState.index}
          lang={lang}
          onClose={() => setLightboxState(null)}
          onNavigate={(idx) =>
            setLightboxState((prev) => (prev ? { ...prev, index: idx } : null))
          }
          onOpenInPdf={(pdfPage) => switchToPdfMode(pdfPage)}
        />
      )}

      {/* Subtle Bottom Toast Notification */}
      {toastMessage && (
        <div className="animate-toast-up fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#C59B27]/60 bg-[#16263B] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] shadow-2xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
};
