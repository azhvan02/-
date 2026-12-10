import React from 'react';
import { Instagram, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import type { SiteSettings } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigate }) => {
  return (
    <footer className="bg-[#111111] text-[#FAF8F3] border-t border-[#C5A46D]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-5">
            <BrandLogo variant="light" />
            <p className="text-sm text-[#F2EBDD]/75 max-w-md leading-relaxed">
              {settings.artistTitle} — گالری اختصاصی و آتلیه آثار اصیل نقاشی رنگ روغن، سیاه‌قلم، طراحی چهره و هنر مدرن با امضای {settings.artistName}.
            </p>
            <div className="flex items-center gap-5 pt-1">
              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs text-[#F2EBDD]/80 hover:text-[#C5A46D] transition-colors duration-300"
                >
                  <Instagram className="w-4 h-4" />
                  <span>اینستاگرام گالری</span>
                </a>
              )}
              {settings.whatsapp && (
                <a
                  href={settings.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs text-[#F2EBDD]/80 hover:text-[#C5A46D] transition-colors duration-300"
                >
                  <span>واتساپ آتلیه</span>
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-xs font-medium tracking-wide text-[#C5A46D]">مسیرهای گالری</h3>
            <ul className="space-y-2.5 text-sm text-[#F2EBDD]/80">
              <li>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/');
                  }}
                  className="hover:text-[#C5A46D] transition-colors"
                >
                  صفحه اصلی
                </a>
              </li>
              <li>
                <a
                  href="/gallery"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/gallery');
                  }}
                  className="hover:text-[#C5A46D] transition-colors"
                >
                  گالری نقاشی‌ها
                </a>
              </li>
              <li>
                <a
                  href="/shop"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/shop');
                  }}
                  className="hover:text-[#C5A46D] transition-colors"
                >
                  فروشگاه آثار هنری
                </a>
              </li>
              <li>
                <a
                  href="/commission"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/commission');
                  }}
                  className="hover:text-[#C5A46D] transition-colors"
                >
                  سفارش اثر اختصاصی
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/about');
                  }}
                  className="hover:text-[#C5A46D] transition-colors"
                >
                  درباره مهیار
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Summary */}
          <div className="space-y-4">
            <h3 className="text-xs font-medium tracking-wide text-[#C5A46D]">آتلیه و گالری</h3>
            <ul className="space-y-3 text-sm text-[#F2EBDD]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C5A46D] shrink-0 mt-1" />
                <span className="leading-relaxed">{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C5A46D] shrink-0" />
                <span dir="ltr" className="tabular-nums">
                  {settings.phone}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C5A46D] shrink-0" />
                <span dir="ltr">{settings.email}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Admin Link */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F2EBDD]/60">
          <p className="font-latin tracking-[0.18em] text-sm text-[#C5A46D]" dir="ltr">
            {settings.footerTagline || 'Created with Art by Mahyar'}
          </p>

          <div className="flex items-center gap-6">
            <span>© MAHYAR ART — تمامی حقوق آثار محفوظ است.</span>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/admin');
              }}
              className="inline-flex items-center gap-1.5 text-[#F2EBDD]/80 hover:text-[#C5A46D] transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>پنل مدیریت</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
