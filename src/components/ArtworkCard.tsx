import React from 'react';
import { Expand, Heart } from 'lucide-react';
import type { Artwork, Category } from '../types';
import { formatPriceToman } from '../lib/format';
import { ArtworkVisual } from './ArtworkVisual';

interface ArtworkCardProps {
  artwork: Artwork;
  category?: Category;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onZoom: (artwork: Artwork) => void;
  onSelect: (artwork: Artwork) => void;
}

export const ArtworkCard: React.FC<ArtworkCardProps> = ({
  artwork,
  category,
  isWishlisted,
  onToggleWishlist,
  onZoom,
  onSelect,
}) => {
  return (
    <article className="gallery-card group bg-white rounded-xl border border-[#C5A46D]/25 p-3 flex flex-col">
      {/* Inner Framed Gallery Image */}
      <div className="relative aspect-[3/4] rounded-lg bg-[#F2EBDD] overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(artwork)}
          className="w-full h-full block text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C5A46D]"
          aria-label={`مشاهده جزئیات ${artwork.title}`}
        >
          <ArtworkVisual
            src={artwork.imageUrl}
            alt={artwork.title}
            className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4 pointer-events-none">
            <span className="text-xs text-[#C5A46D] font-medium">{artwork.title}</span>
          </div>
        </button>

        {/* Functional Quick Actions */}
        <div className="absolute top-3 left-3 flex items-center gap-2 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onZoom(artwork);
            }}
            aria-label={`بزرگ‌نمایی ${artwork.title}`}
            className="w-8 h-8 rounded-lg bg-[#FAF8F3]/95 text-[#111111] flex items-center justify-center hover:bg-[#C5A46D] transition-colors cursor-pointer"
          >
            <Expand className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(artwork.id);
            }}
            aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
            className="w-8 h-8 rounded-lg bg-[#FAF8F3]/95 text-[#111111] flex items-center justify-center hover:bg-[#C5A46D] transition-colors cursor-pointer"
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#C5A46D] text-[#C5A46D]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Card Body - Zero-Pill Metadata */}
      <div className="px-2 pt-4 pb-1 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#6B665E]">
            <span>{category?.name || 'اثر هنری'}</span>
            <span aria-hidden="true">·</span>
            <span>{artwork.dimensions}</span>
            {artwork.isNew && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#C5A46D] font-medium">جدید</span>
              </>
            )}
          </div>

          <h3 className="text-base font-semibold text-[#191919] leading-snug">
            <button
              type="button"
              onClick={() => onSelect(artwork)}
              className="text-right hover:text-[#C5A46D] transition-colors cursor-pointer"
            >
              {artwork.title}
            </button>
          </h3>

          <p className="text-xs sm:text-sm text-[#57534E] line-clamp-2 leading-relaxed">{artwork.description}</p>
        </div>

        <div className="pt-3 border-t border-[#C5A46D]/20 flex items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-semibold text-[#111111] tabular-nums">
            {artwork.available ? formatPriceToman(artwork.price) : 'واگذار شده'}
          </span>

          <button
            type="button"
            onClick={() => onSelect(artwork)}
            className="text-xs font-medium text-[#9A7A42] hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            مشاهده اثر
          </button>
        </div>
      </div>
    </article>
  );
};
