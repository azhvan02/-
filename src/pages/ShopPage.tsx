import React, { useMemo, useState } from 'react';
import { Heart, ShoppingBag, Sparkles } from 'lucide-react';
import type { Artwork, Category } from '../types';
import { formatPriceToman } from '../lib/format';
import { ArtworkVisual } from '../components/ArtworkVisual';

interface ShopPageProps {
  categories: Category[];
  artworks: Artwork[];
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectArtwork: (artwork: Artwork) => void;
  onOrderArtwork: (artwork: Artwork) => void;
  onNavigate: (path: string) => void;
}

type SortKey = 'newest' | 'price-asc' | 'price-desc';

export const ShopPage: React.FC<ShopPageProps> = ({
  categories,
  artworks,
  wishlistIds,
  onToggleWishlist,
  onSelectArtwork,
  onOrderArtwork,
  onNavigate,
}) => {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('newest');

  const items = useMemo(() => {
    const base = artworks.filter((art) => {
      if (categoryFilter !== 'all' && art.categoryId !== categoryFilter) return false;
      if (onlyAvailable && !art.available) return false;
      return true;
    });
    return [...base].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [artworks, categoryFilter, onlyAvailable, sortBy]);

  return (
    <div className="bg-[#FAF8F3] min-h-[78vh]">
      {/* Storefront Header */}
      <section className="bg-[#FAF8F3] border-b border-[#C5A46D]/30 pt-12 pb-8 lg:pt-16 lg:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="font-latin text-xs tracking-[0.24em] text-[#C5A46D] uppercase" dir="ltr">
                COLLECTOR ACQUISITION · MAHYAR ART
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold text-[#191919]">فروشگاه آثار هنری</h1>
              <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
                تمامی آثار ارائه‌شده در فروشگاه MAHYAR ART تک‌نسخه (اورجینال) یا ادیشن محدود امضاشده بوده و همراه با گواهی اصالت و بسته‌بندی ایمن ارسال می‌شوند.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/commission')}
              className="gallery-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C5A46D] text-[#111111] text-xs sm:text-sm font-medium hover:bg-[#111111] hover:text-[#FAF8F3] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>درخواست نقاشی اختصاصی</span>
            </button>
          </div>

          {/* Minimal Filter & Sort Toolbar */}
          <div className="mt-8 pt-4 border-t border-[#C5A46D]/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`relative py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === 'all' ? 'text-[#111111]' : 'text-[#6B665E] hover:text-[#111111]'
                }`}
              >
                همه دسته‌ها
                <span
                  className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C5A46D] transition-transform duration-300 ${
                    categoryFilter === 'all' ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`relative py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === cat.id ? 'text-[#111111]' : 'text-[#6B665E] hover:text-[#111111]'
                  }`}
                >
                  {cat.name}
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-[#C5A46D] transition-transform duration-300 ${
                      categoryFilter === cat.id ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <label className="inline-flex items-center gap-2 text-xs text-[#191919] cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="accent-[#111111] w-4 h-4 rounded"
                />
                <span>فقط آثار موجود</span>
              </label>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="مرتب‌سازی آثار"
                className="px-3 py-1.5 rounded-lg bg-white border border-[#C5A46D]/35 text-xs text-[#191919] focus:outline-none focus:border-[#111111]"
              >
                <option value="newest">جدیدترین آثار</option>
                <option value="price-asc">قیمت: از کم به زیاد</option>
                <option value="price-desc">قیمت: از زیاد به کم</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid — 2-col on mobile, 3-col on desktop */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-12 lg:py-16">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          {items.map((art) => {
            const catName = categories.find((c) => c.id === art.categoryId)?.name || '';
            const wishlisted = wishlistIds.includes(art.id);
            return (
              <article
                key={art.id}
                className="gallery-card group bg-white rounded-xl border border-[#C5A46D]/25 p-2.5 sm:p-3.5 flex flex-col"
              >
                <div className="relative aspect-[3/4] rounded-lg bg-[#F2EBDD] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onSelectArtwork(art)}
                    className="w-full h-full block cursor-pointer"
                  >
                    <ArtworkVisual
                      src={art.imageUrl}
                      alt={art.title}
                      className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(art.id)}
                    aria-label={wishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                    className="gallery-btn absolute top-2.5 left-2.5 w-8 h-8 rounded-lg bg-[#FAF8F3]/92 flex items-center justify-center hover:bg-[#C5A46D] cursor-pointer"
                  >
                    <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-[#C5A46D] text-[#C5A46D]' : 'text-[#111111]'}`} />
                  </button>
                </div>

                <div className="px-1 sm:px-2 pt-3.5 pb-1 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-[#6B665E]">
                      <span>{catName}</span>
                      <span aria-hidden="true">·</span>
                      <span className={art.available ? 'text-[#14532D] font-medium' : 'text-[#6B665E]'}>
                        {art.available ? 'موجود' : 'واگذار شده'}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-[#191919] line-clamp-1">
                      <button
                        type="button"
                        onClick={() => onSelectArtwork(art)}
                        className="text-right hover:text-[#C5A46D] transition-colors cursor-pointer"
                      >
                        {art.title}
                      </button>
                    </h3>
                    <div className="text-xs sm:text-sm font-semibold text-[#111111] tabular-nums">
                      {formatPriceToman(art.price)}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#C5A46D]/20 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    {art.available ? (
                      <button
                        type="button"
                        onClick={() => onOrderArtwork(art)}
                        className="gallery-btn flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#111111] text-[#FAF8F3] text-xs font-medium hover:bg-[#C5A46D] hover:text-[#111111] cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>ثبت سفارش</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigate('/commission')}
                        className="gallery-btn flex-1 py-2 px-3 rounded-lg border border-[#C5A46D]/40 text-[#57534E] text-xs font-medium hover:border-[#111111] hover:text-[#111111] cursor-pointer"
                      >
                        سفارش مشابه
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectArtwork(art)}
                      className="gallery-btn px-3 py-2 rounded-lg border border-[#C5A46D]/30 text-xs text-[#191919] hover:border-[#111111] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      جزئیات
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
