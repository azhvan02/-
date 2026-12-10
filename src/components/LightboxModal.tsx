import React, { useEffect, useState } from 'react';
import { X, ZoomIn, ZoomOut, ChevronRight, ChevronLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Artwork, Category } from '../types';
import { formatPriceToman } from '../lib/format';
import { ArtworkVisual } from './ArtworkVisual';

interface LightboxModalProps {
  artwork: Artwork | null;
  categories: Category[];
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onOpenDetail: (artwork: Artwork) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  artwork,
  categories,
  onClose,
  onPrev,
  onNext,
  onOpenDetail,
}) => {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [artwork?.id]);

  useEffect(() => {
    if (!artwork) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && onPrev) onPrev();
      if (e.key === 'ArrowLeft' && onNext) onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [artwork, onClose, onPrev, onNext]);

  const categoryName = artwork ? categories.find((c) => c.id === artwork.categoryId)?.name || '' : '';

  return (
    <AnimatePresence>
      {artwork && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 bg-[#111111]/95 backdrop-blur-md flex flex-col justify-between p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={artwork.title}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-4 text-[#FAF8F3]">
            <div className="flex items-center gap-3 text-xs text-[#F2EBDD]/80">
              <span className="font-latin tracking-[0.2em] text-[#C5A46D]">{artwork.code}</span>
              {categoryName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{categoryName}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{artwork.dimensions}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="gallery-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs border border-white/15 bg-white/5 text-[#FAF8F3] hover:border-[#C5A46D] cursor-pointer"
              >
                {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                <span>{zoomed ? 'نمای استاندارد' : 'بزرگ‌نمایی'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن پیش‌نمایش"
                className="gallery-btn p-2 rounded-lg border border-white/15 bg-white/5 text-[#FAF8F3] hover:border-[#C5A46D] hover:text-[#C5A46D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Artwork Frame */}
          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            {onPrev && (
              <button
                type="button"
                onClick={onPrev}
                aria-label="اثر قبلی"
                className="gallery-btn hidden md:flex items-center justify-center w-11 h-11 rounded-full border border-white/15 bg-black/40 text-[#FAF8F3] hover:border-[#C5A46D] z-10 cursor-pointer ml-4"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            <motion.div
              key={artwork.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setZoomed((z) => !z)}
              className={`relative max-h-[72vh] max-w-4xl w-full h-full flex items-center justify-center cursor-zoom-in transition-transform duration-300 ease-out ${
                zoomed ? 'scale-125 cursor-zoom-out' : 'scale-100'
              }`}
            >
              <div className="h-full max-h-[70vh] aspect-[3/4] md:aspect-auto md:max-w-[78vw] p-3 rounded-xl bg-[#191919] border border-[#C5A46D]/25 shadow-2xl flex items-center justify-center">
                <ArtworkVisual
                  src={artwork.imageUrl}
                  alt={artwork.title}
                  objectFit="contain"
                  className="max-h-[65vh] w-auto rounded-lg"
                />
              </div>
            </motion.div>

            {onNext && (
              <button
                type="button"
                onClick={onNext}
                aria-label="اثر بعدی"
                className="gallery-btn hidden md:flex items-center justify-center w-11 h-11 rounded-full border border-white/15 bg-black/40 text-[#FAF8F3] hover:border-[#C5A46D] z-10 cursor-pointer mr-4"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Bottom Metadata & Action */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-t border-white/10 pt-4 text-[#FAF8F3]">
            <div className="max-w-2xl">
              <h2 className="text-xl md:text-2xl font-medium text-[#FAF8F3]">{artwork.title}</h2>
              <p className="text-sm text-[#F2EBDD]/80 mt-1 leading-relaxed">{artwork.description}</p>
              <p className="text-xs text-[#F2EBDD]/60 mt-1">{artwork.medium}</p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-left">
                <div className="text-xs text-[#F2EBDD]/60">ارزش اثر</div>
                <div className="text-base font-medium text-[#C5A46D] tabular-nums">
                  {artwork.available ? formatPriceToman(artwork.price) : 'واگذار شده به کلکسیون'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDetail(artwork);
                }}
                className="gallery-btn px-5 py-2.5 rounded-lg bg-[#C5A46D] text-[#111111] text-sm font-medium hover:bg-[#FAF8F3] whitespace-nowrap shrink-0 cursor-pointer"
              >
                مشاهده جزئیات
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
