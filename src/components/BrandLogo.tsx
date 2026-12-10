import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'dark', className = '' }) => {
  const strokeMain = variant === 'dark' ? '#111111' : '#FAF8F3';
  const accentGold = '#C5A46D';
  const textColor = variant === 'dark' ? 'text-[#111111]' : 'text-[#FAF8F3]';

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`} dir="ltr">
      <svg
        width="28"
        height="28"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="32" height="32" rx="3" stroke={accentGold} strokeWidth="1" />
        <path
          d="M10 25V12L18 20.5L26 12V25"
          stroke={strokeMain}
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="9" y1="27.5" x2="27" y2="27.5" stroke={accentGold} strokeWidth="0.9" />
      </svg>
      <span className={`font-latin text-lg md:text-xl font-medium tracking-[0.22em] ${textColor}`}>
        MAHYAR ART
      </span>
    </span>
  );
};
