import React, { useState } from 'react';
import { Palette } from 'lucide-react';

interface ArtworkVisualProps {
  src: string;
  alt: string;
  className?: string;
  objectFit?: 'cover' | 'contain';
}

export const ArtworkVisual: React.FC<ArtworkVisualProps> = ({
  src,
  alt,
  className = '',
  objectFit = 'cover',
}) => {
  const [hasError, setHasError] = useState(false);

  // Bespoke curated SVG fine-art plates for digital editions
  if (src === 'svg://golden-monolith') {
    return (
      <div className={`relative w-full h-full bg-[#EFE9DC] flex items-center justify-center overflow-hidden ${className}`}>
        <svg viewBox="0 0 600 800" className="w-full h-full object-cover" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="gm-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5F0E6" />
              <stop offset="100%" stopColor="#E3D9C6" />
            </linearGradient>
            <linearGradient id="gm-gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D6B166" />
              <stop offset="50%" stopColor="#B68D40" />
              <stop offset="100%" stopColor="#8C6825" />
            </linearGradient>
          </defs>
          <rect width="600" height="800" fill="url(#gm-bg)" />
          <rect x="48" y="48" width="504" height="704" fill="none" stroke="#1C1917" strokeWidth="1.5" strokeOpacity="0.18" />
          <path d="M130 620 L130 220 C130 140 240 120 310 180 L310 620 Z" fill="#171614" />
          <path d="M270 620 L270 260 C270 200 410 190 470 280 L470 620 Z" fill="#C9A86A" fillOpacity="0.32" />
          <rect x="295" y="130" width="22" height="510" fill="url(#gm-gold)" />
          <circle cx="385" cy="340" r="88" fill="none" stroke="#171614" strokeWidth="1.5" />
          <line x1="90" y1="450" x2="510" y2="450" stroke="url(#gm-gold)" strokeWidth="3" />
          <path d="M150 560 Q 300 480 450 570" fill="none" stroke="#FAF8F4" strokeWidth="2.5" strokeOpacity="0.7" />
        </svg>
      </div>
    );
  }

  if (src === 'svg://celestial-balance') {
    return (
      <div className={`relative w-full h-full bg-[#161513] flex items-center justify-center overflow-hidden ${className}`}>
        <svg viewBox="0 0 600 800" className="w-full h-full object-cover" role="img" aria-label={alt}>
          <defs>
            <linearGradient id="cb-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E4C684" />
              <stop offset="100%" stopColor="#9A742E" />
            </linearGradient>
          </defs>
          <rect width="600" height="800" fill="#161513" />
          <rect x="44" y="44" width="512" height="712" fill="none" stroke="#D4AF6A" strokeWidth="1" strokeOpacity="0.35" />
          <circle cx="300" cy="350" r="175" fill="#F2EDE4" />
          <circle cx="300" cy="350" r="130" fill="none" stroke="#161513" strokeWidth="1.2" />
          <path d="M125 460 A 180 180 0 0 0 475 460" fill="none" stroke="url(#cb-gold)" strokeWidth="4" />
          <circle cx="355" cy="295" r="56" fill="#161513" />
          <circle cx="355" cy="295" r="22" fill="url(#cb-gold)" />
          <line x1="300" y1="90" x2="300" y2="710" stroke="#B68D40" strokeWidth="1.2" strokeOpacity="0.65" />
          <rect x="170" y="565" width="260" height="2" fill="url(#cb-gold)" />
        </svg>
      </div>
    );
  }

  if (!src || hasError) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#F2EDE4] via-[#FAF8F4] to-[#E6DEC9] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <Palette className="w-8 h-8 text-[#9A742E] mb-3" strokeWidth={1.25} />
        <span className="text-xs text-[#57534E] font-medium line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={`w-full h-full ${objectFit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`}
    />
  );
};
