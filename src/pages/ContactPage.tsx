import React, { useState } from 'react';
import { CheckCircle2, Clock, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { SiteSettings } from '../types';
import { api } from '../lib/api';

interface ContactPageProps {
  settings: SiteSettings;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !contact.trim() || !message.trim()) {
      setError('لطفاً نام، اطلاعات تماس و متن پیام را وارد کنید.');
      return;
    }
    setSubmitting(true);
    try {
      await api.submitMessage({
        name: name.trim(),
        contact: contact.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSent(true);
      setName('');
      setContact('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ارسال پیام');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F3] py-12 lg:py-20 min-h-[78vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="space-y-3 max-w-2xl mb-12">
          <div className="font-latin text-xs tracking-[0.24em] text-[#C5A46D] uppercase" dir="ltr">
            ATELIER CONTACT · MAHYAR ART
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#191919]">ارتباط با مهیار</h1>
          <p className="text-base text-[#57534E] leading-relaxed">
            برای هماهنگی بازدید حضوری از گالری، مشاوره خرید تابلو متناسب با دکوراسیون فضا یا سفارش آثار اختصاصی با ما در ارتباط باشید.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Info Panel */}
          <div className="lg:col-span-5 rounded-xl bg-[#111111] text-[#FAF8F3] p-7 sm:p-9 space-y-8 border border-[#C5A46D]/25 shadow-[0_20px_50px_-30px_rgba(17,17,17,0.4)]">
            <div>
              <div className="text-xs text-[#C5A46D] font-latin tracking-[0.22em]" dir="ltr">
                {settings.brandName}
              </div>
              <h2 className="text-xl font-medium mt-2">اطلاعات تماس و آدرس گالری</h2>
            </div>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-3.5">
                <Phone className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-[#F2EBDD]/60">تلفن گالری و همراه</div>
                  <div dir="ltr" className="text-right tabular-nums mt-1 text-[#FAF8F3]">
                    {settings.phone} · {settings.mobile}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-[#F2EBDD]/60">پست الکترونیک</div>
                  <div dir="ltr" className="text-right mt-1 text-[#FAF8F3]">
                    {settings.email}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-[#F2EBDD]/60">نشانی گالری</div>
                  <div className="mt-1 text-[#F2EBDD]/85 leading-relaxed">{settings.address}</div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Clock className="w-5 h-5 text-[#C5A46D] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-[#F2EBDD]/60">ساعات بازدید</div>
                  <div className="mt-1 text-[#F2EBDD]/85">{settings.visitingHours}</div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-wrap gap-3">
              {settings.whatsapp && (
                <a
                  href={settings.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gallery-btn inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C5A46D] text-[#111111] text-xs font-medium hover:bg-[#FAF8F3]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>واتساپ</span>
                </a>
              )}
              {settings.instagram && (
                <a
                  href={settings.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gallery-btn inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/20 text-[#FAF8F3] text-xs font-medium hover:border-[#C5A46D] hover:text-[#C5A46D]"
                >
                  <Instagram className="w-4 h-4" />
                  <span>اینستاگرام</span>
                </a>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-[#C5A46D]/25 p-7 sm:p-9 shadow-[0_18px_40px_-28px_rgba(17,17,17,0.14)]">
            {sent ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#14532D] mx-auto" strokeWidth={1.5} />
                <h2 className="text-xl font-semibold text-[#191919]">پیام شما با موفقیت ارسال شد</h2>
                <p className="text-sm text-[#57534E] leading-relaxed max-w-md mx-auto">
                  سپاس از پیام شما. در اسرع وقت پاسخگوی شما خواهیم بود.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="gallery-btn px-6 py-2.5 rounded-lg border border-[#C5A46D]/45 text-sm text-[#191919] hover:border-[#111111] cursor-pointer"
                >
                  ارسال پیام جدید
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="text-xl font-semibold text-[#191919] border-b border-[#C5A46D]/25 pb-4">
                  ارسال پیام به مهیار
                </h2>

                {error && (
                  <div className="p-3 rounded-lg bg-[#7F1D1D]/10 border border-[#7F1D1D]/30 text-[#7F1D1D] text-xs">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1.5">نام و نام خانوادگی *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                      placeholder="نام شما"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1.5">شماره تماس یا ایمیل *</label>
                    <input
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                      placeholder="0912... یا email@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#191919] mb-1.5">موضوع پیام</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                    placeholder="بازدید گالری، مشاوره خرید اثر یا همکاری..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#191919] mb-1.5">متن پیام *</label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                    placeholder="پیام خود را بنویسید..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="gallery-btn px-6 py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm font-medium hover:bg-[#C5A46D] hover:text-[#111111] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'در حال ارسال...' : 'ارسال پیام'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
