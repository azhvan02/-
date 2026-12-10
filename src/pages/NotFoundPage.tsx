import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (path: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-[#FAF8F3] min-h-[75vh] flex items-center justify-center px-4 py-20">
      <div className="max-w-lg w-full bg-white rounded-xl border border-[#C5A46D]/35 p-10 sm:p-14 text-center space-y-6 shadow-[0_18px_40px_-28px_rgba(17,17,17,0.16)]">
        <div className="font-latin text-6xl sm:text-7xl font-normal tracking-[0.22em] text-[#C5A46D]">
          404
        </div>
        <div className="h-[1px] w-16 bg-[#C5A46D]/45 mx-auto" />
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#191919]">
          این تالار یا صفحه یافت نشد
        </h1>
        <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
          نشانی که جستجو کرده‌اید در گالری <span className="font-latin">MAHYAR ART</span> وجود ندارد یا جابه‌جا شده است.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="gallery-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C5A46D] text-[#111111] text-sm font-medium hover:bg-[#111111] hover:text-[#FAF8F3] cursor-pointer"
          >
            <span>بازگشت به صفحه اصلی</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/gallery')}
            className="gallery-btn px-5 py-2.5 rounded-lg border border-[#C5A46D]/45 text-[#191919] text-sm font-medium hover:border-[#111111] cursor-pointer"
          >
            مشاهده گالری
          </button>
        </div>
      </div>
    </div>
  );
};
