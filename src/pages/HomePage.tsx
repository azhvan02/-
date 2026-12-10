import React, { useRef } from 'react';
import { ArrowLeft, Expand, Heart } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import type { Artwork, Category, SiteSettings } from '../types';
import { formatPriceToman } from '../lib/format';
import { ArtworkVisual } from '../components/ArtworkVisual';

interface HomePageProps {
  settings: SiteSettings;
  categories: Category[];
  artworks: Artwork[];
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onNavigate: (path: string) => void;
  onZoom: (artwork: Artwork) => void;
  onSelectArtwork: (artwork: Artwork) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  settings,
  categories,
  artworks,
  wishlistIds,
  onToggleWishlist,
  onNavigate,
  onZoom,
  onSelectArtwork,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImageY = useTransform(heroScroll, [0, 1], ['0%', '14%']);

  const { scrollYProgress: portraitScroll } = useScroll({
    target: portraitRef,
    offset: ['start end', 'end start'],
  });
  const portraitY = useTransform(portraitScroll, [0, 1], ['-4%', '5%']);

  const featuredArtworks = artworks.filter((a) => a.isFeatured).slice(0, 3);
  const newArtworks = artworks.filter((a) => a.isNew).slice(0, 3);
  const displayFeatured = featuredArtworks.length > 0 ? featuredArtworks : artworks.slice(0, 3);
  const displayNew = newArtworks.length > 0 ? newArtworks : artworks.slice(0, 3);

  const leadFeatured = displayFeatured[0];
  const secondaryFeatured = displayFeatured.slice(1, 3);

  return (
    <div>
      {/* 1. Full-Width Luxury Hero with Parallax Scroll */}
      <section
        ref={heroRef}
        className="relative min-h-[86vh] lg:min-h-[92vh] w-full overflow-hidden bg-[#111111] flex items-end"
      >
        {/* Parallax Artwork Layer */}
        <motion.div
          style={{ y: heroImageY }}
          className="absolute inset-0 -top-10 -bottom-10 will-change-transform"
        >
          <ArtworkVisual
            src={settings.heroImage}
            alt={`${settings.brandName} — ${settings.heroTitle}`}
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Measured Museum Scrim for Contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#111111]/92 via-[#111111]/45 to-[#111111]/55 pointer-events-none"
          aria-hidden="true"
        />

        {/* Hero Editorial Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 pt-28 pb-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center gap-3 text-xs text-[#C5A46D]">
                <span className="w-8 h-[1px] bg-[#C5A46D]" aria-hidden="true" />
                <span className="font-latin tracking-[0.26em] uppercase" dir="ltr">
                  MAHYAR · CONTEMPORARY FINE ART
                </span>
              </div>

              <h1
                className="font-latin text-4xl sm:text-6xl lg:text-7xl font-normal tracking-[0.06em] text-[#FAF8F3] leading-[1.08]"
                dir="ltr"
              >
                ART IS MY LANGUAGE
              </h1>

              <div className="space-y-2 max-w-xl">
                <p className="text-lg sm:text-xl font-medium text-[#F2EBDD]">
                  {settings.heroTitle}
                </p>
                <p className="text-sm sm:text-base text-[#F2EBDD]/78 leading-relaxed">
                  {settings.heroSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/gallery')}
                  className="gallery-btn inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-[#C5A46D] text-[#111111] text-sm font-medium hover:bg-[#FAF8F3] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>مشاهده گالری</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="gallery-btn py-2 text-sm text-[#FAF8F3]/90 border-b border-[#C5A46D]/60 hover:text-[#C5A46D] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  معرفی هنرمند — MAHYAR
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 lg:text-left text-xs text-[#F2EBDD]/70 space-y-1.5 border-t lg:border-t-0 border-white/15 pt-4 lg:pt-0">
              <div className="font-latin tracking-[0.2em] text-[#C5A46D]" dir="ltr">
                EXHIBITION COLLECTION
              </div>
              <div>{settings.heroEyebrow}</div>
              <div>{settings.experienceYears}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Asymmetric Featured Exhibition (بهترین آثار نقاشی) */}
      <section className="py-20 lg:py-28 bg-[#FAF8F3] border-b border-[#C5A46D]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#C5A46D]/30 mb-14">
            <div className="space-y-2">
              <div className="font-latin text-xs tracking-[0.22em] text-[#C5A46D] uppercase" dir="ltr">
                SELECTED MASTERWORKS
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#191919]">بهترین آثار نقاشی</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="gallery-btn inline-flex items-center gap-2 text-sm text-[#191919] hover:text-[#C5A46D] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>ورود به گالری آثار</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          {leadFeatured && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
            >
              {/* Dominant Lead Work */}
              <article className="lg:col-span-7 group">
                <div className="relative aspect-[4/3] lg:aspect-[16/12] rounded-xl overflow-hidden bg-[#F2EBDD] shadow-[0_20px_50px_-28px_rgba(17,17,17,0.2)]">
                  <button
                    type="button"
                    onClick={() => onSelectArtwork(leadFeatured)}
                    className="w-full h-full block cursor-pointer"
                  >
                    <ArtworkVisual
                      src={leadFeatured.imageUrl}
                      alt={leadFeatured.title}
                      className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </button>
                  <div className="absolute top-4 left-4 flex items-center gap-2 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                    <button
                      type="button"
                      onClick={() => onZoom(leadFeatured)}
                      aria-label={`بزرگ‌نمایی ${leadFeatured.title}`}
                      className="w-9 h-9 rounded-lg bg-[#FAF8F3]/95 text-[#111111] flex items-center justify-center hover:bg-[#C5A46D] transition-colors cursor-pointer"
                    >
                      <Expand className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(leadFeatured.id)}
                      aria-label="افزودن به علاقه‌مندی"
                      className="w-9 h-9 rounded-lg bg-[#FAF8F3]/95 text-[#111111] flex items-center justify-center hover:bg-[#C5A46D] transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          wishlistIds.includes(leadFeatured.id) ? 'fill-[#C5A46D] text-[#C5A46D]' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="pt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#C5A46D]/25 pb-5">
                  <div className="space-y-1.5">
                    <div className="text-xs text-[#6B665E]">
                      {categories.find((c) => c.id === leadFeatured.categoryId)?.name}
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{leadFeatured.dimensions}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-semibold text-[#191919]">
                      <button
                        type="button"
                        onClick={() => onSelectArtwork(leadFeatured)}
                        className="hover:text-[#C5A46D] transition-colors cursor-pointer"
                      >
                        {leadFeatured.title}
                      </button>
                    </h3>
                    <p className="text-sm text-[#57534E] max-w-lg leading-relaxed">{leadFeatured.description}</p>
                  </div>
                  <div className="text-sm font-semibold text-[#111111] tabular-nums shrink-0">
                    {leadFeatured.available ? formatPriceToman(leadFeatured.price) : 'واگذار شده'}
                  </div>
                </div>
              </article>

              {/* Offset Secondary Works */}
              <div className="lg:col-span-5 lg:pt-14 space-y-10">
                {secondaryFeatured.map((art) => {
                  const catName = categories.find((c) => c.id === art.categoryId)?.name;
                  const wishlisted = wishlistIds.includes(art.id);
                  return (
                    <article key={art.id} className="group flex flex-col sm:flex-row lg:flex-row gap-5 items-start">
                      <div className="relative w-full sm:w-44 aspect-[3/4] rounded-xl overflow-hidden bg-[#F2EBDD] shrink-0 shadow-[0_14px_34px_-22px_rgba(17,17,17,0.18)]">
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
                          onClick={() => onZoom(art)}
                          aria-label={`بزرگ‌نمایی ${art.title}`}
                          className="absolute top-2.5 left-2.5 w-8 h-8 rounded-lg bg-[#FAF8F3]/92 text-[#111111] flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 hover:bg-[#C5A46D] cursor-pointer"
                        >
                          <Expand className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex-1 space-y-2.5 pt-1">
                        <div className="text-xs text-[#6B665E]">
                          {catName} · {art.dimensions}
                        </div>
                        <h3 className="text-lg font-semibold text-[#191919]">
                          <button
                            type="button"
                            onClick={() => onSelectArtwork(art)}
                            className="text-right hover:text-[#C5A46D] transition-colors cursor-pointer"
                          >
                            {art.title}
                          </button>
                        </h3>
                        <p className="text-xs sm:text-sm text-[#57534E] line-clamp-2 leading-relaxed">
                          {art.description}
                        </p>
                        <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#C5A46D]/25">
                          <span className="text-xs font-semibold text-[#111111] tabular-nums">
                            {art.available ? formatPriceToman(art.price) : 'واگذار شده'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(art.id)}
                            aria-label="علاقه‌مندی"
                            className="text-[#57534E] hover:text-[#C5A46D] transition-colors cursor-pointer"
                          >
                            <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#C5A46D] text-[#C5A46D]' : ''}`} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* 3. Warm Cream Style Manifesto & New Works */}
      <section className="py-20 lg:py-28 bg-[#F2EBDD] border-b border-[#C5A46D]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-12 border-b border-[#C5A46D]/35"
          >
            <div className="lg:col-span-5 space-y-2">
              <div className="font-latin text-xs tracking-[0.22em] text-[#9A7A42] uppercase" dir="ltr">
                ARTISTIC PHILOSOPHY
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#191919] leading-snug">
                {settings.artStyleTitle}
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <p className="text-base text-[#191919]/85 leading-loose">{settings.artStyleDescription}</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#191919]">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onNavigate(`/gallery?cat=${cat.id}`)}
                    className="py-1 border-b border-[#C5A46D]/50 hover:border-[#111111] hover:text-[#9A7A42] transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* New Artworks Asymmetric Strip */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="space-y-2">
                <div className="font-latin text-xs tracking-[0.22em] text-[#9A7A42] uppercase" dir="ltr">
                  LATEST FROM THE ATELIER
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[#191919]">آثار جدید</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="gallery-btn inline-flex items-center gap-2 text-sm text-[#191919] hover:text-[#9A7A42] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>فروشگاه و سفارش آثار</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 items-start"
            >
              {displayNew.map((art, index) => (
                <article
                  key={art.id}
                  className={`group ${index === 1 ? 'md:mt-8' : ''}`}
                >
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#FAF8F3] shadow-[0_16px_36px_-24px_rgba(17,17,17,0.18)]">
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
                    <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#111111]/85 via-[#111111]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                      <div className="text-xs text-[#C5A46D]">
                        {categories.find((c) => c.id === art.categoryId)?.name}
                      </div>
                      <div className="text-sm font-medium text-[#FAF8F3] mt-0.5">{art.title}</div>
                    </div>
                  </div>
                  <div className="pt-4 flex items-baseline justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-[#191919]">
                        <button
                          type="button"
                          onClick={() => onSelectArtwork(art)}
                          className="hover:text-[#9A7A42] transition-colors cursor-pointer"
                        >
                          {art.title}
                        </button>
                      </h3>
                      <div className="text-xs text-[#57534E] mt-0.5">{art.dimensions}</div>
                    </div>
                    <div className="text-xs font-semibold text-[#111111] tabular-nums shrink-0">
                      {art.available ? formatPriceToman(art.price) : 'واگذار شده'}
                    </div>
                  </div>
                </article>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Artist Introduction (MAHYAR) with Subtle Parallax */}
      <section className="py-20 lg:py-28 bg-[#FAF8F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div ref={portraitRef} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-5">
              <div className="relative max-w-md mx-auto">
                <div className="aspect-[3/4] rounded-xl overflow-hidden bg-[#F2EBDD] shadow-[0_24px_54px_-28px_rgba(17,17,17,0.22)]">
                  <motion.div style={{ y: portraitY }} className="w-full h-[108%] -mt-[4%] will-change-transform">
                    <ArtworkVisual
                      src={settings.artistPortrait}
                      alt={`پرتره هنرمند ${settings.artistName}`}
                    />
                  </motion.div>
                </div>
                <div className="hidden sm:block absolute -bottom-3 -right-3 w-24 h-24 border-b border-r border-[#C5A46D] rounded-br-xl pointer-events-none" />
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-7"
            >
              <div className="space-y-2">
                <div className="font-latin text-xs tracking-[0.26em] text-[#C5A46D] uppercase" dir="ltr">
                  THE ARTIST · MAHYAR
                </div>
                <h2 className="text-3xl sm:text-4xl font-semibold text-[#191919]">
                  {settings.artistName}
                </h2>
                <p className="text-sm text-[#57534E]">{settings.artistTitle}</p>
              </div>

              <blockquote className="py-5 border-y border-[#C5A46D]/35 text-lg sm:text-xl font-normal text-[#191919] leading-relaxed">
                «{settings.aboutQuote}»
              </blockquote>

              <p className="text-base text-[#191919]/80 leading-loose max-w-2xl">
                {settings.aboutBio}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
                <div>
                  <div className="text-base font-semibold text-[#111111]">{settings.experienceYears}</div>
                  <div className="text-xs text-[#6B665E] mt-1">سابقه آفرینش هنری</div>
                </div>
                <div>
                  <div className="text-base font-semibold text-[#111111]">{settings.exhibitionsCount}</div>
                  <div className="text-xs text-[#6B665E] mt-1">نمایشگاه‌های گالری</div>
                </div>
                <div>
                  <div className="text-base font-semibold text-[#111111]">{settings.collectorsCount}</div>
                  <div className="text-xs text-[#6B665E] mt-1">کلکسیون‌های شخصی</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="gallery-btn px-6 py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm font-medium hover:bg-[#C5A46D] hover:text-[#111111] cursor-pointer"
                >
                  درباره هنرمند مهیار
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/commission')}
                  className="gallery-btn px-6 py-2.5 rounded-lg border border-[#C5A46D] text-[#191919] text-sm font-medium hover:bg-[#F2EBDD] cursor-pointer"
                >
                  سفارش اثر اختصاصی
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};
