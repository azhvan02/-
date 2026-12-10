import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Artwork } from '../types';
import { api } from '../lib/api';
import { formatPriceToman } from '../lib/format';
import { ArtworkVisual } from './ArtworkVisual';

interface OrderModalProps {
  artwork: Artwork | null;
  onClose: () => void;
}

export const OrderModal: React.FC<OrderModalProps> = ({ artwork, onClose }) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedOrderId, setSubmittedOrderId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artwork) return;
    setError('');
    if (!customerName.trim() || !phone.trim()) {
      setError('لطفاً نام و شماره تماس خود را وارد کنید.');
      return;
    }

    setSubmitting(true);
    try {
      const { order } = await api.submitOrder({
        type: 'purchase',
        artworkId: artwork.id,
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city: city.trim(),
        address: address.trim(),
        notes: notes.trim(),
      });
      setSubmittedOrderId(order.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت سفارش');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {artwork && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 bg-[#111111]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="bg-[#FAF8F3] rounded-xl border border-[#C5A46D]/35 w-full max-w-xl p-6 md:p-8 relative my-8 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن"
              className="gallery-btn absolute top-5 left-5 p-2 rounded-lg text-[#57534E] hover:bg-[#F2EBDD] hover:text-[#111111] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {submittedOrderId ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#14532D] mx-auto" strokeWidth={1.5} />
                <h3 className="text-xl font-semibold text-[#191919]">سفارش شما با موفقیت ثبت شد</h3>
                <p className="text-sm text-[#57534E] leading-relaxed max-w-md mx-auto">
                  درخواست خرید اثر <strong className="text-[#111111]">{artwork.title}</strong> ثبت گردید. همکاران آتلیه <span className="font-latin">MAHYAR ART</span> جهت هماهنگی ارسال بیمه‌شده و تحویل گواهی اصالت با شما تماس خواهند گرفت.
                </p>
                <div className="inline-block px-4 py-2 rounded-lg bg-[#F2EBDD] border border-[#C5A46D]/30 text-xs font-latin tracking-wider text-[#57534E]">
                  کد پیگیری: {submittedOrderId}
                </div>
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="gallery-btn px-6 py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm font-medium hover:bg-[#C5A46D] hover:text-[#111111] cursor-pointer"
                  >
                    بازگشت به گالری
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="border-b border-[#C5A46D]/25 pb-4">
                  <div className="text-xs text-[#C5A46D] font-medium">ثبت سفارش اثر اصیل</div>
                  <h3 className="text-xl font-semibold text-[#191919] mt-1">{artwork.title}</h3>
                </div>

                <div className="flex items-center gap-4 p-3 rounded-lg bg-white border border-[#C5A46D]/25">
                  <div className="w-16 h-20 rounded-md bg-[#F2EBDD] shrink-0 overflow-hidden">
                    <ArtworkVisual src={artwork.imageUrl} alt={artwork.title} />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-[#6B665E]">{artwork.dimensions} · {artwork.code}</div>
                    <div className="text-base font-semibold text-[#111111] tabular-nums">
                      {formatPriceToman(artwork.price)}
                    </div>
                  </div>
                </div>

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
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                      placeholder="مثلاً: کیانوش رادمهر"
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
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#C5A46D]/35 text-sm text-left focus:outline-none focus:border-[#111111] transition-colors"
                      placeholder="0912..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1.5">ایمیل (اختیاری)</label>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#C5A46D]/35 text-sm text-left focus:outline-none focus:border-[#111111] transition-colors"
                      placeholder="name@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1.5">شهر</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                      placeholder="تهران"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#191919] mb-1.5">نشانی ارسال اثر</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                    placeholder="آدرس دقیق جهت ارسال امن اثر"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#191919] mb-1.5">توضیحات تکمیلی</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#C5A46D]/35 text-sm focus:outline-none focus:border-[#111111] transition-colors"
                    placeholder="نیاز به قاب سفارشی، بسته‌بندی هدیه یا هماهنگی زمان تماس..."
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="gallery-btn px-5 py-2.5 rounded-lg border border-[#C5A46D]/35 text-sm text-[#57534E] hover:text-[#111111] cursor-pointer"
                  >
                    انصراف
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="gallery-btn px-6 py-2.5 rounded-lg bg-[#C5A46D] text-[#111111] text-sm font-medium hover:bg-[#111111] hover:text-[#FAF8F3] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'در حال ثبت...' : 'تأیید و ثبت سفارش'}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
