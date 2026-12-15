export type UiLanguage = 'kk' | 'ru' | 'en';

export type ReaderTheme = 'light' | 'sepia' | 'dark';

export type ReaderViewMode = 'text' | 'pdf';

export type ReaderColumnWidth = 'narrow' | 'medium' | 'wide';

export interface ReaderSettings {
  theme: ReaderTheme;
  fontSize: number; // 14..24
  lineHeight: number; // 1.5..2.15
  columnWidth: ReaderColumnWidth;
  showPageMarkers: boolean;
}

export interface BookmarkItem {
  id: string;
  sectionId: string;
  chapterTitle: string;
  pdfPage: number;
  memoirId?: string | null;
  paragraphId?: string | null;
  excerpt: string;
  note: string;
  createdAt: number;
}

export interface QuoteItem {
  id: string;
  text: string;
  sectionId: string;
  chapterTitle: string;
  pdfPage: number;
  memoirId?: string | null;
  paragraphId?: string | null;
  createdAt: number;
}

export interface ReaderBackupData {
  version: 1;
  bookTitle: string;
  exportedAt: string;
  readingProgress: ReadingProgress | null;
  readerSettings: ReaderSettings;
  bookmarks: BookmarkItem[];
  quotes: QuoteItem[];
}

export interface BookLineRef {
  pdfPage: number;
  lineNumber?: number;
  text: string;
}

export interface BookParagraphBlock {
  type:
    | 'chapter_title'
    | 'heading'
    | 'subheading'
    | 'author_name'
    | 'author_role'
    | 'essay_title'
    | 'paragraph'
    | 'caption';
  pdfPageStart: number;
  pdfPageEnd: number;
  text: string;
  imagePath?: string;
  lines: BookLineRef[];
}

export interface BookImageItem {
  id: string;
  category: 'archive' | 'author';
  path: string;
  filePath: string;
  relativePath: string;
  pageRenderPath: string;
  pdfPage: number;
  printedPage: number | null;
  imageIndexOnPage: number;
  width: number;
  height: number;
  format: string;
  xref: number;
  bbox: [number, number, number, number];
  caption: string;
  captionLines: string[];
  authorName?: string | null;
  authorRole?: string | null;
  essayTitle?: string | null;
}

export interface RenderedPageItem {
  pdfPage: number;
  printedPage: number | null;
  category: 'archive' | 'author';
  path: string;
  relativePath: string;
  dpi: number;
  imagesCount: number;
}

export interface ImagesManifest {
  sourcePdf: string;
  dpi: number;
  totalExtractedImages: number;
  archiveImagesCount: number;
  authorPortraitsCount: number;
  renderedPagesCount: number;
  renderedPages: RenderedPageItem[];
  images: BookImageItem[];
}

export interface BookMemoir {
  id: string;
  authorName: string;
  authorRole: string | null;
  essayTitle: string | null;
  portraitPath: string;
  pageRenderPath: string;
  startPage: number;
  endPage: number;
  paragraphs: BookParagraphBlock[];
}

export interface BookChapter {
  id: string;
  chapterNumber: number | null;
  title: string;
  type: 'front_matter' | 'chapter' | 'photo_archive' | 'back_matter';
  inTableOfContents: boolean;
  startPage: number;
  endPage: number;
  pageCount: number;
  paragraphsCount: number;
  paragraphs: BookParagraphBlock[];
  images: BookImageItem[];
  memoirsCount?: number;
  memoirs?: BookMemoir[];
}

export interface BookPageLine {
  lineNumber: number;
  text: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  fontSize: number;
  isBold: boolean;
  hasBold: boolean;
  isItalic: boolean;
  indent: number;
  isIndented: boolean;
  besideImage: boolean;
}

export interface BookPage {
  pdfPage: number;
  printedPage: number | null;
  runningHeader: string | null;
  sectionId: string;
  chapterNumber: number | null;
  chapterTitle: string;
  pageWidthPt: number;
  pageHeightPt: number;
  pageRenderPath: string | null;
  linesCount: number;
  lines: BookPageLine[];
  paragraphs: Array<{
    type: string;
    isContinuationFromPrevPage: boolean;
    text: string;
    lines: string[];
  }>;
  rawText: string;
  images: BookImageItem[];
}

export interface BookMetadata {
  title: string;
  subtitle: string;
  author: string;
  hero: string;
  publisher: string;
  city: string;
  address: string;
  year: number;
  editorialBoard: {
    editor: string;
    technicalEditor: string;
    artEditor: string;
    proofreader: string;
    typesetter: string;
  };
  sourcePdf: string;
  totalPages: number;
  tocChaptersCount: number;
  totalSectionsCount: number;
  memoirsCount: number;
  totalLines: number;
  totalParagraphs: number;
  totalExtractedImages: number;
  archiveImagesCount: number;
  authorPortraitsCount: number;
  renderedHighResPagesCount: number;
  tableOfContents: Array<{
    chapterNumber: number;
    title: string;
    startPage: number;
    endPage: number;
  }>;
}

export interface ExtractedBook {
  metadata: BookMetadata;
  chapters: BookChapter[];
  pages: BookPage[];
}

export interface ReadingProgress {
  sectionId: string;
  pdfPage: number;
  percent: number;
  memoirId?: string | null;
  paragraphId?: string | null;
  scrollY?: number;
  viewMode?: ReaderViewMode;
  updatedAt: number;
}
