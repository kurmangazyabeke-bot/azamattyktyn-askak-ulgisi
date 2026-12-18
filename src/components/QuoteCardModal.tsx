import React, { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { bookMetadata } from '../data/bookData';
import { LOCALIZED_META } from '../data/bookTranslations';
import { TRANSLATIONS } from '../i18n/translations';
import type { UiLanguage } from '../types/book';

export interface QuoteCardInput {
  text: string;
  chapterTitle: string;
  pdfPage: number;
}

type CardPaletteKey = 'navy' | 'cream' | 'sepia';

const CARD_PALETTES: Record<
  CardPaletteKey,
  {
    bg: string;
    bgAccent: string;
    text: string;
    muted: string;
    gold: string;
    border: string;
  }
> = {
  navy: {
    bg: '#16263B',
    bgAccent: '#1E314A',
    text: '#FAF8F5',
    muted: 'rgba(250, 248, 245, 0.72)',
    gold: '#D9B650',
    border: 'rgba(197, 155, 39, 0.55)',
  },
  cream: {
    bg: '#FAF8F5',
    bgAccent: '#F3EFE8',
    text: '#16263B',
    muted: 'rgba(22, 38, 59, 0.68)',
    gold: '#C59B27',
    border: 'rgba(197, 155, 39, 0.55)',
  },
  sepia: {
    bg: '#F4ECD8',
    bgAccent: '#EAE0C6',
    text: '#2B2118',
    muted: 'rgba(43, 33, 24, 0.7)',
    gold: '#B0851D',
    border: 'rgba(176, 133, 29, 0.55)',
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawQuoteCard(
  canvas: HTMLCanvasElement,
  quote: QuoteCardInput,
  paletteKey: CardPaletteKey,
  lang: UiLanguage
) {
  const meta = LOCALIZED_META[lang];
  const W = 1080;
  const H = 1350;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const p = CARD_PALETTES[paletteKey];

  // Background
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle soft vignette / radial highlight
  const grad = ctx.createRadialGradient(W / 2, H * 0.35, 80, W / 2, H / 2, W * 0.85);
  grad.addColorStop(0, p.bgAccent);
  grad.addColorStop(1, p.bg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Outer & Inner Decorative Gold Borders
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.lineWidth = 1;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // Corner diamond accents
  const corners: Array<[number, number]> = [
    [64, 64],
    [W - 64, 64],
    [64, H - 64],
    [W - 64, H - 64],
  ];
  ctx.fillStyle = p.gold;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx + 7, cy);
    ctx.lineTo(cx, cy + 7);
    ctx.lineTo(cx - 7, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Top Header: Book Title & Subtitle
  ctx.textAlign = 'center';
  ctx.fillStyle = p.gold;
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  ctx.fillText('ЕСТЕЛІК КІТАП • 2026', W / 2, 148);

  ctx.fillStyle = p.text;
  ctx.font = '700 34px "Cormorant Garamond", "Lora", Georgia, serif';
  const titleLines = wrapCanvasText(ctx, `«${meta.fullTitle}»`, W - 190).slice(0, 2);
  let titleY = 196;
  for (const tl of titleLines) {
    ctx.fillText(tl, W / 2, titleY);
    titleY += 42;
  }

  // Decorative divider under header
  const dividerY = titleLines.length > 1 ? 260 : 238;
  ctx.strokeStyle = p.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 90, dividerY);
  ctx.lineTo(W / 2 + 90, dividerY);
  ctx.stroke();

  // Oversized typographic quote mark
  ctx.fillStyle = p.gold;
  ctx.globalAlpha = 0.4;
  ctx.font = '700 132px Georgia, serif';
  ctx.fillText('«', W / 2, 365);
  ctx.globalAlpha = 1;

  // Adaptive font size for quote length
  const cleanQuote = quote.text.trim();
  let fontSize = 42;
  if (cleanQuote.length > 480) fontSize = 28;
  else if (cleanQuote.length > 320) fontSize = 32;
  else if (cleanQuote.length > 200) fontSize = 36;

  ctx.fillStyle = p.text;
  ctx.font = `italic 500 ${fontSize}px "Lora", Georgia, serif`;
  const maxTextWidth = W - 210;
  let lines = wrapCanvasText(ctx, `«${cleanQuote}»`, maxTextWidth);

  const maxLines = 15;
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[».,\s]+$/, '')}…»`;
  }

  const lineHeight = Math.round(fontSize * 1.56);
  const blockHeight = lines.length * lineHeight;
  const centerY = 670;
  let y = Math.max(410, centerY - blockHeight / 2 + fontSize / 2);

  for (const line of lines) {
    ctx.fillText(line, W / 2, y);
    y += lineHeight;
  }

  // Footer Divider
  const footerTop = H - 255;
  ctx.strokeStyle = p.gold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, footerTop);
  ctx.lineTo(W / 2 + 140, footerTop);
  ctx.stroke();

  // Chapter Title
  ctx.fillStyle = p.gold;
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  const chLines = wrapCanvasText(ctx, quote.chapterTitle, W - 220).slice(0, 2);
  let chY = footerTop + 48;
  for (const cl of chLines) {
    ctx.fillText(cl, W / 2, chY);
    chY += 30;
  }

  // Page Number Pill & Author
  ctx.fillStyle = p.text;
  ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(bookMetadata.author, W / 2, H - 142);

  ctx.fillStyle = p.muted;
  ctx.font = '600 18px "Inter", system-ui, sans-serif';
  ctx.fillText(
    `${meta.fullTitle}  •  ${quote.pdfPage}-бет  •  ${meta.city}, ${bookMetadata.year}`,
    W / 2,
    H - 102
  );
}

interface QuoteCardModalProps {
  quote: QuoteCardInput;
  lang: UiLanguage;
  onClose: () => void;
}

export const QuoteCardModal: React.FC<QuoteCardModalProps> = ({
  quote,
  lang,
  onClose,
}) => {
  const t = TRANSLATIONS[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [palette, setPalette] = useState<CardPaletteKey>('navy');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawQuoteCard(canvas, quote, palette, lang);
    // Re-draw once webfonts finish loading to guarantee Lora/Cormorant rendering
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (canvasRef.current) {
          drawQuoteCard(canvasRef.current, quote, palette, lang);
        }
      });
    }
  }, [quote, palette, lang]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `azamattyk-quote-p${quote.pdfPage}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1928]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-modal-pop flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-[#FAF8F5] text-[#16263B] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#16263B]/10 px-5 py-3.5">
          <h3 className="font-display text-xl font-bold">
            {t.quoteCardModalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeLabel}
            className="rounded-lg p-1 hover:bg-[#16263B]/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Canvas Preview */}
        <div className="flex-1 overflow-y-auto bg-[#ECE7DD]/70 p-4 sm:p-6">
          <div className="mx-auto max-w-[360px] overflow-hidden rounded-xl shadow-book">
            <canvas ref={canvasRef} className="block h-auto w-full" />
          </div>
        </div>

        {/* Palette & Download Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#16263B]/10 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            {(
              [
                ['navy', t.cardThemeNavy, 'bg-[#16263B] text-[#FAF8F5]'],
                ['cream', t.cardThemeCream, 'bg-[#FAF8F5] text-[#16263B]'],
                ['sepia', t.cardThemeSepia, 'bg-[#F4ECD8] text-[#2B2118]'],
              ] as Array<[CardPaletteKey, string, string]>
            ).map(([key, label, swatch]) => (
              <button
                key={key}
                type="button"
                onClick={() => setPalette(key)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${swatch} ${
                  palette === key
                    ? 'border-[#C59B27] ring-2 ring-[#C59B27]/40'
                    : 'border-[#16263B]/20'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-[#16263B] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] shadow-sm transition-colors hover:bg-[#223754]"
          >
            <Download className="h-4 w-4 text-[#C59B27]" />
            <span>{t.downloadPngBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
