import React, { useEffect, useState } from 'react';
import { Heart, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentPath: string;
  wishlistCount: number;
  onNavigate: (path: string) => void;
  onOpenWishlist: () => void;
}

const NAV_ITEMS = [
  { path: '/', label: 'صفحه اصلی' },
  { path: '/gallery', label: 'گالری' },
  { path: '/shop', label: 'فروشگاه' },
  { path: '/about', label: 'درباره مهیار' },
  { path: '/contact', label: 'تماس' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  wishlistCount,
  onNavigate,
  onOpenWishlist,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHomeTop = (currentPath === '/' || currentPath === '') && !scrolled && !mobileOpen;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`${
        currentPath === '/' || currentPath === '' ? 'fixed inset-x-0 top-0' : 'sticky top-0'
      } z-40 transition-all duration-300 ${
        isHomeTop
          ? 'bg-transparent border-b border-white/10 text-[#FAF8F3]'
          : 'bg-[#FAF8F3]/92 backdrop-blur-md border-b border-[#C5A46D]/25 text-[#191919]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 h-16 md:h-20 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
        >
          <BrandLogo variant={isHomeTop ? 'light' : 'dark'} />
        </a>

        {/* Zone 2: Minimal Single-Line Navigation */}
        <nav
          className={`hidden lg:flex items-center gap-8 text-sm font-normal ${
            isHomeTop ? 'text-[#FAF8F3]/85' : 'text-[#57534E]'
          }`}
          aria-label="منوی اصلی"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.path === '/'
                ? currentPath === '/'
                : currentPath === item.path || currentPath.startsWith(`${item.path}/`);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.path);
                }}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-300 ${
                  active
                    ? isHomeTop
                      ? 'text-[#FAF8F3] font-medium'
                      : 'text-[#111111] font-medium'
                    : isHomeTop
                      ? 'hover:text-[#C5A46D]'
                      : 'hover:text-[#111111]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[1px] bg-[#C5A46D] transition-transform duration-300 origin-center ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Minimal Primary Action + Wishlist / Mobile Hamburger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label="فهرست علاقه‌مندی‌ها"
            className={`gallery-btn relative inline-flex items-center justify-center w-9 h-9 rounded-lg border cursor-pointer ${
              isHomeTop
                ? 'border-white/25 bg-black/20 text-[#FAF8F3] hover:border-[#C5A46D]'
                : 'border-[#C5A46D]/35 bg-white/70 text-[#191919] hover:border-[#111111]'
            }`}
          >
            <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-[#C5A46D] text-[#C5A46D]' : ''}`} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -left-1.5 w-4 h-4 rounded-full bg-[#C5A46D] text-[#111111] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNav('/commission')}
            className={`gallery-btn hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              isHomeTop
                ? 'border border-[#C5A46D]/70 bg-[#111111]/45 text-[#FAF8F3] hover:bg-[#C5A46D] hover:text-[#111111]'
                : 'border border-[#111111] bg-[#111111] text-[#FAF8F3] hover:bg-[#C5A46D] hover:border-[#C5A46D] hover:text-[#111111]'
            }`}
          >
            سفارش اختصاصی
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={mobileOpen}
            className={`gallery-btn lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border cursor-pointer ${
              isHomeTop
                ? 'border-white/25 bg-black/20 text-[#FAF8F3]'
                : 'border-[#C5A46D]/35 bg-white/70 text-[#191919]'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Dedicated Mobile Hamburger Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden bg-[#FAF8F3]/98 backdrop-blur-xl border-b border-[#C5A46D]/30 px-5 py-6 space-y-1 text-[#191919]"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                  className={`block py-3 px-3 rounded-lg text-sm transition-colors ${
                    active ? 'bg-[#F2EBDD] text-[#111111] font-medium' : 'text-[#191919] hover:bg-[#F2EBDD]/60'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-3 border-t border-[#C5A46D]/20">
              <button
                type="button"
                onClick={() => handleNav('/commission')}
                className="gallery-btn w-full py-2.5 rounded-lg bg-[#C5A46D] text-[#111111] text-sm font-medium cursor-pointer"
              >
                سفارش اثر اختصاصی
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
