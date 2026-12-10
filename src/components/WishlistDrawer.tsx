import React from 'react';
import { Heart, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Artwork, Category } from '../types';
import { formatPriceToman } from '../lib/format';
import { ArtworkVisual } from './ArtworkVisual';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  artworks: Artwork[];
  categories: Category[];
  wishlistIds: string[];
  onRemove: (id: string) => void;
  onSelectArtwork: (artwork: Artwork) => void;
  onOrderArtwork: (artwork: Artwork) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  open,
  onClose,
  artworks,
  categories,
  wishlistIds,
  onRemove,
  onSelectArtwork,
  onOrderArtwork,
}) => {
  const items = artworks.filter((a) => wishlistIds.includes(a.id));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-[#111111]/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="علاقه‌مندی‌ها"
        >
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FAF8F3] h-full flex flex-col border-r border-[#C5A46D]/30 shadow-2xl"
          >
            <div className="px-6 py-5 border-b border-[#C5A46D]/25 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Heart className="w-5 h-5 text-[#C5A46D] fill-[#C5A46D]" />
                <h2 className="text-lg font-medium text-[#191919]">آثار مورد علاقه ({items.length})</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن"
                className="gallery-btn p-2 rounded-lg text-[#57534E] hover:bg-[#F2EBDD] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <Heart className="w-10 h-10 text-[#C5A46D]/60 mx-auto" strokeWidth={1.25} />
                  <p className="text-sm text-[#57534E]">هنوز اثری به فهرست علاقه‌مندی‌های خود اضافه نکرده‌اید.</p>
                </div>
              ) : (
                items.map((art) => {
                  const cat = categories.find((c) => c.id === art.categoryId)?.name;
                  return (
                    <div key={art.id} className="bg-white rounded-xl border border-[#C5A46D]/25 p-3 flex gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectArtwork(art);
                        }}
                        className="w-20 h-24 rounded-lg bg-[#F2EBDD] shrink-0 overflow-hidden cursor-pointer"
                      >
                        <ArtworkVisual src={art.imageUrl} alt={art.title} />
                      </button>
                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                        <div>
                          <div className="text-xs text-[#6B665E]">{cat}</div>
                          <h3 className="text-sm font-semibold text-[#191919] truncate mt-0.5">{art.title}</h3>
                          <div className="text-xs font-medium text-[#9A7A42] tabular-nums mt-1">
                            {art.available ? formatPriceToman(art.price) : 'واگذار شده'}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2">
                          {art.available ? (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOrderArtwork(art);
                              }}
                              className="gallery-btn text-xs px-3 py-1.5 rounded-lg bg-[#111111] text-[#FAF8F3] hover:bg-[#C5A46D] hover:text-[#111111] cursor-pointer"
                            >
                              ثبت سفارش
                            </button>
                          ) : (
                            <span className="text-xs text-[#6B665E]">ناموجود</span>
                          )}
                          <button
                            type="button"
                            onClick={() => onRemove(art.id)}
                            aria-label="حذف از علاقه‌مندی‌ها"
                            className="gallery-btn p-1.5 rounded-lg text-[#6B665E] hover:text-[#991B1B] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
