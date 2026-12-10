import React, { useEffect, useMemo, useState } from 'react';
import { Expand, Heart, Search } from 'lucide-react';
import { motion } from 'motion/react';
import type { Artwork, Category } from '../types';
import { formatPriceToman } from '../lib/format';
import { ArtworkVisual } from '../components/ArtworkVisual';

interface GalleryPageProps {
  categories: Category[];
  artworks: Artwork[];
  initialCategory?: string;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onZoom: (artwork: Artwork) => void;
  onSelectArtwork: (artwork: Artwork) => void;
}

const MASONRY_RATIOS = [
  'aspect-[3/4]',
  'aspect-[4/5]',
  'aspect-[4/3]',
  'aspect-[2/3]',
  'aspect-[1/1]',
  'aspect-[3/4]',
];

export const GalleryPage: React.FC<GalleryPageProps> = ({
  categories,
  artworks,
  initialCategory = 'all',
  wishlistIds,
  onToggleWishlist,
  onZoom,
  onSelectArtwork,
}) => {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedCategory(initialCategory || 'all');
  }, [initialCategory]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return artworks.filter((art) => {
      const matchCat = selectedCategory === 'all' || art.categoryId === selectedCategory;
      const matchSearch =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.description.toLowerCase().includes(q) ||
        art.medium.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [artworks, selectedCategory, searchQuery]);

  const activeCategoryObj = categories.find((c) => c.id === selectedCategory);

  return (
    <div className="bg-[#FAF8F3] min-h-[78vh]">
      {/* Minimal Editorial Gallery Header */}
      <section className="bg-[#FAF8F3] border-b border-[#C5A46D]/30 pt-12 pb-8 lg:pt-16 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="font-latin text-xs tracking-[0.24em] text-[#C5A46D] uppercase" dir="ltr">
                CURATED ARCHIVE · MAHYAR ART
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold text-[#191919]">گالری آثار</h1>
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                {activeCategoryObj
                  ? activeCategoryObj.description
                  : 'مجموعه آثار نقاشی مهیار؛ برای مشاهده تصویر در ابعاد بزرگ روی هر اثر کلیک کنید یا عنوان را برای جزئیات کامل باز نمایید.'}
              </p>
            </div>

            <div className="relative w-full md:w-64 shrink-0">
              <Search className="w-4 h-4 text-[#78716C] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی اثر..."
                className="w-full pr-9 pl-3 py-2 bg-transparent border-b border-[#C5A46D]/45 text-sm text-[#191919] focus:outline-none focus:border-[#111111] transition-colors"
              />
            </div>
          </div>

          {/* Minimal Typographic Category Filters */}
          <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#C5A46D]/20">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`relative py-2.5 text-xs sm:text-sm transition-colors duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'text-[#111111] font-semibold'
                  : 'text-[#6B665E] hover:text-[#111111]'
              }`}
            >
              همه آثار ({artworks.length})
              <span
                className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C5A46D] transition-transform duration-300 ${
                  selectedCategory === 'all' ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </button>

            {categories.map((cat) => {
              const count = artworks.filter((a) => a.categoryId === cat.id).length;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`relative py-2.5 text-xs sm:text-sm transition-colors duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#111111] font-semibold' : 'text-[#6B665E] hover:text-[#111111]'
                  }`}
                >
                  {cat.name} ({count})
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C5A46D] transition-transform duration-300 ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Masonry Grid — 2 columns on mobile, 3 columns on desktop */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-12 lg:py-16">
        {filtered.length === 0 ? (
          <div className="bg-[#F2EBDD]/50 rounded-xl border border-[#C5A46D]/30 py-20 text-center space-y-4">
            <p className="text-base text-[#57534E]">اثری مطابق با جستجو یا دسته‌بندی انتخاب‌شده یافت نشد.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="gallery-btn px-5 py-2 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm cursor-pointer"
            >
              نمایش همه آثار
            </button>
          </div>
        ) : (
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="columns-2 lg:columns-3 gap-4 sm:gap-7"
          >
            {filtered.map((art, idx) => {
              const ratioClass = MASONRY_RATIOS[idx % MASONRY_RATIOS.length];
              const categoryName = categories.find((c) => c.id === art.categoryId)?.name || 'اثر هنری';
              const wishlisted = wishlistIds.includes(art.id);

              return (
                <article key={art.id} className="break-inside-avoid mb-4 sm:mb-7 group">
                  <div className="relative rounded-xl overflow-hidden bg-[#F2EBDD] shadow-[0_14px_34px_-24px_rgba(17,17,17,0.18)]">
                    <div
                      onClick={() => onZoom(art)}
                      className={`relative w-full ${ratioClass} overflow-hidden cursor-zoom-in`}
                    >
                      <ArtworkVisual
                        src={art.imageUrl}
                        alt={art.title}
                        className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />

                      {/* Hover Overlay: Title Reveal + Subtle Gold Hairline */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/88 via-[#111111]/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-5">
                        <div className="text-[11px] text-[#C5A46D]">{categoryName}</div>
                        <h3 className="text-sm sm:text-lg font-medium text-[#FAF8F3] mt-0.5 leading-snug">
                          {art.title}
                        </h3>
                        <div className="w-10 h-[1px] bg-[#C5A46D]/80 my-2" />
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#F2EBDD]/85">
                          <span className="tabular-nums">
                            {art.available ? formatPriceToman(art.price) : 'واگذار شده'}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectArtwork(art);
                            }}
                            className="text-[#C5A46D] hover:text-[#FAF8F3] underline underline-offset-4 cursor-pointer"
                          >
                            جزئیات اثر
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Top Subtle Actions */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onZoom(art);
                        }}
                        aria-label={`بزرگ‌نمایی ${art.title}`}
                        className="w-8 h-8 rounded-lg bg-[#FAF8F3]/92 text-[#111111] flex items-center justify-center hover:bg-[#C5A46D] transition-colors cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(art.id);
                        }}
                        aria-label="افزودن به علاقه‌مندی"
                        className="w-8 h-8 rounded-lg bg-[#FAF8F3]/92 text-[#111111] flex items-center justify-center hover:bg-[#C5A46D] transition-colors cursor-pointer"
                      >
                        <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-[#C5A46D] text-[#C5A46D]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Minimal Mobile-Friendly Caption Below Image */}
                  <div className="pt-2.5 flex items-baseline justify-between gap-2 px-0.5 sm:hidden">
                    <button
                      type="button"
                      onClick={() => onSelectArtwork(art)}
                      className="text-xs font-medium text-[#191919] truncate cursor-pointer"
                    >
                      {art.title}
                    </button>
                    <span className="text-[11px] text-[#6B665E] shrink-0">{categoryName}</span>
                  </div>
                </article>
              );
            })}
          </motion.div>
        )}
      </section>
    </div>
  );
};
