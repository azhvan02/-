import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { Category, SiteSettings } from '../types';
import { api } from '../lib/api';

interface CommissionPageProps {
  categories: Category[];
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

export const CommissionPage: React.FC<CommissionPageProps> = ({ categories, settings, onNavigate }) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [commissionStyle, setCommissionStyle] = useState(categories[0]?.name || 'نقاشی رنگ روغن');
  const [commissionSize, setCommissionSize] = useState('۱۰۰ × ۷۰ سانتی‌متر');
  const [budgetRange, setBudgetRange] = useState('۲۵ تا ۴۵ میلیون تومان');
  const [commissionSubject, setCommissionSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !phone.trim() || !commissionSubject.trim()) {
      setError('لطفاً نام، شماره تماس و شرح موضوع تابلو را تکمیل کنید.');
      return;
    }

    setSubmitting(true);
    try {
      const { order } = await api.submitOrder({
        type: 'commission',
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city: city.trim(),
        commissionStyle,
        commissionSize,
        budgetRange,
        commissionSubject: commissionSubject.trim(),
        notes: notes.trim(),
      });
      setSubmittedId(order.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت درخواست اختصاصی');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FAF8F3] min-h-[78vh] py-12 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Editorial Process Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="font-latin text-xs tracking-[0.24em] text-[#C5A46D] uppercase" dir="ltr">
              PRIVATE COMMISSION
            </div>
            <h1 className="text-3xl font-semibold text-[#191919] leading-snug">
              درخواست خلق اثر اختصاصی توسط {settings.artistName}
            </h1>
            <p className="text-sm sm:text-base text-[#57534E] leading-loose">
              اگر به دنبال یک اثر منحصر‌به‌فرد هماهنگ با ابعاد، پالت رنگی معماری فضا یا پرتره‌ای ماندگار از عزیزان خود هستید، می‌توانید سفارش اختصاصی خود را مستقیماً برای آتلیه ثبت کنید.
            </p>

            <div className="space-y-4 pt-4 border-t border-[#C5A46D]/30">
              <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-4 space-y-1">
                <div className="text-sm font-semibold text-[#191919]">۰۱. مشاوره و انتخاب ابعاد</div>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  بررسی عکس فضای شما یا سوژه پرتره و تعیین تکنیک (رنگ روغن، سیاه‌قلم، مدرن و ورق طلا).
                </p>
              </div>
              <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-4 space-y-1">
                <div className="text-sm font-semibold text-[#191919]">۰۲. طراحی اتود اولیه و اجرا</div>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  تأیید ترکیب‌بندی نهایی پیش از اجرا و ارسال گزارش تصویری از روند خلق اثر روی بوم.
                </p>
              </div>
              <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-4 space-y-1">
                <div className="text-sm font-semibold text-[#191919]">۰۳. امضا، گواهی اصالت و تحویل</div>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  بسته‌بندی موزه و ارسال ایمن همراه با شناسنامه اثر امضاشده توسط مهیار.
                </p>
              </div>
            </div>
          </div>

          {/* Commission Form Card */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-[#C5A46D]/30 p-6 sm:p-9 shadow-[0_18px_40px_-28px_rgba(17,17,17,0.14)]">
            {submittedId ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#14532D] mx-auto" strokeWidth={1.5} />
                <h2 className="text-xl font-semibold text-[#191919]">درخواست نقاشی اختصاصی ثبت شد</h2>
                <p className="text-sm text-[#57534E] leading-relaxed max-w-md mx-auto">
                  سپاسگزاریم. درخواست شما در آتلیه <span className="font-latin">MAHYAR ART</span> ثبت شد و مهیار یا مشاور گالری ظرف ۲۴ ساعت برای هماهنگی جزئیات با شما تماس خواهد گرفت.
                </p>
                <div className="inline-block px-4 py-2 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-xs font-latin tracking-wider text-[#57534E]">
                  کد پیگیری: {submittedId}
                </div>
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('/gallery')}
                    className="gallery-btn px-6 py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm font-medium hover:bg-[#C5A46D] hover:text-[#111111] cursor-pointer"
                  >
                    بازگشت به گالری آثار
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="text-xl font-semibold text-[#191919] border-b border-[#C5A46D]/25 pb-4">
                  فرم درخواست نقاشی اختصاصی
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
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                      placeholder="نام کامل شما"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1.5">شماره تماس *</label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm text-left focus:outline-none focus:border-[#111111] transition-colors"
                      placeholder="0912..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1.5">ایمیل</label>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm text-left focus:outline-none focus:border-[#111111] transition-colors"
                      placeholder="name@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1.5">شهر</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                      placeholder="تهران، شیراز، اصفهان..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1.5">سبک و تکنیک</label>
                    <select
                      value={commissionStyle}
                      onChange={(e) => setCommissionStyle(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111]"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1.5">ابعاد پیشنهادی</label>
                    <select
                      value={commissionSize}
                      onChange={(e) => setCommissionSize(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111]"
                    >
                      <option value="۷۰ × ۵۰ سانتی‌متر">۷۰ × ۵۰ سانتی‌متر</option>
                      <option value="۱۰۰ × ۷۰ سانتی‌متر">۱۰۰ × ۷۰ سانتی‌متر</option>
                      <option value="۱۲۰ × ۹۰ سانتی‌متر">۱۲۰ × ۹۰ سانتی‌متر</option>
                      <option value="۱۵۰ × ۱۰۰ سانتی‌متر">۱۵۰ × ۱۰۰ سانتی‌متر</option>
                      <option value="ابعاد سفارشی">ابعاد سفارشی و بزرگ‌تر</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1.5">بازه بودجه</label>
                    <select
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111]"
                    >
                      <option value="۱۵ تا ۲۵ میلیون تومان">۱۵ تا ۲۵ میلیون تومان</option>
                      <option value="۲۵ تا ۴۵ میلیون تومان">۲۵ تا ۴۵ میلیون تومان</option>
                      <option value="۴۵ تا ۸۰ میلیون تومان">۴۵ تا ۸۰ میلیون تومان</option>
                      <option value="بالای ۸۰ میلیون تومان">بالای ۸۰ میلیون تومان</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#191919] mb-1.5">موضوع، فضای نصب یا ایده اثر *</label>
                  <textarea
                    rows={4}
                    required
                    value={commissionSubject}
                    onChange={(e) => setCommissionSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                    placeholder="توضیح دهید چه فضایی، چه رنگ‌بندی یا چه سوژه‌ای مد نظر شماست..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#191919] mb-1.5">توضیحات تکمیلی</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                    placeholder="زمان تقریبی مورد انتظار یا نوع قاب پیشنهادی"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="gallery-btn w-full py-3 rounded-lg bg-[#C5A46D] text-[#111111] text-sm font-medium hover:bg-[#111111] hover:text-[#FAF8F3] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'در حال ارسال درخواست...' : 'ثبت درخواست نقاشی اختصاصی'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
