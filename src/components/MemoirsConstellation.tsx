import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';
import {
  allMemoirs,
  backCoverBiography,
  memoirsChapter,
  prefaceChapter,
} from '../data/bookData';
import { getLocalizedMemoirInfo } from '../data/bookTranslations';
import type { BookMemoir, UiLanguage } from '../types/book';

interface MemoirsConstellationProps {
  lang: UiLanguage;
  onOpenMemoir: (chapterId: string, pdfPage: number, memoirId: string | null) => void;
}

interface OrbitNode {
  memoir: BookMemoir;
  /** Position in 0..100 percent for HTML overlay */
  xPct: number;
  yPct: number;
  /** Position in SVG 1000x580 viewBox */
  svgX: number;
  svgY: number;
  /** Quadratic control point for subtle organic curve */
  ctrlX: number;
  ctrlY: number;
  durationSec: number;
  delaySec: number;
}

const CX = 500;
const CY = 285;
const RX = 385;
const RY = 212;

const CONSTELLATION_COPY: Record<
  UiLanguage,
  {
    eyebrow: string;
    heading: string;
    subtitle: string;
    heroNameLine1: string;
    heroNameLine2: string;
    heroMeta: string;
    heroBadge: string;
    heroDesc: string;
    openBookBtn: string;
    openMemoirBtn: string;
    authorBadge: string;
    hideBtn: string;
    centerBtn: string;
    pagesUnit: string;
    countLabel: string;
  }
> = {
  kk: {
    eyebrow: 'ЕСТЕЛІКТЕР ҒАЛАМЫ • ӨЗАРА БАЙЛАНЫС',
    heading: 'Бір өмір. Тоғыз тағылымды естелік.',
    subtitle: 'Тұлғаны немесе естелік авторын таңдаңыз — оның кітаптағы очеркі ашылады.',
    heroNameLine1: 'Ибадулла',
    heroNameLine2: 'Құттықожаев',
    heroMeta: '1957 · Қызылорда',
    heroBadge: 'ТҰЛҒА • 1-БЕТ',
    heroDesc:
      'Педагог, қоғам қайраткері, философия ғылымдарының кандидаты, Қызылорда қаласының құрметті азаматы. Кітап оның өмір жолы мен замандастарының естеліктеріне арналған.',
    openBookBtn: 'Түпнұсқа кітап',
    openMemoirBtn: 'Естелікті оқу',
    authorBadge: 'ЕСТЕЛІК АВТОРЫ',
    hideBtn: 'Жасыру',
    centerBtn: 'Орталыққа',
    pagesUnit: 'бет',
    countLabel: '9 естелік',
  },
  ru: {
    eyebrow: 'КРУГ ПАМЯТИ • ВЗАИМОСВЯЗИ',
    heading: 'Одна жизнь. Девять воспоминаний.',
    subtitle: 'Выберите героя или автора воспоминаний — откроется его очерк в книге.',
    heroNameLine1: 'Ибадулла',
    heroNameLine2: 'Куттыкожаев',
    heroMeta: '1957 · Кызылорда',
    heroBadge: 'ГЕРОЙ КНИГИ • 1-СТР.',
    heroDesc:
      'Педагог, общественный деятель, кандидат философских наук, почётный гражданин города Кызылорда. Книга посвящена его жизненному пути и воспоминаниям современников.',
    openBookBtn: 'Оригинал книги',
    openMemoirBtn: 'Читать воспоминание',
    authorBadge: 'АВТОР ВОСПОМИНАНИЙ',
    hideBtn: 'Скрыть',
    centerBtn: 'К герою',
    pagesUnit: 'стр.',
    countLabel: '9 воспоминаний',
  },
  en: {
    eyebrow: 'CIRCLE OF MEMORY • CONNECTIONS',
    heading: 'One Life. Nine Tributes.',
    subtitle: 'Select the hero or a memoir author to explore their essay in the book.',
    heroNameLine1: 'Ibadulla',
    heroNameLine2: 'Kuttykozhayev',
    heroMeta: '1957 · Kyzylorda',
    heroBadge: 'HERO • PAGE 1',
    heroDesc:
      'Educator, public figure, PhD in Philosophy, Honorary Citizen of Kyzylorda. This book is dedicated to his exemplary life path and the memoirs of his contemporaries.',
    openBookBtn: 'Original Book',
    openMemoirBtn: 'Read Memoir',
    authorBadge: 'MEMOIR AUTHOR',
    hideBtn: 'Hide',
    centerBtn: 'Center',
    pagesUnit: 'p.',
    countLabel: '9 memoirs',
  },
};

// Deterministic subtle starfield dots so background has gentle cosmic depth
const STAR_DOTS = Array.from({ length: 46 }, (_, i) => {
  const x = ((i * 197 + 37) % 980) + 10;
  const y = ((i * 131 + 53) % 560) + 10;
  const r = i % 5 === 0 ? 1.5 : 0.9;
  const opacity = i % 3 === 0 ? 0.34 : 0.16;
  return { x, y, r, opacity };
});

function formatShortName(fullName: string): string {
  const words = fullName.trim().split(/\s+/);
  if (words.length <= 2) return fullName;
  return `${words[0]} ${words[1]}`;
}

export const MemoirsConstellation: React.FC<MemoirsConstellationProps> = ({
  lang,
  onOpenMemoir,
}) => {
  const copy = CONSTELLATION_COPY[lang];
  const [selectedId, setSelectedId] = useState<string>('hero');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [cardVisible, setCardVisible] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1);

  const nodes = useMemo<OrbitNode[]>(() => {
    const count = allMemoirs.length;
    return allMemoirs.map((memoir, idx) => {
      // Start at -90 deg (top center) and space 9 nodes evenly around an ellipse
      const angleDeg = -90 + (360 / count) * idx;
      const rad = (angleDeg * Math.PI) / 180;
      const svgX = CX + RX * Math.cos(rad);
      const svgY = CY + RY * Math.sin(rad);

      // Gentle slight curve perpendicular to the line
      const midX = (CX + svgX) / 2;
      const midY = (CY + svgY) / 2;
      const perpAngle = rad + Math.PI / 2;
      const curveOffset = idx % 2 === 0 ? 18 : -18;
      const ctrlX = midX + Math.cos(perpAngle) * curveOffset;
      const ctrlY = midY + Math.sin(perpAngle) * curveOffset;

      return {
        memoir,
        xPct: (svgX / 1000) * 100,
        yPct: (svgY / 580) * 100,
        svgX,
        svgY,
        ctrlX,
        ctrlY,
        durationSec: 5.5 + (idx % 4) * 1.1,
        delaySec: idx * 0.55,
      };
    });
  }, []);

  const activeMemoir = useMemo(
    () => allMemoirs.find((m) => m.id === selectedId) ?? null,
    [selectedId]
  );

  const activeMemoirInfo = activeMemoir
    ? getLocalizedMemoirInfo(activeMemoir, lang)
    : null;

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setCardVisible(true);
  };

  return (
    <div className="mb-8 overflow-hidden rounded-3xl border border-[#C59B27]/30 bg-gradient-to-b from-[#0E1B2D] via-[#132338] to-[#0D1827] text-[#FAF8F5] shadow-book">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D9B650]">
            <Sparkles className="h-3 w-3" />
            <span>{copy.eyebrow}</span>
          </div>
          <h4 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#FAF8F5] sm:text-3xl">
            {copy.heading}
          </h4>
          <p className="mt-1 text-xs text-white/60 sm:text-sm">
            {copy.subtitle}
          </p>
        </div>

        {/* Zoom / Reset Controls (desktop) */}
        <div className="hidden items-center gap-1 rounded-xl border border-white/12 bg-white/[0.04] p-1 md:flex">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.1).toFixed(2))))}
            title="Zoom out"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="px-2.5 text-[11px] font-medium text-[#D9B650]">
            {copy.countLabel}
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.15, Number((z + 0.1).toFixed(2))))}
            title="Zoom in"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setSelectedId('hero');
              setCardVisible(true);
            }}
            title={copy.centerBtn}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-[#D9B650]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* DESKTOP / TABLET RADIAL CONSTELLATION CANVAS                      */}
      {/* ================================================================= */}
      <div className="relative hidden overflow-hidden md:block">
        {/* Ambient radial aura behind center portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 49%, rgba(197, 155, 39, 0.14) 0%, rgba(22, 38, 59, 0.08) 38%, rgba(11, 21, 34, 0) 72%)',
          }}
        />

        <div
          className="relative mx-auto w-full max-w-[1000px] transition-transform duration-300 ease-out"
          style={{
            aspectRatio: '1000 / 580',
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          {/* SVG Layer: Starfield + Subtle Orbit Ring + Radial Connection Lines + Traveling Light Dots */}
          <svg
            viewBox="0 0 1000 580"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#D9B650" stopOpacity="0.32" />
                <stop offset="60%" stopColor="#C59B27" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#C59B27" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Starfield dots */}
            {STAR_DOTS.map((s, idx) => (
              <circle
                key={idx}
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill="#FAF8F5"
                opacity={s.opacity}
              />
            ))}

            {/* Faint orbital guide ellipse */}
            <ellipse
              cx={CX}
              cy={CY}
              rx={RX}
              ry={RY}
              fill="none"
              stroke="#D9B650"
              strokeWidth="0.7"
              strokeDasharray="3 8"
              opacity="0.14"
            />

            {/* Soft aura around center */}
            <circle cx={CX} cy={CY} r="126" fill="url(#centerGlow)" />

            {/* Connecting radial curves from center to each of the 9 authors */}
            {nodes.map((node) => {
              const isHighlighted =
                selectedId === node.memoir.id || hoveredId === node.memoir.id;
              const pathD = `M ${CX} ${CY} Q ${node.ctrlX} ${node.ctrlY} ${node.svgX} ${node.svgY}`;

              return (
                <g key={node.memoir.id}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isHighlighted ? '#D9B650' : 'rgba(217, 182, 80, 0.36)'}
                    strokeWidth={isHighlighted ? 1.8 : 1}
                    className="transition-all duration-300"
                  />
                  {/* Traveling luminous particle along the connection line */}
                  <circle
                    r={isHighlighted ? 2.6 : 1.7}
                    fill={isHighlighted ? '#FAF8F5' : '#D9B650'}
                    opacity={isHighlighted ? 0.95 : 0.65}
                  >
                    <animateMotion
                      dur={`${node.durationSec}s`}
                      begin={`${node.delaySec}s`}
                      repeatCount="indefinite"
                      path={pathD}
                    />
                  </circle>
                </g>
              );
            })}
          </svg>

          {/* CENTER NODE: Ибадулла Құттықожаев */}
          <button
            type="button"
            onClick={() => handleSelect('hero')}
            onMouseEnter={() => setHoveredId('hero')}
            onMouseLeave={() => setHoveredId(null)}
            style={{
              left: `${(CX / 1000) * 100}%`,
              top: `${(CY / 580) * 100}%`,
            }}
            className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none"
          >
            <div
              className={`relative h-32 w-32 overflow-hidden rounded-full border-2 transition-all duration-300 lg:h-36 lg:w-36 ${
                selectedId === 'hero'
                  ? 'border-[#D9B650] shadow-[0_0_38px_rgba(217,182,80,0.42)] scale-[1.03]'
                  : 'border-[#C59B27]/65 shadow-[0_0_24px_rgba(217,182,80,0.2)] group-hover:border-[#D9B650] group-hover:scale-[1.03]'
              }`}
            >
              <img
                src={backCoverBiography.portraitPath}
                alt={backCoverBiography.fullName}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="mt-2.5 text-center">
              <p className="font-display text-lg font-bold leading-tight text-[#FAF8F5] drop-shadow lg:text-xl">
                {copy.heroNameLine1}
                <br />
                {copy.heroNameLine2}
              </p>
              <p className="mt-0.5 text-[11px] font-medium tracking-wider text-[#D9B650]/85">
                {copy.heroMeta}
              </p>
            </div>
          </button>

          {/* 9 SURROUNDING AUTHOR NODES */}
          {nodes.map((node) => {
            const info = getLocalizedMemoirInfo(node.memoir, lang);
            const isSelected = selectedId === node.memoir.id;
            const isHovered = hoveredId === node.memoir.id;
            const shortName = formatShortName(info.authorName);

            return (
              <button
                key={node.memoir.id}
                type="button"
                onClick={() => handleSelect(node.memoir.id)}
                onMouseEnter={() => setHoveredId(node.memoir.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  left: `${node.xPct}%`,
                  top: `${node.yPct}%`,
                }}
                className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none"
              >
                <div
                  className={`relative h-16 w-16 overflow-hidden rounded-full border-2 bg-[#16263B] transition-all duration-300 lg:h-[74px] lg:w-[74px] ${
                    isSelected
                      ? 'scale-110 border-[#D9B650] shadow-[0_0_26px_rgba(217,182,80,0.55)]'
                      : isHovered
                      ? 'scale-105 border-[#D9B650]/90 shadow-[0_0_20px_rgba(217,182,80,0.35)]'
                      : 'border-white/35 shadow-[0_6px_18px_rgba(0,0,0,0.45)]'
                  }`}
                >
                  <img
                    src={node.memoir.portraitPath}
                    alt={info.authorName}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <span
                  className={`mt-1.5 max-w-[132px] rounded-md px-1.5 py-0.5 text-center text-[11px] font-medium leading-tight transition-colors ${
                    isSelected || isHovered
                      ? 'bg-[#0D1827]/85 text-[#D9B650]'
                      : 'bg-[#0D1827]/55 text-white/80'
                  }`}
                >
                  {shortName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* MOBILE RESPONSIVE CONSTELLATION LAYOUT (< md)                     */}
      {/* ================================================================= */}
      <div className="px-4 py-5 md:hidden">
        {/* Center Hero Node */}
        <div className="flex flex-col items-center">
          <button
            type="button"
            onClick={() => handleSelect('hero')}
            className="flex flex-col items-center focus:outline-none"
          >
            <div
              className={`h-24 w-24 overflow-hidden rounded-full border-2 transition-all ${
                selectedId === 'hero'
                  ? 'border-[#D9B650] shadow-[0_0_28px_rgba(217,182,80,0.45)]'
                  : 'border-[#C59B27]/60'
              }`}
            >
              <img
                src={backCoverBiography.portraitPath}
                alt={backCoverBiography.fullName}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <p className="mt-2 font-display text-lg font-bold text-[#FAF8F5]">
              {copy.heroNameLine1} {copy.heroNameLine2}
            </p>
            <p className="text-[11px] text-[#D9B650]/85">{copy.heroMeta}</p>
          </button>

          {/* Golden connector line */}
          <div className="my-3 h-5 w-px bg-gradient-to-b from-[#D9B650]/70 to-[#D9B650]/15" />
        </div>

        {/* 9 Circular Author Nodes in 3x3 Grid */}
        <div className="grid grid-cols-3 gap-x-2 gap-y-4">
          {allMemoirs.map((memoir) => {
            const info = getLocalizedMemoirInfo(memoir, lang);
            const isSelected = selectedId === memoir.id;
            return (
              <button
                key={memoir.id}
                type="button"
                onClick={() => handleSelect(memoir.id)}
                className="flex flex-col items-center text-center focus:outline-none"
              >
                <div
                  className={`h-14 w-14 overflow-hidden rounded-full border-2 bg-[#16263B] transition-all ${
                    isSelected
                      ? 'scale-105 border-[#D9B650] shadow-[0_0_20px_rgba(217,182,80,0.5)]'
                      : 'border-white/30'
                  }`}
                >
                  <img
                    src={memoir.portraitPath}
                    alt={info.authorName}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <span
                  className={`mt-1.5 line-clamp-2 text-[10px] leading-tight ${
                    isSelected ? 'font-semibold text-[#D9B650]' : 'text-white/75'
                  }`}
                >
                  {formatShortName(info.authorName)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* FLOATING INFO CARD AT BOTTOM                                      */}
      {/* ================================================================= */}
      {cardVisible && (
        <div className="px-4 pb-5 pt-1 sm:px-7 sm:pb-6">
          <div className="mx-auto max-w-2xl rounded-2xl border border-[#C59B27]/30 bg-[#0B1523]/85 px-5 py-4 text-center shadow-lg backdrop-blur-md">
            {activeMemoir && activeMemoirInfo ? (
              <>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9B650]">
                  {copy.authorBadge} • {activeMemoir.startPage}–{activeMemoir.endPage}{' '}
                  {copy.pagesUnit}
                </p>
                <h5 className="mt-1 font-display text-lg font-bold text-[#FAF8F5] sm:text-xl">
                  {activeMemoirInfo.authorName}
                </h5>
                {activeMemoirInfo.authorRole && (
                  <p className="mt-1 text-xs leading-relaxed text-white/70 sm:text-sm">
                    {activeMemoirInfo.authorRole}
                  </p>
                )}
                {activeMemoirInfo.essayTitle && (
                  <p className="mt-1.5 font-serif text-xs italic text-[#D9B650]/95 sm:text-sm">
                    «{activeMemoirInfo.essayTitle}»
                  </p>
                )}
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenMemoir(
                        memoirsChapter.id,
                        activeMemoir.startPage,
                        activeMemoir.id
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C59B27] px-3.5 py-1.5 text-xs font-semibold text-[#16263B] transition-colors hover:bg-[#D9B650]"
                  >
                    <span>{copy.openMemoirBtn}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedId('hero')}
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/75 transition-colors hover:border-white/30 hover:text-white"
                  >
                    {copy.centerBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardVisible(false)}
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/60 transition-colors hover:border-white/30 hover:text-white"
                  >
                    {copy.hideBtn}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D9B650]">
                  {copy.heroBadge}
                </p>
                <p className="mt-1.5 font-serif text-xs leading-relaxed text-white/85 sm:text-sm">
                  {copy.heroDesc}
                </p>
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenMemoir(prefaceChapter.id, prefaceChapter.startPage, null)
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C59B27] px-3.5 py-1.5 text-xs font-semibold text-[#16263B] transition-colors hover:bg-[#D9B650]"
                  >
                    <span>{copy.openBookBtn}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardVisible(false)}
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/60 transition-colors hover:border-white/30 hover:text-white"
                  >
                    {copy.hideBtn}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
