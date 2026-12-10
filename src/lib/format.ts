import type { OrderStatus } from '../types';

export function formatPriceToman(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'توافقی';
  return `${new Intl.NumberFormat('fa-IR').format(amount)} تومان`;
}

export function formatNumberFa(num: number): string {
  return new Intl.NumberFormat('fa-IR').format(num);
}

export function formatDateFa(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return isoString;
  }
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'در انتظار بررسی',
  confirmed: 'تأیید شده',
  completed: 'تحویل و تکمیل‌شده',
  cancelled: 'لغو شده',
};

export const ORDER_STATUS_CLASSES: Record<OrderStatus, string> = {
  pending: 'text-[#8E6F3A] bg-[#C5A46D]/15 border-[#C5A46D]/40',
  confirmed: 'text-[#1E3A8A] bg-[#1E3A8A]/10 border-[#1E3A8A]/25',
  completed: 'text-[#14532D] bg-[#14532D]/10 border-[#14532D]/25',
  cancelled: 'text-[#7F1D1D] bg-[#7F1D1D]/10 border-[#7F1D1D]/25',
};
