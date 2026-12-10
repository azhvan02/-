import React from 'react';
import type { SiteSettings } from '../types';
import { ArtworkVisual } from '../components/ArtworkVisual';

interface AboutPageProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ settings, onNavigate }) => {
  return (
    <div className="bg-[#FAF8F3] py-12 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <div className="bg-white rounded-xl border border-[#C5A46D]/30 p-3 shadow-[0_20px_50px_-30px_rgba(17,17,17,0.18)]">
              <div className="aspect-[3/4] rounded-lg bg-[#F2EBDD] overflow-hidden">
                <ArtworkVisual src={settings.artistPortrait} alt={settings.aboutHeading} />
              </div>
              <div className="pt-3.5 px-1 text-xs text-[#6B665E] flex items-center justify-between">
                <span>آتلیه اختصاصی {settings.artistName}</span>
                <span className="font-latin tracking-[0.2em] text-[#C5A46D]">{settings.brandName}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3 border-b border-[#C5A46D]/30 pb-6">
              <div className="font-latin text-xs tracking-[0.24em] text-[#C5A46D] uppercase" dir="ltr">
                BIOGRAPHY · MAHYAR
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold text-[#191919]">{settings.aboutHeading}</h1>
              <p className="text-base text-[#57534E]">{settings.artistTitle}</p>
            </div>

            <div className="space-y-6 text-base text-[#191919]/85 leading-loose max-w-prose">
              <p>{settings.aboutBio}</p>
              <p>{settings.aboutJourney}</p>
            </div>

            <blockquote className="py-6 px-7 rounded-xl bg-[#F2EBDD]/60 border border-[#C5A46D]/30 text-xl font-normal text-[#191919] leading-relaxed">
              «{settings.aboutQuote}»
            </blockquote>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-y border-[#C5A46D]/30">
              <div>
                <div className="text-base font-semibold text-[#111111]">{settings.experienceYears}</div>
                <div className="text-xs text-[#6B665E] mt-1">سابقه فعالیت مستمر</div>
              </div>
              <div>
                <div className="text-base font-semibold text-[#111111]">{settings.exhibitionsCount}</div>
                <div className="text-xs text-[#6B665E] mt-1">نمایشگاه‌های برگزارشده</div>
              </div>
              <div>
                <div className="text-base font-semibold text-[#111111]">{settings.collectorsCount}</div>
                <div className="text-xs text-[#6B665E] mt-1">آثار در کلکسیون‌های خصوصی</div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h2 className="text-xl font-semibold text-[#191919]">{settings.artStyleTitle}</h2>
              <p className="text-base text-[#57534E] leading-loose max-w-prose">{settings.artStyleDescription}</p>
            </div>

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                type="button"
                onClick={() => onNavigate('/gallery')}
                className="gallery-btn px-6 py-2.5 rounded-lg bg-[#C5A46D] text-[#111111] text-sm font-medium hover:bg-[#111111] hover:text-[#FAF8F3] cursor-pointer"
              >
                مشاهده گالری
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="gallery-btn px-6 py-2.5 rounded-lg border border-[#C5A46D]/45 bg-white text-[#191919] text-sm font-medium hover:border-[#111111] cursor-pointer"
              >
                هماهنگی بازدید یا گفتگو
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
