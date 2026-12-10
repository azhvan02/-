import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Artwork, Category, SiteSettings } from './types';
import { api } from './lib/api';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LightboxModal } from './components/LightboxModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { OrderModal } from './components/OrderModal';
import { HomePage } from './pages/HomePage';
import { GalleryPage } from './pages/GalleryPage';
import { ShopPage } from './pages/ShopPage';
import { CommissionPage } from './pages/CommissionPage';
import { ArtworkDetailPage } from './pages/ArtworkDetailPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';

const WISHLIST_STORAGE_KEY = 'mahyar_art_wishlist_v1';

function readWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [locationUrl, setLocationUrl] = useState<string>(() => window.location.pathname + window.location.search);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [wishlistIds, setWishlistIds] = useState<string[]>(readWishlist);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [zoomArtwork, setZoomArtwork] = useState<Artwork | null>(null);
  const [orderArtwork, setOrderArtwork] = useState<Artwork | null>(null);

  const loadBootstrap = useCallback(async () => {
    try {
      const data = await api.getBootstrap();
      setSiteSettings(data.siteSettings);
      setCategories(data.categories);
      setArtworks(data.artworks);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'خطا در دریافت اطلاعات گالری');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
    // Record real site visit once per session
    if (!sessionStorage.getItem('mahyar_visited')) {
      sessionStorage.setItem('mahyar_visited', '1');
      api.trackVisit().catch(() => {});
    }
  }, [loadBootstrap]);

  useEffect(() => {
    const onPopState = () => {
      setLocationUrl(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextPath: string) => {
    if (nextPath !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', nextPath);
      setLocationUrl(nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    setWishlistIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const handleSelectArtwork = useCallback(
    (art: Artwork) => {
      navigate(`/artwork/${encodeURIComponent(art.id)}`);
    },
    [navigate],
  );

  // Parse pathname & query
  const [pathname, searchPart] = locationUrl.split('?');
  const searchParams = new URLSearchParams(searchPart || '');
  const initialCategory = searchParams.get('cat') || 'all';

  // Lightbox prev/next within current artworks
  const zoomIdx = zoomArtwork ? artworks.findIndex((a) => a.id === zoomArtwork.id) : -1;
  const handlePrevZoom =
    zoomIdx > 0 ? () => setZoomArtwork(artworks[zoomIdx - 1]) : undefined;
  const handleNextZoom =
    zoomIdx >= 0 && zoomIdx < artworks.length - 1 ? () => setZoomArtwork(artworks[zoomIdx + 1]) : undefined;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex flex-col items-center justify-center gap-4 p-6">
        <div className="font-latin text-2xl tracking-[0.25em] text-[#111111]">MAHYAR ART</div>
        <div className="text-xs text-[#78716C]">در حال آماده‌سازی گالری...</div>
      </div>
    );
  }

  if (loadError || !siteSettings) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-xl font-medium text-[#111111]">امکان دریافت اطلاعات گالری وجود ندارد</h1>
        <p className="text-sm text-[#57534E]">{loadError}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            loadBootstrap();
          }}
          className="gallery-btn px-5 py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm hover:bg-[#C5A46D] hover:text-[#111111] cursor-pointer"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  const renderPage = () => {
    if (pathname === '/' || pathname === '') {
      return (
        <HomePage
          settings={siteSettings}
          categories={categories}
          artworks={artworks}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onNavigate={navigate}
          onZoom={setZoomArtwork}
          onSelectArtwork={handleSelectArtwork}
        />
      );
    }

    if (pathname === '/gallery') {
      return (
        <GalleryPage
          categories={categories}
          artworks={artworks}
          initialCategory={initialCategory}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onZoom={setZoomArtwork}
          onSelectArtwork={handleSelectArtwork}
        />
      );
    }

    if (pathname === '/shop') {
      return (
        <ShopPage
          categories={categories}
          artworks={artworks}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onSelectArtwork={handleSelectArtwork}
          onOrderArtwork={setOrderArtwork}
          onNavigate={navigate}
        />
      );
    }

    if (pathname === '/commission') {
      return <CommissionPage categories={categories} settings={siteSettings} onNavigate={navigate} />;
    }

    if (pathname.startsWith('/artwork/')) {
      const artId = decodeURIComponent(pathname.slice('/artwork/'.length));
      const artwork = artworks.find((a) => a.id === artId);
      const related = artworks.filter(
        (a) => a.id !== artId && (artwork ? a.categoryId === artwork.categoryId : true),
      );
      return (
        <ArtworkDetailPage
          artwork={artwork}
          categories={categories}
          relatedArtworks={related}
          isWishlisted={artwork ? wishlistIds.includes(artwork.id) : false}
          onToggleWishlist={toggleWishlist}
          onZoom={setZoomArtwork}
          onOrderArtwork={setOrderArtwork}
          onNavigate={navigate}
          onSelectArtwork={handleSelectArtwork}
        />
      );
    }

    if (pathname === '/about') {
      return <AboutPage settings={siteSettings} onNavigate={navigate} />;
    }

    if (pathname === '/contact') {
      return <ContactPage settings={siteSettings} />;
    }

    if (pathname === '/admin') {
      return <AdminPage onDataChanged={loadBootstrap} onNavigate={navigate} />;
    }

    return <NotFoundPage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#191919]">
      <Navbar
        currentPath={pathname}
        wishlistCount={wishlistIds.length}
        onNavigate={navigate}
        onOpenWishlist={() => setWishlistOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer settings={siteSettings} onNavigate={navigate} />

      <LightboxModal
        artwork={zoomArtwork}
        categories={categories}
        onClose={() => setZoomArtwork(null)}
        onPrev={handlePrevZoom}
        onNext={handleNextZoom}
        onOpenDetail={handleSelectArtwork}
      />

      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        artworks={artworks}
        categories={categories}
        wishlistIds={wishlistIds}
        onRemove={toggleWishlist}
        onSelectArtwork={handleSelectArtwork}
        onOrderArtwork={setOrderArtwork}
      />

      <OrderModal artwork={orderArtwork} onClose={() => setOrderArtwork(null)} />
    </div>
  );
}
