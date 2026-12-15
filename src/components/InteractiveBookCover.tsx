import React, { useState } from 'react';
import { BookOpen, RotateCw } from 'lucide-react';
import { bookMetadata } from '../data/bookData';
import { assetUrl } from '../utils/assetUrl';
import type { UiLanguage } from '../types/book';

interface InteractiveBookCoverProps {
  lang: UiLanguage;
  onReadClick: () => void;
}

export const InteractiveBookCover: React.FC<InteractiveBookCoverProps> = ({
  lang,
  onReadClick,
}) => {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flex flex-col items-center">
      {/* 3D Hardcover Book Stage with gentle floating levitation */}
      <div className="book-stage animate-book-float relative w-full max-w-[235px] py-2 sm:max-w-[330px]">
        <div
          className={`book-3d relative w-full cursor-pointer ${
            flipped ? 'book-flipped' : ''
          }`}
          onClick={() => setFlipped((f) => !f)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          aria-label={
            lang === 'kk'
              ? 'Кітап мұқабасын айналдыру'
              : 'Перевернуть обложку книги'
          }
        >
          {/* 3D Left Spine (real official spine.jpg) */}
          <div className="book-spine-3d overflow-hidden">
            <img
              src={assetUrl('/images/cover/spine.jpg')}
              alt="Кітап түбі"
              className="h-full w-full object-cover"
            />
          </div>

          {/* 3D Right Paper Pages Edge */}
          <div className="book-pages-edge" />

          {/* Front Cover (real official front.jpg) */}
          <div className="book-face book-front relative overflow-hidden border border-[#16263B]/15 bg-white">
            <img
              src={assetUrl('/images/cover/front.jpg')}
              alt={`${bookMetadata.title} — ${bookMetadata.author}`}
              className="block h-auto w-full select-none object-cover"
            />
            <div className="book-sheen pointer-events-none absolute inset-0" />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-[#0E1928]/20 to-transparent" />
          </div>

          {/* Back Cover (real official back.jpg) */}
          <div className="book-face book-back overflow-hidden border border-[#C59B27]/35 bg-[#072040]">
            <img
              src={assetUrl('/images/cover/back.jpg')}
              alt={`${bookMetadata.title} — артқы мұқаба`}
              className="block h-auto w-full select-none object-cover"
            />
            <div className="book-sheen pointer-events-none absolute inset-0" />
          </div>
        </div>
      </div>

      {/* Interactive Flip & Quick Read Controls below Book */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#16263B]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#16263B] shadow-sm transition-all hover:border-[#C59B27] hover:text-[#9E7A19]"
        >
          <RotateCw
            className={`h-3.5 w-3.5 text-[#C59B27] transition-transform duration-500 ${
              flipped ? 'rotate-180' : ''
            }`}
          />
          <span>
            {flipped
              ? lang === 'kk'
                ? 'Алдыңғы мұқаба'
                : lang === 'ru'
                ? 'Лицевая обложка'
                : 'Front Cover'
              : lang === 'kk'
              ? 'Артқы мұқабаны көру'
              : lang === 'ru'
              ? 'Обратная сторона'
              : 'Back Cover'}
          </span>
        </button>

        <button
          type="button"
          onClick={onReadClick}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B27]/40 bg-[#C59B27]/10 px-3.5 py-1.5 text-xs font-semibold text-[#9E7A19] transition-colors hover:bg-[#C59B27] hover:text-[#16263B]"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>
            {lang === 'kk'
              ? 'Оқуды ашу'
              : lang === 'ru'
              ? 'Открыть книгу'
              : 'Open Book'}
          </span>
        </button>
      </div>
    </div>
  );
};
