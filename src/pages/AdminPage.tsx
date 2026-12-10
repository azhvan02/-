import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Edit3,
  FolderKanban,
  ImagePlus,
  Lock,
  LogOut,
  Mail,
  Palette,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AdminDashboardData,
  Artwork,
  AuthStatus,
  Category,
  OrderStatus,
  SiteSettings,
} from '../types';
import { api, getAdminToken, setAdminToken } from '../lib/api';
import {
  formatDateFa,
  formatNumberFa,
  formatPriceToman,
  ORDER_STATUS_CLASSES,
  ORDER_STATUS_LABELS,
} from '../lib/format';
import { ArtworkVisual } from '../components/ArtworkVisual';

interface AdminPageProps {
  onDataChanged: () => Promise<void>;
  onNavigate: (path: string) => void;
}

type AdminTab = 'analytics' | 'artworks' | 'orders' | 'messages' | 'categories' | 'settings';

const EMPTY_ARTWORK_FORM = {
  code: '',
  title: '',
  categoryId: 'oil',
  price: 25000000,
  dimensions: '۱۰۰ × ۷۰ سانتی‌متر',
  medium: 'رنگ روغن روی بوم کتان',
  year: '۱۴۰۴',
  description: '',
  story: '',
  imageUrl: '/src/assets/images/art_oil_nocturne_1796946153679.jpg',
  isFeatured: false,
  isNew: true,
  available: true,
};

export const AdminPage: React.FC<AdminPageProps> = ({ onDataChanged, onNavigate }) => {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Artwork editor state
  const [editingArtworkId, setEditingArtworkId] = useState<string | null>(null);
  const [showArtworkForm, setShowArtworkForm] = useState(false);
  const [artworkForm, setArtworkForm] = useState(EMPTY_ARTWORK_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category editor state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [editingCategoryDesc, setEditingCategoryDesc] = useState('');

  // Site settings form state
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  const fetchDashboard = useCallback(async () => {
    setLoadingDashboard(true);
    try {
      const data = await api.getDashboard();
      setDashboard(data);
      setSettingsForm(data.siteSettings);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در دریافت اطلاعات پنل');
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  const checkAuth = useCallback(async () => {
    setLoadingAuth(true);
    try {
      const status = await api.getAuthStatus();
      setAuthStatus(status);
      if (status.authenticated && getAdminToken()) {
        await fetchDashboard();
      }
    } catch {
      setAuthStatus({ configured: true, mode: 'env', authenticated: false });
    } finally {
      setLoadingAuth(false);
    }
  }, [fetchDashboard]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.trim().length < 8) {
      setAuthError('رمز عبور باید حداقل ۸ کاراکتر باشد.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('تکرار رمز عبور مطابقت ندارد.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await api.setupAdminPassword(passwordInput.trim());
      setAdminToken(res.token);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAuthStatus({ configured: true, mode: 'claimed', authenticated: true });
      await fetchDashboard();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'خطا در تنظیم رمز عبور');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passwordInput.trim()) {
      setAuthError('لطفاً رمز عبور مدیر را وارد کنید.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await api.loginAdmin(passwordInput.trim());
      setAdminToken(res.token);
      setPasswordInput('');
      setAuthStatus({
        configured: true,
        mode: res.mode === 'env' ? 'env' : 'claimed',
        authenticated: true,
      });
      await fetchDashboard();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'ورود ناموفق بود');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logoutAdmin();
    } catch {
      // Ignore network errors on logout
    }
    setAdminToken(null);
    setDashboard(null);
    setAuthStatus((prev) => (prev ? { ...prev, authenticated: false } : null));
  };

  const readFileAndUpload = async (file: File): Promise<string> => {
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('حجم فایل تصویر نباید بیشتر از ۵ مگابایت باشد.');
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('خطا در خواندن فایل تصویر'));
      reader.readAsDataURL(file);
    });
    const { url } = await api.uploadImage(dataUrl);
    return url;
  };

  const handleArtworkImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await readFileAndUpload(file);
      setArtworkForm((prev) => ({ ...prev, imageUrl: url }));
      showToast('success', 'تصویر اثر با موفقیت آپلود شد.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در آپلود تصویر');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSettingsImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'heroImage' | 'artistPortrait',
  ) => {
    const file = e.target.files?.[0];
    if (!file || !settingsForm) return;
    setUploadingImage(true);
    try {
      const url = await readFileAndUpload(file);
      setSettingsForm({ ...settingsForm, [field]: url });
      showToast('success', 'تصویر آپلود شد. برای اعمال نهایی روی دکمه «ذخیره تغییرات» کلیک کنید.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در آپلود تصویر');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const openNewArtwork = () => {
    setEditingArtworkId(null);
    setArtworkForm({
      ...EMPTY_ARTWORK_FORM,
      categoryId: dashboard?.categories[0]?.id || 'oil',
    });
    setShowArtworkForm(true);
  };

  const openEditArtwork = (art: Artwork) => {
    setEditingArtworkId(art.id);
    setArtworkForm({
      code: art.code,
      title: art.title,
      categoryId: art.categoryId,
      price: art.price,
      dimensions: art.dimensions,
      medium: art.medium,
      year: art.year,
      description: art.description,
      story: art.story,
      imageUrl: art.imageUrl,
      isFeatured: art.isFeatured,
      isNew: art.isNew,
      available: art.available,
    });
    setShowArtworkForm(true);
  };

  const handleSaveArtwork = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingArtworkId) {
        await api.updateArtwork(editingArtworkId, artworkForm);
        showToast('success', 'اطلاعات اثر با موفقیت به‌روزرسانی شد.');
      } else {
        await api.createArtwork(artworkForm);
        showToast('success', 'اثر جدید به گالری اضافه شد.');
      }
      setShowArtworkForm(false);
      await fetchDashboard();
      await onDataChanged();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در ذخیره اثر');
    }
  };

  const handleDeleteArtwork = async (art: Artwork) => {
    try {
      await api.deleteArtwork(art.id);
      showToast('success', `اثر «${art.title}» حذف شد.`);
      await fetchDashboard();
      await onDataChanged();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در حذف اثر');
    }
  };

  const handleToggleArtworkAvailability = async (art: Artwork) => {
    try {
      await api.updateArtwork(art.id, { available: !art.available });
      await fetchDashboard();
      await onDataChanged();
      showToast('success', 'وضعیت موجودی اثر تغییر یافت.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در تغییر وضعیت');
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await api.updateOrderStatus(orderId, status);
      await fetchDashboard();
      await onDataChanged();
      showToast('success', 'وضعیت سفارش به‌روزرسانی شد.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در تغییر وضعیت سفارش');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      await api.deleteOrder(orderId);
      await fetchDashboard();
      showToast('success', 'سفارش حذف شد.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در حذف سفارش');
    }
  };

  const handleToggleMessageRead = async (id: string, read: boolean) => {
    try {
      await api.updateMessageRead(id, read);
      await fetchDashboard();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در تغییر وضعیت پیام');
    }
  };

  const handleDeleteMessage = async (id: string) => {
    try {
      await api.deleteMessage(id);
      await fetchDashboard();
      showToast('success', 'پیام حذف شد.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در حذف پیام');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await api.createCategory({ name: newCategoryName.trim(), description: newCategoryDesc.trim() });
      setNewCategoryName('');
      setNewCategoryDesc('');
      await fetchDashboard();
      await onDataChanged();
      showToast('success', 'دسته‌بندی جدید ایجاد شد.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در ایجاد دسته‌بندی');
    }
  };

  const handleSaveCategory = async (cat: Category) => {
    try {
      await api.updateCategory(cat.id, {
        name: editingCategoryName.trim(),
        description: editingCategoryDesc.trim(),
      });
      setEditingCategoryId(null);
      await fetchDashboard();
      await onDataChanged();
      showToast('success', 'دسته‌بندی ویرایش شد.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در ویرایش دسته‌بندی');
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    try {
      await api.deleteCategory(catId);
      await fetchDashboard();
      await onDataChanged();
      showToast('success', 'دسته‌بندی حذف شد.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در حذف دسته‌بندی');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    setSavingSettings(true);
    try {
      await api.updateSettings(settingsForm);
      await fetchDashboard();
      await onDataChanged();
      showToast('success', 'تنظیمات و محتوای سایت با موفقیت ذخیره شد.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در ذخیره تنظیمات');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      showToast('success', 'رمز عبور مدیر با موفقیت تغییر یافت.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'خطا در تغییر رمز عبور');
    }
  };

  if (loadingAuth) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FAF8F3]">
        <div className="text-sm text-[#57534E]">در حال بررسی وضعیت امنیتی پنل...</div>
      </div>
    );
  }

  // Unauthenticated views: First-run claim OR standard login
  if (!authStatus?.authenticated || !getAdminToken()) {
    const isUnclaimed = authStatus?.mode === 'unclaimed';

    return (
      <div className="bg-[#FAF8F3] min-h-[76vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#C5A46D]/30 p-8 space-y-6 shadow-[0_24px_55px_-30px_rgba(17,17,17,0.18)]">
          <div className="text-center space-y-2 border-b border-[#C5A46D]/25 pb-6">
            <div className="w-12 h-12 rounded-xl bg-[#111111] text-[#C5A46D] flex items-center justify-center mx-auto mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <div className="font-latin text-lg tracking-[0.22em] text-[#C5A46D]">MAHYAR ART</div>
            <h1 className="text-2xl font-light text-[#111111]">
              {isUnclaimed ? 'راه‌اندازی رمز عبور مدیر' : 'ورود به پنل مدیریت گالری'}
            </h1>
            <p className="text-xs text-[#57534E] leading-relaxed">
              {isUnclaimed
                ? 'برای نخستین ورود، یک رمز عبور امن (حداقل ۸ کاراکتر) جهت محافظت از پنل مدیریت آتلیه مهیار تعیین کنید.'
                : 'لطفاً رمز عبور اختصاصی مدیریت گالری را وارد نمایید.'}
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-[#7F1D1D]/10 border border-[#7F1D1D]/30 text-[#7F1D1D] text-xs">
              {authError}
            </div>
          )}

          {isUnclaimed ? (
            <form onSubmit={handleFirstRunSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#191919] mb-1.5">رمز عبور جدید (حداقل ۸ کاراکتر)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  dir="ltr"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#191919] mb-1.5">تکرار رمز عبور</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  dir="ltr"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D] transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="gallery-btn w-full py-3 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm font-medium hover:bg-[#C5A46D] hover:text-[#111111] disabled:opacity-60 cursor-pointer"
              >
                {authSubmitting ? 'در حال ثبت رمز...' : 'تأیید و ورود به پنل مدیریت'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#191919] mb-1.5">رمز عبور مدیر</label>
                <input
                  type="password"
                  required
                  dir="ltr"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D] transition-colors"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="gallery-btn w-full py-3 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm font-medium hover:bg-[#C5A46D] hover:text-[#111111] disabled:opacity-60 cursor-pointer"
              >
                {authSubmitting ? 'در حال احراز هویت...' : 'ورود امن به پنل'}
              </button>
            </form>
          )}

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-xs text-[#78716C] hover:text-[#111111] cursor-pointer"
            >
              بازگشت به وب‌سایت گالری
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'analytics', label: 'آمار و گزارش‌ها', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'artworks', label: 'مدیریت آثار و قیمت‌ها', icon: <Palette className="w-4 h-4" />, badge: dashboard?.artworks.length },
    { id: 'orders', label: 'سفارش‌ها', icon: <ShoppingBag className="w-4 h-4" />, badge: dashboard?.analytics.pendingOrders },
    { id: 'messages', label: 'پیام‌های کاربران', icon: <Mail className="w-4 h-4" />, badge: dashboard?.analytics.unreadMessages },
    { id: 'categories', label: 'دسته‌بندی‌ها', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'settings', label: 'محتوا و اطلاعات هنرمند', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-[#FAF8F3] min-h-[82vh] py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-8">
        {/* Top Admin Header */}
        <div className="rounded-2xl bg-[#111111] text-[#FAF8F3] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#C5A46D]/25 shadow-[0_20px_50px_-28px_rgba(17,17,17,0.4)]">
          <div>
            <div className="text-xs text-[#C5A46D] font-latin tracking-[0.22em]">MAHYAR ART STUDIO</div>
            <h1 className="text-xl sm:text-2xl font-light mt-1">پنل مدیریت گالری و فروشگاه مهیار</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="gallery-btn px-4 py-2 rounded-lg border border-white/20 text-xs text-[#FAF8F3] hover:border-[#C5A46D] cursor-pointer"
            >
              مشاهده سایت
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="gallery-btn inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C5A46D] text-[#111111] text-xs font-medium hover:bg-[#FAF8F3] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>خروج امن</span>
            </button>
          </div>
        </div>

        {/* Toast feedback */}
        {toast && (
          <div
            className={`p-3.5 rounded-xl border text-sm ${
              toast.type === 'success'
                ? 'bg-[#14532D]/10 border-[#14532D]/30 text-[#14532D]'
                : 'bg-[#7F1D1D]/10 border-[#7F1D1D]/30 text-[#7F1D1D]'
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#C5A46D]/25 pb-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`gallery-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium border whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#111111] text-[#FAF8F3] border-[#111111]'
                  : 'bg-white text-[#57534E] border-[#C5A46D]/25 hover:border-[#C5A46D] hover:text-[#111111]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && tab.badge > 0 && (
                <span className="text-[11px] opacity-80 tabular-nums">({formatNumberFa(tab.badge)})</span>
              )}
            </button>
          ))}
        </div>

        {loadingDashboard || !dashboard ? (
          <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-12 text-center text-sm text-[#57534E]">
            در حال بارگذاری اطلاعات پنل مدیریت...
          </div>
        ) : (
          <>
            {/* 1. ANALYTICS TAB */}
            {activeTab === 'analytics' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-6">
                    <div className="text-xs text-[#78716C]">کل بازدیدهای وب‌سایت</div>
                    <div className="text-3xl font-semibold text-[#111111] mt-2 tabular-nums">
                      {formatNumberFa(dashboard.analytics.totalVisits)}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-6">
                    <div className="text-xs text-[#78716C]">بازدید صفحات آثار</div>
                    <div className="text-3xl font-semibold text-[#111111] mt-2 tabular-nums">
                      {formatNumberFa(dashboard.analytics.totalArtworkViews)}
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-6">
                    <div className="text-xs text-[#78716C]">سفارش‌های ثبت‌شده</div>
                    <div className="text-3xl font-semibold text-[#C5A46D] mt-2 tabular-nums">
                      {formatNumberFa(dashboard.analytics.totalOrders)}
                    </div>
                    <div className="text-xs text-[#57534E] mt-1 tabular-nums">
                      {formatNumberFa(dashboard.analytics.pendingOrders)} سفارش در انتظار بررسی
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-6">
                    <div className="text-xs text-[#78716C]">موجودی آثار در گالری</div>
                    <div className="text-3xl font-semibold text-[#111111] mt-2 tabular-nums">
                      {formatNumberFa(dashboard.analytics.availableArtworks)} از {formatNumberFa(dashboard.analytics.totalArtworks)}
                    </div>
                  </div>
                </div>

                {/* Top Viewed Artworks Table */}
                <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-6 space-y-4">
                  <h2 className="text-lg font-medium text-[#111111]">پربازدیدترین آثار گالری</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right">
                      <thead>
                        <tr className="border-b border-[#C5A46D]/25 text-xs text-[#78716C]">
                          <th className="py-3 font-medium">اثر</th>
                          <th className="py-3 font-medium">دسته‌بندی</th>
                          <th className="py-3 font-medium">قیمت</th>
                          <th className="py-3 font-medium">تعداد بازدید</th>
                          <th className="py-3 font-medium">وضعیت</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#C5A46D]/20">
                        {dashboard.analytics.topArtworks.map((art) => (
                          <tr key={art.id}>
                            <td className="py-3 font-medium text-[#111111]">{art.title}</td>
                            <td className="py-3 text-[#57534E]">
                              {dashboard.categories.find((c) => c.id === art.categoryId)?.name}
                            </td>
                            <td className="py-3 tabular-nums">{formatPriceToman(art.price)}</td>
                            <td className="py-3 tabular-nums font-semibold text-[#C5A46D]">
                              {formatNumberFa(art.views)}
                            </td>
                            <td className="py-3 text-xs">
                              {art.available ? 'موجود' : 'واگذار شده'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ARTWORKS & PRICING TAB */}
            {activeTab === 'artworks' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h2 className="text-xl font-medium text-[#111111]">فهرست و مدیریت آثار نقاشی</h2>
                  <button
                    type="button"
                    onClick={openNewArtwork}
                    className="gallery-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm font-medium hover:bg-[#C5A46D] hover:text-[#111111] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>افزودن نقاشی جدید</span>
                  </button>
                </div>

                {showArtworkForm && (
                  <form onSubmit={handleSaveArtwork} className="bg-white rounded-2xl border border-[#C5A46D] p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-[#C5A46D]/25 pb-4">
                      <h3 className="text-lg font-medium text-[#111111]">
                        {editingArtworkId ? 'ویرایش اطلاعات اثر' : 'ثبت اثر نقاشی جدید'}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowArtworkForm(false)}
                        className="text-xs text-[#78716C] hover:text-[#111111] cursor-pointer"
                      >
                        بستن فرم
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {/* Image Upload & Preview */}
                      <div className="space-y-3">
                        <div className="aspect-[3/4] rounded-xl bg-[#F2EBDD] border border-[#C5A46D]/25 overflow-hidden">
                          <ArtworkVisual src={artworkForm.imageUrl} alt={artworkForm.title || 'پیش‌نمایش'} />
                        </div>
                        <label className="gallery-btn flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-xs font-medium text-[#191919] hover:border-[#C5A46D] cursor-pointer">
                          <Upload className="w-4 h-4" />
                          <span>{uploadingImage ? 'در حال آپلود...' : 'آپلود تصویر جدید (PNG/JPG)'}</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleArtworkImageUpload}
                            className="hidden"
                          />
                        </label>
                        <div>
                          <label className="block text-[11px] text-[#78716C] mb-1">یا آدرس تصویر</label>
                          <input
                            type="text"
                            dir="ltr"
                            value={artworkForm.imageUrl}
                            onChange={(e) => setArtworkForm({ ...artworkForm, imageUrl: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-xs text-left focus:outline-none focus:border-[#C5A46D]"
                          />
                        </div>
                      </div>

                      {/* Metadata Fields */}
                      <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-[#191919] mb-1">نام اثر *</label>
                          <input
                            type="text"
                            required
                            value={artworkForm.title}
                            onChange={(e) => setArtworkForm({ ...artworkForm, title: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#191919] mb-1">دسته‌بندی *</label>
                          <select
                            value={artworkForm.categoryId}
                            onChange={(e) => setArtworkForm({ ...artworkForm, categoryId: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                          >
                            {dashboard.categories.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#191919] mb-1">قیمت (تومان) *</label>
                          <input
                            type="number"
                            min={0}
                            required
                            dir="ltr"
                            value={artworkForm.price}
                            onChange={(e) => setArtworkForm({ ...artworkForm, price: Number(e.target.value) })}
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left tabular-nums focus:outline-none focus:border-[#C5A46D]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#191919] mb-1">ابعاد</label>
                          <input
                            type="text"
                            value={artworkForm.dimensions}
                            onChange={(e) => setArtworkForm({ ...artworkForm, dimensions: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#191919] mb-1">تکنیک و متریال</label>
                          <input
                            type="text"
                            value={artworkForm.medium}
                            onChange={(e) => setArtworkForm({ ...artworkForm, medium: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-[#191919] mb-1">کد اثر</label>
                            <input
                              type="text"
                              dir="ltr"
                              value={artworkForm.code}
                              onChange={(e) => setArtworkForm({ ...artworkForm, code: e.target.value })}
                              placeholder="MA-1404-09"
                              className="w-full px-3 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[#191919] mb-1">سال</label>
                            <input
                              type="text"
                              value={artworkForm.year}
                              onChange={(e) => setArtworkForm({ ...artworkForm, year: e.target.value })}
                              className="w-full px-3 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-[#191919] mb-1">توضیح کوتاه اثر</label>
                          <textarea
                            rows={2}
                            value={artworkForm.description}
                            onChange={(e) => setArtworkForm({ ...artworkForm, description: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-xs font-medium text-[#191919] mb-1">داستان و جزئیات خلق اثر</label>
                          <textarea
                            rows={3}
                            value={artworkForm.story}
                            onChange={(e) => setArtworkForm({ ...artworkForm, story: e.target.value })}
                            className="w-full px-3.5 py-2 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                          />
                        </div>

                        <div className="sm:col-span-2 flex flex-wrap gap-6 pt-1 text-xs text-[#191919]">
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={artworkForm.available}
                              onChange={(e) => setArtworkForm({ ...artworkForm, available: e.target.checked })}
                              className="accent-[#111111] w-4 h-4"
                            />
                            <span>موجود برای فروش</span>
                          </label>
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={artworkForm.isFeatured}
                              onChange={(e) => setArtworkForm({ ...artworkForm, isFeatured: e.target.checked })}
                              className="accent-[#111111] w-4 h-4"
                            />
                            <span>نمایش در بهترین آثار صفحه اصلی</span>
                          </label>
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={artworkForm.isNew}
                              onChange={(e) => setArtworkForm({ ...artworkForm, isNew: e.target.checked })}
                              className="accent-[#111111] w-4 h-4"
                            />
                            <span>نمایش در بخش آثار جدید</span>
                          </label>
                        </div>

                        <div className="sm:col-span-2 flex justify-end gap-3 pt-3">
                          <button
                            type="button"
                            onClick={() => setShowArtworkForm(false)}
                            className="gallery-btn px-5 py-2.5 rounded-lg border border-[#C5A46D]/30 text-sm text-[#57534E] hover:border-[#111111] cursor-pointer"
                          >
                            انصراف
                          </button>
                          <button
                            type="submit"
                            className="gallery-btn px-6 py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm font-medium hover:bg-[#C5A46D] hover:text-[#111111] cursor-pointer"
                          >
                            {editingArtworkId ? 'ذخیره تغییرات اثر' : 'ثبت و انتشار اثر'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {dashboard.artworks.map((art) => {
                    const cat = dashboard.categories.find((c) => c.id === art.categoryId)?.name;
                    return (
                      <div key={art.id} className="gallery-card bg-white rounded-xl border border-[#C5A46D]/25 p-4 flex flex-col gap-4">
                        <div className="flex gap-4">
                          <div className="w-24 h-32 rounded-lg bg-[#F2EBDD] shrink-0 overflow-hidden">
                            <ArtworkVisual src={art.imageUrl} alt={art.title} />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="text-xs text-[#78716C]">{cat} · {art.code}</div>
                            <h3 className="text-base font-medium text-[#111111] truncate">{art.title}</h3>
                            <div className="text-sm font-semibold text-[#C5A46D] tabular-nums">
                              {formatPriceToman(art.price)}
                            </div>
                            <div className="text-xs text-[#57534E]">{art.dimensions}</div>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#C5A46D]/20 flex items-center justify-between gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => handleToggleArtworkAvailability(art)}
                            className={`px-2.5 py-1 rounded-md border cursor-pointer ${
                              art.available
                                ? 'border-[#14532D]/30 text-[#14532D] bg-[#14532D]/5'
                                : 'border-[#C5A46D]/25 text-[#78716C] bg-[#FAF8F3]'
                            }`}
                          >
                            {art.available ? 'موجود' : 'فروخته‌شده'}
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditArtwork(art)}
                              className="gallery-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#C5A46D]/30 text-[#191919] hover:border-[#C5A46D] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>ویرایش</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteArtwork(art)}
                              aria-label={`حذف ${art.title}`}
                              className="p-1.5 rounded-lg border border-[#C5A46D]/30 text-[#78716C] hover:text-[#7F1D1D] hover:border-[#7F1D1D]/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <h2 className="text-xl font-medium text-[#111111]">مدیریت سفارش‌های خرید و نقاشی اختصاصی</h2>
                {dashboard.orders.length === 0 ? (
                  <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-12 text-center text-sm text-[#57534E]">
                    هنوز سفارشی ثبت نشده است.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dashboard.orders.map((ord) => (
                      <div key={ord.id} className="bg-white rounded-xl border border-[#C5A46D]/25 p-6 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#C5A46D]/20 pb-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-3 text-xs text-[#78716C]">
                              <span className="font-latin tracking-wider">{ord.id}</span>
                              <span>·</span>
                              <span>{ord.type === 'commission' ? 'سفارش نقاشی اختصاصی' : 'خرید اثر از فروشگاه'}</span>
                              <span>·</span>
                              <span>{formatDateFa(ord.createdAt)}</span>
                            </div>
                            <h3 className="text-base font-medium text-[#111111]">
                              {ord.customerName} — <span dir="ltr">{ord.phone}</span>
                            </h3>
                          </div>

                          <div className="flex items-center gap-3">
                            <select
                              value={ord.status}
                              onChange={(e) => handleOrderStatusChange(ord.id, e.target.value as OrderStatus)}
                              className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${ORDER_STATUS_CLASSES[ord.status]}`}
                            >
                              {Object.entries(ORDER_STATUS_LABELS).map(([val, label]) => (
                                <option key={val} value={val}>
                                  {label}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(ord.id)}
                              aria-label="حذف سفارش"
                              className="p-2 rounded-lg border border-[#C5A46D]/30 text-[#78716C] hover:text-[#7F1D1D] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {ord.type === 'purchase' ? (
                          <div className="text-sm text-[#44403C] space-y-1">
                            <div>
                              <strong>اثر انتخابی:</strong> {ord.artworkTitle} ({formatPriceToman(ord.artworkPrice || 0)})
                            </div>
                            {ord.city && (
                              <div>
                                <strong>شهر و نشانی:</strong> {ord.city} — {ord.address}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-sm text-[#44403C] space-y-1">
                            <div>
                              <strong>سبک و ابعاد:</strong> {ord.commissionStyle} · {ord.commissionSize} · بودجه: {ord.budgetRange}
                            </div>
                            <div>
                              <strong>موضوع:</strong> {ord.commissionSubject}
                            </div>
                          </div>
                        )}

                        {ord.notes && (
                          <div className="text-xs text-[#57534E] bg-[#FAF8F3] rounded-lg p-3 border border-[#C5A46D]/25">
                            <strong>توضیحات مشتری:</strong> {ord.notes}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 4. MESSAGES TAB */}
            {activeTab === 'messages' && (
              <div className="space-y-4">
                <h2 className="text-xl font-medium text-[#111111]">پیام‌های کاربران</h2>
                {dashboard.messages.length === 0 ? (
                  <div className="bg-white rounded-xl border border-[#C5A46D]/25 p-12 text-center text-sm text-[#57534E]">
                    پیامی وجود ندارد.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {dashboard.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-xl border p-6 space-y-3 ${
                          msg.read ? 'bg-white border-[#C5A46D]/25' : 'bg-[#F2EBDD]/60 border-[#C5A46D]'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="text-xs text-[#78716C]">
                              {formatDateFa(msg.createdAt)} · {msg.read ? 'خوانده‌شده' : 'پیام جدید'}
                            </div>
                            <h3 className="text-base font-medium text-[#111111] mt-0.5">
                              {msg.subject} — {msg.name} (<span dir="ltr">{msg.contact}</span>)
                            </h3>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleMessageRead(msg.id, !msg.read)}
                              className="gallery-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C5A46D]/30 bg-white text-xs text-[#191919] hover:border-[#C5A46D] cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>{msg.read ? 'علامت به عنوان جدید' : 'خوانده شد'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(msg.id)}
                              aria-label="حذف پیام"
                              className="p-2 rounded-lg border border-[#C5A46D]/30 bg-white text-[#78716C] hover:text-[#7F1D1D] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <p className="text-sm text-[#292524] leading-relaxed">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. CATEGORIES TAB */}
            {activeTab === 'categories' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <form onSubmit={handleAddCategory} className="lg:col-span-4 bg-white rounded-xl border border-[#C5A46D]/25 p-6 space-y-4">
                  <h2 className="text-lg font-medium text-[#111111]">افزودن دسته‌بندی جدید</h2>
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1">نام دسته‌بندی *</label>
                    <input
                      type="text"
                      required
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      placeholder="مثلاً: نقاشی آبرنگ"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#191919] mb-1">توضیح کوتاه</label>
                    <textarea
                      rows={3}
                      value={newCategoryDesc}
                      onChange={(e) => setNewCategoryDesc(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="gallery-btn w-full py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm font-medium hover:bg-[#C5A46D] hover:text-[#111111] cursor-pointer"
                  >
                    ایجاد دسته‌بندی
                  </button>
                </form>

                <div className="lg:col-span-8 space-y-3">
                  {dashboard.categories.map((cat) => (
                    <div key={cat.id} className="bg-white rounded-xl border border-[#C5A46D]/25 p-5">
                      {editingCategoryId === cat.id ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editingCategoryName}
                            onChange={(e) => setEditingCategoryName(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm"
                          />
                          <input
                            type="text"
                            value={editingCategoryDesc}
                            onChange={(e) => setEditingCategoryDesc(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleSaveCategory(cat)}
                              className="gallery-btn px-4 py-1.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-xs cursor-pointer"
                            >
                              ذخیره
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingCategoryId(null)}
                              className="px-4 py-1.5 rounded-lg border border-[#C5A46D]/30 text-xs cursor-pointer"
                            >
                              انصراف
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-base font-medium text-[#111111]">{cat.name}</h3>
                            <p className="text-xs text-[#57534E] mt-1">{cat.description}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryId(cat.id);
                                setEditingCategoryName(cat.name);
                                setEditingCategoryDesc(cat.description);
                              }}
                              className="p-2 rounded-lg border border-[#C5A46D]/30 text-[#191919] hover:border-[#C5A46D] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="p-2 rounded-lg border border-[#C5A46D]/30 text-[#78716C] hover:text-[#7F1D1D] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. SITE SETTINGS & ARTIST INFO TAB */}
            {activeTab === 'settings' && settingsForm && (
              <div className="space-y-8">
                <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-[#C5A46D]/25 p-6 sm:p-8 space-y-8">
                  <div className="border-b border-[#C5A46D]/25 pb-4 flex items-center justify-between">
                    <h2 className="text-xl font-medium text-[#111111]">ویرایش اطلاعات هنرمند، تصاویر و محتوای سایت</h2>
                    <button
                      type="submit"
                      disabled={savingSettings}
                      className="gallery-btn px-6 py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-sm font-medium hover:bg-[#C5A46D] hover:text-[#111111] disabled:opacity-60 cursor-pointer"
                    >
                      {savingSettings ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                    </button>
                  </div>

                  {/* Hero & Portrait Images */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3 rounded-xl border border-[#C5A46D]/25 p-4 bg-[#FAF8F3]">
                      <div className="text-sm font-medium text-[#111111]">تصویر بزرگ بخش ابتدایی (صفحه اصلی)</div>
                      <div className="aspect-video rounded-lg bg-[#111111] overflow-hidden">
                        <ArtworkVisual src={settingsForm.heroImage} alt="Hero" />
                      </div>
                      <label className="gallery-btn inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#C5A46D]/30 text-xs font-medium cursor-pointer hover:border-[#C5A46D]">
                        <ImagePlus className="w-4 h-4" />
                        <span>آپلود تصویر جدید صفحه اصلی</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => handleSettingsImageUpload(e, 'heroImage')}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="space-y-3 rounded-xl border border-[#C5A46D]/25 p-4 bg-[#FAF8F3]">
                      <div className="text-sm font-medium text-[#111111]">تصویر پرتره هنرمند (مهیار)</div>
                      <div className="aspect-[3/4] max-h-56 mx-auto rounded-lg bg-[#F2EBDD] overflow-hidden">
                        <ArtworkVisual src={settingsForm.artistPortrait} alt="Artist Portrait" />
                      </div>
                      <label className="gallery-btn inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#C5A46D]/30 text-xs font-medium cursor-pointer hover:border-[#C5A46D]">
                        <ImagePlus className="w-4 h-4" />
                        <span>آپلود تصویر جدید هنرمند</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => handleSettingsImageUpload(e, 'artistPortrait')}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Hero & Style Copy */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">نام هنرمند</label>
                      <input
                        type="text"
                        value={settingsForm.artistName}
                        onChange={(e) => setSettingsForm({ ...settingsForm, artistName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">عنوان تخصصی هنرمند</label>
                      <input
                        type="text"
                        value={settingsForm.artistTitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, artistTitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">زیرتیتر بالای صفحه اصلی</label>
                      <input
                        type="text"
                        value={settingsForm.heroEyebrow}
                        onChange={(e) => setSettingsForm({ ...settingsForm, heroEyebrow: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">تیتر اصلی (Hero)</label>
                      <input
                        type="text"
                        value={settingsForm.heroTitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, heroTitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-[#191919] mb-1">توضیح بخش ابتدایی</label>
                      <textarea
                        rows={2}
                        value={settingsForm.heroSubtitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-[#191919] mb-1">معرفی سبک هنری</label>
                      <textarea
                        rows={3}
                        value={settingsForm.artStyleDescription}
                        onChange={(e) => setSettingsForm({ ...settingsForm, artStyleDescription: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-[#191919] mb-1">متن درباره هنرمند (بخش اول)</label>
                      <textarea
                        rows={3}
                        value={settingsForm.aboutBio}
                        onChange={(e) => setSettingsForm({ ...settingsForm, aboutBio: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-[#191919] mb-1">مسیر هنری و سابقه فعالیت</label>
                      <textarea
                        rows={3}
                        value={settingsForm.aboutJourney}
                        onChange={(e) => setSettingsForm({ ...settingsForm, aboutJourney: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                  </div>

                  {/* Contact Details */}
                  <div className="border-t border-[#C5A46D]/25 pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">شماره تلفن گالری</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={settingsForm.phone}
                        onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">شماره همراه</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={settingsForm.mobile}
                        onChange={(e) => setSettingsForm({ ...settingsForm, mobile: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">لینک اینستاگرام</label>
                      <input
                        type="url"
                        dir="ltr"
                        value={settingsForm.instagram}
                        onChange={(e) => setSettingsForm({ ...settingsForm, instagram: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">لینک واتساپ</label>
                      <input
                        type="url"
                        dir="ltr"
                        value={settingsForm.whatsapp}
                        onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">ایمیل</label>
                      <input
                        type="email"
                        dir="ltr"
                        value={settingsForm.email}
                        onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">ساعات بازدید</label>
                      <input
                        type="text"
                        value={settingsForm.visitingHours}
                        onChange={(e) => setSettingsForm({ ...settingsForm, visitingHours: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-[#191919] mb-1">آدرس گالری</label>
                      <input
                        type="text"
                        value={settingsForm.address}
                        onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                  </div>
                </form>

                {authStatus?.mode === 'claimed' && (
                  <form onSubmit={handleChangePassword} className="bg-white rounded-2xl border border-[#C5A46D]/25 p-6 space-y-4 max-w-lg">
                    <h3 className="text-base font-medium text-[#111111]">تغییر رمز عبور پنل مدیریت</h3>
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">رمز عبور فعلی</label>
                      <input
                        type="password"
                        required
                        dir="ltr"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#191919] mb-1">رمز عبور جدید (حداقل ۸ کاراکتر)</label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        dir="ltr"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-lg bg-[#FAF8F3] border border-[#C5A46D]/30 text-sm text-left focus:outline-none focus:border-[#C5A46D]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="gallery-btn px-5 py-2.5 rounded-lg bg-[#111111] text-[#FAF8F3] text-xs font-medium hover:bg-[#C5A46D] hover:text-[#111111] cursor-pointer"
                    >
                      به‌روزرسانی رمز عبور
                    </button>
                  </form>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
