import extractedBookRaw from './extractedBook.json';
import imagesManifestRaw from './imagesManifest.json';
import { assetUrl } from '../utils/assetUrl';
import type {
  BookChapter,
  BookImageItem,
  BookMemoir,
  ExtractedBook,
  ImagesManifest,
  ReadingProgress,
  UiLanguage,
} from '../types/book';

const rawBook = extractedBookRaw as unknown as ExtractedBook;
const rawManifest = imagesManifestRaw as unknown as ImagesManifest;

function normalizeImageItem(img: BookImageItem): BookImageItem {
  return {
    ...img,
    path: assetUrl(img.path),
    filePath: assetUrl(img.filePath),
    pageRenderPath: assetUrl(img.pageRenderPath),
  };
}

export const imagesManifest: ImagesManifest = {
  ...rawManifest,
  renderedPages: rawManifest.renderedPages.map((rp) => ({
    ...rp,
    path: assetUrl(rp.path),
  })),
  images: rawManifest.images.map(normalizeImageItem),
};

export const extractedBook: ExtractedBook = {
  ...rawBook,
  chapters: rawBook.chapters.map((ch) => ({
    ...ch,
    images: ch.images.map(normalizeImageItem),
    memoirs: ch.memoirs?.map((m) => ({
      ...m,
      portraitPath: assetUrl(m.portraitPath),
      pageRenderPath: assetUrl(m.pageRenderPath),
    })),
  })),
  pages: rawBook.pages.map((p) => ({
    ...p,
    pageRenderPath: p.pageRenderPath ? assetUrl(p.pageRenderPath) : null,
    images: p.images.map(normalizeImageItem),
  })),
};

export const bookMetadata = extractedBook.metadata;
export const allChapters = extractedBook.chapters;
export const allPages = extractedBook.pages;

// Exact verbatim annotation paragraphs from PDF page 2 (extractedBook.json)
const page2 = allPages.find((p) => p.pdfPage === 2);
export const originalAnnotationParagraphs: string[] = page2
  ? page2.paragraphs
      .filter((seg) => seg.type === 'paragraph')
      .map((seg) => seg.text)
      .filter((txt) => txt.startsWith('Бұл кітап') || txt.startsWith('Кітапта') || txt.startsWith('Кітап '))
  : [];

// Exact verbatim official biography from the book's back cover (обложка1112.pdf, page 3)
export const backCoverBiography = {
  fullName: 'Құттықожаев Ибадулла Дүйсенбайұлы',
  portraitPath: assetUrl('/images/cover/hero-portrait.jpg'),
  paragraphs: [
    '1957 жылы 10 қаңтарда Қызылорда қаласында дүниеге келген. 1979 жылы Н.В. Гоголь атындағы Қызылорда педагогикалық институтын «Физика пәнінің мұғалімі», 2000 жылы Мәскеу мемлекеттік экономика, статистика және информатика университетін «Экономика» мамандығы бойынша бітірген. Философия ғылымдарының кандидаты.',
    'Еңбек жолын білім беру саласында бастап, мұғалім, директордың орынбасары, қалалық білім бөлімінің инспекторы қызметтерін атқарған, Қызылорда қаласы мен облыс әкімі аппаратының ішкі саясат және әлеуметтік сала бөлімінің меңгерушісі, қала әкімінің орынбасары, қалалық және облыстық мәслихат депутаты, мәслихат хатшысы, «Нұр Отан» партиясы облыстық филиалы төрағасының бірінші орынбасары қызметтерін атқарған.',
    '2019 жылдан бастап И. Әбдікәрімов атындағы Қызылорда аграрлық-техникалық жоғары колледжінің директоры, 2021 жылдан VII шақырылымдағы Қызылорда қалалық мәслихатының хатшысы, 2023 жылғы 30 наурыздан бастап VIII шақырылымдағы Қызылорда қалалық мәслихатының төрағасы қызметін атқарды.',
    'Қызметтік тәжірибе алмасу мақсатында Ресей, АҚШ, Германия, Франция және Англия елдерінде іссапарда болған.',
    'Еңбегі үшін Қазақстан Республикасы Президентінің Алғыс хаттарымен, көптеген мерекелік медальдармен, «Үздік түлек» төсбелгісімен, «Құрмет» және «Парасат» ордендерімен марапатталған.',
    'Қызылорда қаласының құрметті азаматы.',
  ],
  highlights: [
    { label: '1957 ж.', sub: 'Қызылорда қаласы' },
    { label: '«Құрмет» & «Парасат»', sub: 'Мемлекеттік ордендері' },
    { label: 'Философия ғылымдарының кандидаты', sub: 'Ғылыми дәрежесі' },
    { label: 'Қызылорда қаласының құрметті азаматы', sub: 'Мәртебелі атақ' },
  ],
};

// Structured sections for Home TOC & Reader navigation
export const prefaceChapter = allChapters.find((c) => c.id === 'chapter-01-algy-soz')!;

// The 6 main biographical chapters (pp. 9-97)
export const mainChapters: BookChapter[] = allChapters.filter((c) =>
  [
    'chapter-02-balalyk-shak',
    'chapter-03-azamat-bolyp-kalyptasu',
    'chapter-04-enbek-zholy',
    'chapter-05-omirdin-synagy',
    'chapter-06-zhanuya-zhar',
    'chapter-07-urpakka-amanat',
  ].includes(c.id)
);

export const photoArchiveChapter = allChapters.find((c) => c.id === 'photo-archive')!;
export const memoirsChapter = allChapters.find((c) => c.id === 'chapter-08-estelikter')!;
export const epilogueChapter = allChapters.find((c) => c.id === 'chapter-09-epilog')!;
export const backMatterChapter = allChapters.find((c) => c.id === 'back-matter')!;
export const frontMatterChapter = allChapters.find((c) => c.id === 'front-matter')!;

export const allMemoirs: BookMemoir[] = memoirsChapter.memoirs ?? [];
export const archiveImages: BookImageItem[] = imagesManifest.images.filter(
  (img) => img.category === 'archive'
);
export const authorImages: BookImageItem[] = imagesManifest.images.filter(
  (img) => img.category === 'author'
);

/**
 * Returns the 1-based main chapter index (1..6) for the 6 biographical chapters,
 * or null for preface, archive, memoirs, epilogue, front/back matter.
 */
export function getMainChapterIndex(sectionId: string): number | null {
  const idx = mainChapters.findIndex((c) => c.id === sectionId);
  return idx >= 0 ? idx + 1 : null;
}

export function getSectionById(sectionId: string): BookChapter {
  return allChapters.find((c) => c.id === sectionId) ?? prefaceChapter;
}

export function getSectionByPage(pdfPage: number): BookChapter {
  return (
    allChapters.find((c) => pdfPage >= c.startPage && pdfPage <= c.endPage) ??
    prefaceChapter
  );
}

export function getMemoirByPage(pdfPage: number): BookMemoir | null {
  return (
    allMemoirs.find((m) => pdfPage >= m.startPage && pdfPage <= m.endPage) ?? null
  );
}

/**
 * Formats the smart reading progress label shown on the Hero "Continue Reading" button:
 * KK: "Оқылды: 42% • 4-тарау, 65-бет"
 * RU: "Прочитано: 42% • Глава 4, стр. 65"
 */
export function formatProgressSummary(
  progress: ReadingProgress,
  lang: UiLanguage
): string {
  const sec = getSectionById(progress.sectionId);
  const mainIdx = getMainChapterIndex(sec.id);
  const pct = progress.percent;
  const page = progress.pdfPage;

  let locationPart: string;
  if (mainIdx !== null) {
    locationPart =
      lang === 'kk' ? `${mainIdx}-тарау, ${page}-бет` : `Глава ${mainIdx}, стр. ${page}`;
  } else if (sec.id === 'chapter-01-algy-soz') {
    locationPart =
      lang === 'kk' ? `Алғы сөз, ${page}-бет` : `Алғы сөз, стр. ${page}`;
  } else if (sec.id === 'photo-archive') {
    locationPart =
      lang === 'kk' ? `Фотошежіре, ${page}-бет` : `Фотошежіре, стр. ${page}`;
  } else if (sec.id === 'chapter-08-estelikter') {
    const memoir =
      (progress.memoirId
        ? allMemoirs.find((m) => m.id === progress.memoirId)
        : null) ?? getMemoirByPage(page);
    if (memoir) {
      locationPart =
        lang === 'kk'
          ? `Естеліктер (${memoir.authorName}), ${page}-бет`
          : `Естеліктер (${memoir.authorName}), стр. ${page}`;
    } else {
      locationPart =
        lang === 'kk' ? `Естеліктер, ${page}-бет` : `Естеліктер, стр. ${page}`;
    }
  } else if (sec.id === 'chapter-09-epilog') {
    locationPart =
      lang === 'kk' ? `Эпилог, ${page}-бет` : `Эпилог, стр. ${page}`;
  } else {
    locationPart =
      lang === 'kk' ? `${sec.title}, ${page}-бет` : `${sec.title}, стр. ${page}`;
  }

  return lang === 'kk'
    ? `Оқылды: ${pct}% • ${locationPart}`
    : `Прочитано: ${pct}% • ${locationPart}`;
}

/**
 * Formats the auto-restore resume banner message shown when returning to saved progress:
 * KK: "Сіз 4-тарау, 65-бетте тоқтаған жерден жалғастырдыңыз"
 * RU: "Вы продолжили с места остановки: Глава 4, стр. 65"
 */
export function formatResumeBannerMessage(
  progress: ReadingProgress,
  lang: UiLanguage
): string {
  const sec = getSectionById(progress.sectionId);
  const mainIdx = getMainChapterIndex(sec.id);
  const page = progress.pdfPage;

  if (lang === 'kk') {
    if (mainIdx !== null) {
      return `Сіз ${mainIdx}-тарау, ${page}-бетте тоқтаған жерден жалғастырдыңыз`;
    }
    if (sec.id === 'chapter-01-algy-soz') {
      return `Сіз Алғы сөз, ${page}-бетте тоқтаған жерден жалғастырдыңыз`;
    }
    if (sec.id === 'photo-archive') {
      return `Сіз Фотошежіре, ${page}-бетте тоқтаған жерден жалғастырдыңыз`;
    }
    if (sec.id === 'chapter-08-estelikter') {
      const memoir =
        (progress.memoirId
          ? allMemoirs.find((m) => m.id === progress.memoirId)
          : null) ?? getMemoirByPage(page);
      if (memoir) {
        return `Сіз Естеліктер (${memoir.authorName}), ${page}-бетте тоқтаған жерден жалғастырдыңыз`;
      }
      return `Сіз Естеліктер, ${page}-бетте тоқтаған жерден жалғастырдыңыз`;
    }
    if (sec.id === 'chapter-09-epilog') {
      return `Сіз Эпилог, ${page}-бетте тоқтаған жерден жалғастырдыңыз`;
    }
    return `Сіз ${sec.title}, ${page}-бетте тоқтаған жерден жалғастырдыңыз`;
  }

  // Russian UI
  if (mainIdx !== null) {
    return `Вы продолжили с места остановки: Глава ${mainIdx}, стр. ${page}`;
  }
  if (sec.id === 'chapter-01-algy-soz') {
    return `Вы продолжили с места остановки: Алғы сөз, стр. ${page}`;
  }
  if (sec.id === 'photo-archive') {
    return `Вы продолжили с места остановки: Фотошежіре, стр. ${page}`;
  }
  if (sec.id === 'chapter-08-estelikter') {
    const memoir =
      (progress.memoirId
        ? allMemoirs.find((m) => m.id === progress.memoirId)
        : null) ?? getMemoirByPage(page);
    if (memoir) {
      return `Вы продолжили с места остановки: Естеліктер (${memoir.authorName}), стр. ${page}`;
    }
    return `Вы продолжили с места остановки: Естеліктер, стр. ${page}`;
  }
  if (sec.id === 'chapter-09-epilog') {
    return `Вы продолжили с места остановки: Эпилог, стр. ${page}`;
  }
  return `Вы продолжили с места остановки: ${sec.title}, стр. ${page}`;
}

export interface SearchPassageMatch {
  id: string;
  sectionId: string;
  chapterTitle: string;
  memoirId: string | null;
  authorName: string | null;
  paragraphId: string;
  pdfPage: number;
  snippet: string;
}

interface IndexedPassage {
  sectionId: string;
  chapterTitle: string;
  memoirId: string | null;
  authorName: string | null;
  paragraphId: string;
  pdfPage: number;
  text: string;
  textLower: string;
}

let cachedSearchIndex: IndexedPassage[] | null = null;

function getSearchIndex(): IndexedPassage[] {
  if (cachedSearchIndex) return cachedSearchIndex;
  const items: IndexedPassage[] = [];

  for (const ch of allChapters) {
    if (ch.type === 'photo_archive') {
      for (const img of archiveImages) {
        items.push({
          sectionId: ch.id,
          chapterTitle: ch.title,
          memoirId: null,
          authorName: null,
          paragraphId: `archive-fig-${img.id}`,
          pdfPage: img.pdfPage,
          text: img.caption,
          textLower: img.caption.toLowerCase(),
        });
      }
      continue;
    }

    if (ch.id === memoirsChapter.id && ch.memoirs) {
      for (const m of ch.memoirs) {
        const headerText = [m.authorName, m.authorRole, m.essayTitle]
          .filter(Boolean)
          .join(' — ');
        items.push({
          sectionId: ch.id,
          chapterTitle: `${ch.title} • ${m.authorName}`,
          memoirId: m.id,
          authorName: m.authorName,
          paragraphId: `reader-memoir-${m.id}`,
          pdfPage: m.startPage,
          text: headerText,
          textLower: headerText.toLowerCase(),
        });
        m.paragraphs.forEach((block, idx) => {
          items.push({
            sectionId: ch.id,
            chapterTitle: `${ch.title} • ${m.authorName}`,
            memoirId: m.id,
            authorName: m.authorName,
            paragraphId: `${m.id}-b-${idx}`,
            pdfPage: block.pdfPageStart,
            text: block.text,
            textLower: block.text.toLowerCase(),
          });
        });
      }
      continue;
    }

    ch.paragraphs.forEach((block, idx) => {
      if (block.type === 'chapter_title') return;
      items.push({
        sectionId: ch.id,
        chapterTitle: ch.title,
        memoirId: null,
        authorName: null,
        paragraphId: `${ch.id}-b-${idx}`,
        pdfPage: block.pdfPageStart,
        text: block.text,
        textLower: block.text.toLowerCase(),
      });
    });
  }

  cachedSearchIndex = items;
  return items;
}

export function searchBookPassages(
  query: string,
  limit = 50
): SearchPassageMatch[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const index = getSearchIndex();
  const results: SearchPassageMatch[] = [];

  for (const item of index) {
    const pos = item.textLower.indexOf(q);
    if (pos !== -1) {
      const start = Math.max(0, pos - 70);
      const end = Math.min(item.text.length, pos + q.length + 120);
      const snippet =
        (start > 0 ? '…' : '') +
        item.text.slice(start, end) +
        (end < item.text.length ? '…' : '');
      results.push({
        id: `${item.paragraphId}-${results.length}`,
        sectionId: item.sectionId,
        chapterTitle: item.chapterTitle,
        memoirId: item.memoirId,
        authorName: item.authorName,
        paragraphId: item.paragraphId,
        pdfPage: item.pdfPage,
        snippet,
      });
      if (results.length >= limit) break;
    }
  }

  return results;
}
