import type { UiLanguage } from '../types/book';

const MEMORY_CACHE = new Map<string, string[]>();
const IN_FLIGHT = new Map<string, Promise<string[]>>();
const STORAGE_PREFIX = 'azamattyk_page_tr_v1_';
const DELIMITER = '\n[[[P]]]\n';

function readCachedPage(lang: 'ru' | 'en', pageNumber: number): string[] | null {
  const key = `${lang}_p${pageNumber}`;
  if (MEMORY_CACHE.has(key)) return MEMORY_CACHE.get(key)!;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      MEMORY_CACHE.set(key, parsed as string[]);
      return parsed as string[];
    }
    return null;
  } catch {
    return null;
  }
}

function writeCachedPage(lang: 'ru' | 'en', pageNumber: number, texts: string[]) {
  const key = `${lang}_p${pageNumber}`;
  MEMORY_CACHE.set(key, texts);
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(texts));
  } catch {
    // Ignore storage quota issues; in-memory cache still works
  }
}

async function fetchGoogleTranslate(
  text: string,
  targetLang: 'ru' | 'en'
): Promise<string> {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=kk&tl=${targetLang}&dt=t&q=${encodeURIComponent(
    text
  )}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as unknown[];
  const segments = Array.isArray(data[0]) ? (data[0] as unknown[][]) : [];
  return segments.map((seg) => (typeof seg[0] === 'string' ? seg[0] : '')).join('');
}

/**
 * Translates all paragraph strings of a given PDF page from Kazakh to Russian or English.
 * Uses localStorage + in-memory cache so each page is translated at most once per language.
 */
export async function translatePageParagraphs(
  pageNumber: number,
  paragraphs: string[],
  lang: UiLanguage
): Promise<string[]> {
  if (lang === 'kk' || paragraphs.length === 0) return paragraphs;

  const cached = readCachedPage(lang, pageNumber);
  if (cached && cached.length === paragraphs.length) {
    return cached;
  }

  const key = `${lang}_p${pageNumber}`;
  if (IN_FLIGHT.has(key)) {
    return IN_FLIGHT.get(key)!;
  }

  const promise = (async () => {
    try {
      const joined = paragraphs.join(DELIMITER);
      if (joined.length <= 3600) {
        const translatedJoined = await fetchGoogleTranslate(joined, lang);
        const split = translatedJoined
          .split(/\s*\[\[\[P\]\]\]\s*/i)
          .map((s) => s.trim());
        if (split.length === paragraphs.length) {
          writeCachedPage(lang, pageNumber, split);
          return split;
        }
      }

      // Fallback: translate each paragraph individually in parallel batches
      const results = await Promise.all(
        paragraphs.map((p) =>
          p.trim().length < 2 ? Promise.resolve(p) : fetchGoogleTranslate(p, lang)
        )
      );
      writeCachedPage(lang, pageNumber, results);
      return results;
    } catch {
      // Graceful fallback to original Kazakh text if offline
      return paragraphs;
    } finally {
      IN_FLIGHT.delete(key);
    }
  })();

  IN_FLIGHT.set(key, promise);
  return promise;
}

/**
 * Translates a single short excerpt string (for Home TOC / Authors cards) with in-memory caching.
 */
const SNIPPET_CACHE = new Map<string, string>();
export async function translateSnippet(
  id: string,
  text: string,
  lang: UiLanguage
): Promise<string> {
  if (lang === 'kk' || !text.trim()) return text;
  const key = `${lang}_${id}`;
  if (SNIPPET_CACHE.has(key)) return SNIPPET_CACHE.get(key)!;
  try {
    const out = await fetchGoogleTranslate(text, lang);
    SNIPPET_CACHE.set(key, out);
    return out;
  } catch {
    return text;
  }
}
