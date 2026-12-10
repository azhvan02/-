import React, { useEffect } from 'react';
import { ArrowRight, Expand, Heart, ShoppingBag } from 'lucide-react';
import type { Artwork, Category } from '../types';
import { api } from '../lib/api';
import { formatNumberFa, formatPriceToman } from '../lib/format';
import { ArtworkVisual } from '../components/ArtworkVisual';

interface ArtworkDetailPageProps {
  artwork: Artwork | undefined;
  categories: Category[];
  relatedArtworks: Artwork[];
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onZoom: (artwork: Artwork) => void;
  onOrderArtwork: (artwork: Artwork) => void;
  onNavigate: (path: string) => void;
  onSelectArtwork: (artwork: Artwork) => void;
}

export const ArtworkDetailPage: React.FC<ArtworkDetailPageProps> = ({
  artwork,
  categories,
  relatedArtworks,
  isWishlisted,
  onToggleWishlist,
  onZoom,
  onOrderArtwork,
  onNavigate,
  onSelectArtwork,
}) => {
  useEffect(() => {
    if (!artwork?.id) return;
    api.trackArtworkView(artwork.id).catch(() => {});
  }, [artwork?.id]);

  if (!artwork) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="text-2xl font-semibold text-[#191919]">اثر مورد نظر یافت نشد</h1>
        <p className="text-sm text-[#57534E]">ممکن است این اثر از نمایشگاه آرشیو شده یا نشانی آن تغییر کرده باشد.</p>
        <button
          type="button"
          onClick={() => onNavigate('/gallery')}
          className="gallery-btn px-6 py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm cursor-pointer"
        >
          بازگشت به گالری
        </button>
      </div>
    );
  }

  const categoryName = categories.find((c) => c.id === artwork.categoryId)?.name || 'اثر هنری';

  return (
    <div className="bg-[#FAF8F3] py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        {/* Back Breadcrumb */}
        <button
          type="button"
          onClick={() => onNavigate('/gallery')}
          className="gallery-btn inline-flex items-center gap-2 text-xs font-medium text-[#57534E] hover:text-[#111111] mb-8 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>بازگشت به گالری آثار</span>
        </button>

        {/* Museum Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Framed Viewer */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="relative rounded-xl bg-white border border-[#C5A46D]/30 p-4 sm:p-8 shadow-[0_20px_50px_-30px_rgba(17,17,17,0.18)]">
              <div
                onClick={() => onZoom(artwork)}
                className="aspect-[3/4] max-h-[72vh] mx-auto rounded-lg overflow-hidden bg-[#F2EBDD] cursor-zoom-in"
              >
                <ArtworkVisual src={artwork.imageUrl} alt={artwork.title} objectFit="contain" />
              </div>

              <button
                type="button"
                onClick={() => onZoom(artwork)}
                className="gallery-btn mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#57534E] hover:text-[#111111] cursor-pointer"
              >
                <Expand className="w-4 h-4" />
                <span>مشاهده اثر در Lightbox تمام‌صفحه</span>
              </button>
            </div>
          </div>

          {/* Sticky Purchase & Accession Info */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3 border-b border-[#C5A46D]/30 pb-6">
              <div className="flex items-center gap-2 text-xs text-[#C5A46D]">
                <span className="font-latin tracking-[0.2em]">{artwork.code}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#57534E]">{categoryName}</span>
              </div>
              <h1 className="text-3xl font-semibold text-[#191919] leading-snug">{artwork.title}</h1>
              <div className="text-xl sm:text-2xl font-semibold text-[#111111] tabular-nums pt-2">
                {artwork.available ? formatPriceToman(artwork.price) : 'واگذار شده به کلکسیون'}
              </div>
            </div>

            <p className="text-base text-[#191919]/85 leading-loose">{artwork.description}</p>

            {artwork.story && (
              <div className="bg-[#F2EBDD]/60 rounded-xl border border-[#C5A46D]/25 p-5 space-y-2">
                <div className="text-xs font-medium text-[#9A7A42]">درباره شکل‌گیری این اثر</div>
                <p className="text-sm text-[#57534E] leading-loose">{artwork.story}</p>
              </div>
            )}

            {/* Accession Metadata List */}
            <dl className="divide-y divide-[#C5A46D]/25 border-y border-[#C5A46D]/30 text-sm">
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-[#6B665E]">تکنیک و متریال</dt>
                <dd className="text-[#191919] font-medium text-left">{artwork.medium}</dd>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-[#6B665E]">ابعاد اثر</dt>
                <dd className="text-[#191919] font-medium">{artwork.dimensions}</dd>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-[#6B665E]">سال خلق</dt>
                <dd className="text-[#191919] font-medium tabular-nums">{artwork.year}</dd>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-[#6B665E]">وضعیت در کلکسیون</dt>
                <dd className={`font-medium ${artwork.available ? 'text-[#14532D]' : 'text-[#6B665E]'}`}>
                  {artwork.available ? 'موجود برای خرید' : 'فروخته شده'}
                </dd>
              </div>
              <div className="py-3.5 flex justify-between gap-4">
                <dt className="text-[#6B665E]">تعداد بازدید</dt>
                <dd className="text-[#191919] tabular-nums">{formatNumberFa(artwork.views)} بازدید</dd>
              </div>
            </dl>

            {/* Primary Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              {artwork.available ? (
                <button
                  type="button"
                  onClick={() => onOrderArtwork(artwork)}
                  className="gallery-btn flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-[#C5A46D] text-[#111111] text-sm font-medium hover:bg-[#111111] hover:text-[#FAF8F3] cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>ثبت سفارش خرید اثر</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('/commission')}
                  className="gallery-btn flex-1 py-3 px-5 rounded-lg bg-[#C5A46D] text-[#111111] text-sm font-medium hover:bg-[#111111] hover:text-[#FAF8F3] cursor-pointer"
                >
                  سفارش اثر اختصاصی با همین سبک
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleWishlist(artwork.id)}
                className="gallery-btn inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg border border-[#C5A46D]/45 bg-white text-sm font-medium text-[#191919] hover:border-[#111111] cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#C5A46D] text-[#C5A46D]' : ''}`} />
                <span>{isWishlisted ? 'ذخیره‌شده' : 'علاقه‌مندی'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Related Works */}
        {relatedArtworks.length > 0 && (
          <div className="mt-20 pt-14 border-t border-[#C5A46D]/30">
            <h2 className="text-2xl font-semibold text-[#191919] mb-8">آثار مرتبط در گالری</h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
              {relatedArtworks.slice(0, 3).map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectArtwork(rel)}
                  className="gallery-card text-right bg-white rounded-xl border border-[#C5A46D]/25 p-2.5 sm:p-3 hover:border-[#C5A46D] cursor-pointer"
                >
                  <div className="aspect-[3/4] rounded-lg bg-[#F2EBDD] mb-3 overflow-hidden">
                    <ArtworkVisual src={rel.imageUrl} alt={rel.title} />
                  </div>
                  <div className="px-1 pb-1">
                    <div className="text-sm font-semibold text-[#191919] truncate">{rel.title}</div>
                    <div className="text-xs text-[#9A7A42] mt-1 tabular-nums">
                      {rel.available ? formatPriceToman(rel.price) : 'واگذار شده'}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
