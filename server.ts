import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { loadDb, saveDb, UPLOADS_DIR } from './server/db.ts';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  extractBearerToken,
  getAuthMode,
  hashPassword,
  requireAdmin,
  revokeAdminToken,
  signAdminToken,
  verifyAdminToken,
  verifyPasscodeAgainstEnv,
  verifyScryptPassword,
} from './server/auth.ts';
import type { ArtOrder, Artwork, Category, ContactMessage, OrderStatus, SiteSettings } from './server/types.ts';

const PORT = 3000;

function isSafeString(val: unknown, maxLen: number): val is string {
  return typeof val === 'string' && val.trim().length > 0 && val.trim().length <= maxLen;
}

function sanitizeOptionalString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/uploads/') || trimmed.startsWith('svg://')) {
    return !trimmed.includes('..');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeExternalLink(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function detectImageType(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // WEBP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '10mb' }));

  // Ensure DB & uploads directory exist on boot
  loadDb();

  // Serve uploaded artwork images safely with nosniff
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    }),
  );

  // ==================== PUBLIC API ====================

  app.get('/api/bootstrap', (_req, res) => {
    const db = loadDb();
    res.json({
      siteSettings: db.siteSettings,
      categories: [...db.categories].sort((a, b) => a.order - b.order),
      artworks: db.artworks,
    });
  });

  app.post('/api/analytics/visit', async (_req, res) => {
    try {
      const db = loadDb();
      const today = new Date().toISOString().slice(0, 10);
      db.analytics.totalVisits += 1;
      db.analytics.dailyVisits[today] = (db.analytics.dailyVisits[today] ?? 0) + 1;
      // Keep last 30 days
      const keys = Object.keys(db.analytics.dailyVisits).sort();
      if (keys.length > 30) {
        for (const oldKey of keys.slice(0, keys.length - 30)) {
          delete db.analytics.dailyVisits[oldKey];
        }
      }
      await saveDb(db);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'خطا در ثبت بازدید' });
    }
  });

  app.post('/api/artworks/:id/view', async (req, res) => {
    try {
      const db = loadDb();
      const art = db.artworks.find((item) => item.id === req.params.id);
      if (!art) {
        res.status(404).json({ error: 'اثر یافت نشد' });
        return;
      }
      art.views += 1;
      await saveDb(db);
      res.json({ views: art.views });
    } catch {
      res.status(500).json({ error: 'خطا در ثبت بازدید اثر' });
    }
  });

  app.post('/api/orders', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const type = body.type === 'commission' ? 'commission' : 'purchase';
      if (!isSafeString(body.customerName, 120)) {
        res.status(400).json({ error: 'لطفاً نام و نام خانوادگی معتبر وارد کنید.' });
        return;
      }
      if (!isSafeString(body.phone, 30)) {
        res.status(400).json({ error: 'لطفاً شماره تماس معتبر وارد کنید.' });
        return;
      }

      const db = loadDb();
      let artworkTitle: string | undefined;
      let artworkPrice: number | undefined;
      let artworkId: string | undefined;

      if (type === 'purchase') {
        if (!isSafeString(body.artworkId, 64)) {
          res.status(400).json({ error: 'شناسه اثر نامعتبر است.' });
          return;
        }
        const art = db.artworks.find((a) => a.id === body.artworkId);
        if (!art) {
          res.status(404).json({ error: 'اثر انتخاب‌شده یافت نشد.' });
          return;
        }
        if (!art.available) {
          res.status(400).json({ error: 'این اثر پیش‌تر به کلکسیون دیگری واگذار شده است.' });
          return;
        }
        artworkId = art.id;
        artworkTitle = art.title;
        artworkPrice = art.price;
      } else {
        if (!isSafeString(body.commissionSubject, 500)) {
          res.status(400).json({ error: 'لطفاً موضوع و جزئیات سفارش اختصاصی را شرح دهید.' });
          return;
        }
      }

      const order: ArtOrder = {
        id: `ord-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
        type,
        artworkId,
        artworkTitle,
        artworkPrice,
        customerName: body.customerName.trim(),
        phone: body.phone.trim(),
        email: sanitizeOptionalString(body.email, 120),
        city: sanitizeOptionalString(body.city, 80),
        address: sanitizeOptionalString(body.address, 400),
        commissionStyle: type === 'commission' ? sanitizeOptionalString(body.commissionStyle, 100) : undefined,
        commissionSize: type === 'commission' ? sanitizeOptionalString(body.commissionSize, 100) : undefined,
        commissionSubject: type === 'commission' ? sanitizeOptionalString(body.commissionSubject, 800) : undefined,
        budgetRange: type === 'commission' ? sanitizeOptionalString(body.budgetRange, 100) : undefined,
        notes: sanitizeOptionalString(body.notes, 1000),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      db.orders.unshift(order);
      await saveDb(db);
      res.status(201).json({ order });
    } catch {
      res.status(500).json({ error: 'خطا در ثبت سفارش. لطفاً دوباره تلاش کنید.' });
    }
  });

  app.post('/api/messages', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      if (!isSafeString(body.name, 120)) {
        res.status(400).json({ error: 'لطفاً نام خود را وارد کنید.' });
        return;
      }
      if (!isSafeString(body.contact, 120)) {
        res.status(400).json({ error: 'لطفاً شماره تماس یا ایمیل خود را وارد کنید.' });
        return;
      }
      if (!isSafeString(body.message, 2000)) {
        res.status(400).json({ error: 'لطفاً متن پیام را وارد کنید.' });
        return;
      }

      const db = loadDb();
      const msg: ContactMessage = {
        id: `msg-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
        name: body.name.trim(),
        contact: body.contact.trim(),
        subject: sanitizeOptionalString(body.subject, 180) || 'پیام از فرم تماس',
        message: body.message.trim(),
        read: false,
        createdAt: new Date().toISOString(),
      };
      db.messages.unshift(msg);
      await saveDb(db);
      res.status(201).json({ message: msg });
    } catch {
      res.status(500).json({ error: 'خطا در ارسال پیام.' });
    }
  });

  // ==================== AUTH ROUTES ====================

  app.get('/api/auth/status', (req, res) => {
    const status = getAuthMode();
    const token = extractBearerToken(req);
    const authenticated = Boolean(verifyAdminToken(token));
    res.json({ ...status, authenticated });
  });

  app.post('/api/auth/setup', async (req, res) => {
    try {
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      if (envPasscode && envPasscode.length > 0) {
        res.status(409).json({ error: 'رمز عبور مدیر از طریق تنظیمات سرور تعریف شده است.' });
        return;
      }
      const db = loadDb();
      if (db.adminCredential && db.adminCredential.hash) {
        res.status(409).json({ error: 'رمز عبور مدیر قبلاً ثبت شده است.' });
        return;
      }
      const body = req.body as Record<string, unknown>;
      if (typeof body.password !== 'string' || body.password.trim().length < 8 || body.password.length > 128) {
        res.status(400).json({ error: 'رمز عبور باید حداقل ۸ کاراکتر باشد.' });
        return;
      }
      db.adminCredential = hashPassword(body.password.trim());
      await saveDb(db);
      const { token, expiresAt } = signAdminToken();
      res.status(201).json({ token, expiresAt, mode: 'claimed' });
    } catch {
      res.status(500).json({ error: 'خطا در تنظیم رمز عبور مدیر.' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkLoginRateLimit(ip)) {
      res.status(429).json({ error: 'تعداد تلاش‌های ناموفق زیاد بوده است. لطفاً دقایقی دیگر تلاش کنید.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    if (typeof body.password !== 'string' || body.password.length === 0 || body.password.length > 128) {
      res.status(400).json({ error: 'رمز عبور را وارد کنید.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode && envPasscode.length > 0) {
      if (!verifyPasscodeAgainstEnv(body.password.trim(), envPasscode)) {
        res.status(401).json({ error: 'رمز عبور نادرست است.' });
        return;
      }
      clearLoginRateLimit(ip);
      const { token, expiresAt } = signAdminToken();
      res.json({ token, expiresAt, mode: 'env' });
      return;
    }

    const db = loadDb();
    if (!db.adminCredential || !db.adminCredential.hash) {
      res.status(409).json({ error: 'هنوز رمز عبور مدیر تنظیم نشده است.' });
      return;
    }

    if (!verifyScryptPassword(body.password.trim(), db.adminCredential)) {
      res.status(401).json({ error: 'رمز عبور نادرست است.' });
      return;
    }

    clearLoginRateLimit(ip);
    const { token, expiresAt } = signAdminToken();
    res.json({ token, expiresAt, mode: 'claimed' });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    revokeAdminToken(token);
    res.json({ ok: true });
  });

  app.post('/api/auth/change-password', requireAdmin, async (req, res) => {
    try {
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      if (envPasscode && envPasscode.length > 0) {
        res.status(400).json({ error: 'رمز عبور از طریق متغیر محیطی سرور مدیریت می‌شود.' });
        return;
      }
      const body = req.body as Record<string, unknown>;
      if (typeof body.currentPassword !== 'string' || typeof body.newPassword !== 'string') {
        res.status(400).json({ error: 'ورودی نامعتبر است.' });
        return;
      }
      if (body.newPassword.trim().length < 8 || body.newPassword.length > 128) {
        res.status(400).json({ error: 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد.' });
        return;
      }
      const db = loadDb();
      if (!db.adminCredential || !verifyScryptPassword(body.currentPassword.trim(), db.adminCredential)) {
        res.status(401).json({ error: 'رمز عبور فعلی صحیح نیست.' });
        return;
      }
      db.adminCredential = hashPassword(body.newPassword.trim());
      await saveDb(db);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'خطا در تغییر رمز عبور.' });
    }
  });

  // ==================== ADMIN PROTECTED API ====================

  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const db = loadDb();
    const totalArtworkViews = db.artworks.reduce((sum, item) => sum + item.views, 0);
    const topArtworks = [...db.artworks].sort((a, b) => b.views - a.views).slice(0, 5);
    res.json({
      siteSettings: db.siteSettings,
      categories: [...db.categories].sort((a, b) => a.order - b.order),
      artworks: db.artworks,
      orders: db.orders,
      messages: db.messages,
      analytics: {
        totalVisits: db.analytics.totalVisits,
        dailyVisits: db.analytics.dailyVisits,
        totalArtworkViews,
        totalArtworks: db.artworks.length,
        availableArtworks: db.artworks.filter((a) => a.available).length,
        pendingOrders: db.orders.filter((o) => o.status === 'pending').length,
        totalOrders: db.orders.length,
        unreadMessages: db.messages.filter((m) => !m.read).length,
        topArtworks,
      },
    });
  });

  app.post('/api/admin/upload', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      if (typeof body.dataUrl !== 'string') {
        res.status(400).json({ error: 'فایل تصویر ارسال نشده است.' });
        return;
      }
      const match = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(body.dataUrl);
      if (!match) {
        res.status(400).json({ error: 'فرمت تصویر مجاز نیست. فقط PNG، JPG و WebP پشتیبانی می‌شوند.' });
        return;
      }
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length > 5 * 1024 * 1024) {
        res.status(400).json({ error: 'حجم تصویر نباید بیشتر از ۵ مگابایت باشد.' });
        return;
      }
      const detected = detectImageType(buffer);
      if (!detected) {
        res.status(400).json({ error: 'فایل تصویر معتبر نیست.' });
        return;
      }

      const filename = `art-${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}.${detected.ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, filename);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'مسیر فایل نامعتبر است.' });
        return;
      }
      await fs.promises.writeFile(targetPath, buffer);
      res.status(201).json({ url: `/uploads/${filename}` });
    } catch {
      res.status(500).json({ error: 'خطا در آپلود تصویر.' });
    }
  });

  // Artworks CRUD
  app.post('/api/admin/artworks', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      if (!isSafeString(body.title, 160)) {
        res.status(400).json({ error: 'عنوان اثر الزامی است.' });
        return;
      }
      if (!isSafeString(body.categoryId, 64)) {
        res.status(400).json({ error: 'دسته‌بندی اثر را انتخاب کنید.' });
        return;
      }
      const price = Number(body.price);
      if (!Number.isFinite(price) || price < 0 || price > 100_000_000_000) {
        res.status(400).json({ error: 'قیمت واردشده معتبر نیست.' });
        return;
      }
      const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
      if (!isSafeMediaUrl(imageUrl)) {
        res.status(400).json({ error: 'تصویر اثر معتبر نیست.' });
        return;
      }

      const db = loadDb();
      if (!db.categories.some((c) => c.id === body.categoryId)) {
        res.status(400).json({ error: 'دسته‌بندی انتخاب‌شده وجود ندارد.' });
        return;
      }

      const newArtwork: Artwork = {
        id: `art-${Date.now().toString(36)}-${crypto.randomBytes(2).toString('hex')}`,
        code: sanitizeOptionalString(body.code, 40) || `MA-1404-${db.artworks.length + 1}`,
        title: body.title.trim(),
        categoryId: body.categoryId.trim(),
        price: Math.round(price),
        dimensions: sanitizeOptionalString(body.dimensions, 80) || '۱۰۰ × ۷۰ سانتی‌متر',
        medium: sanitizeOptionalString(body.medium, 180) || 'اثر اصیل دست‌ساز',
        year: sanitizeOptionalString(body.year, 20) || '۱۴۰۴',
        description: sanitizeOptionalString(body.description, 800),
        story: sanitizeOptionalString(body.story, 2000),
        imageUrl,
        isFeatured: Boolean(body.isFeatured),
        isNew: Boolean(body.isNew),
        available: body.available !== false,
        views: 0,
        createdAt: new Date().toISOString(),
      };

      db.artworks.unshift(newArtwork);
      await saveDb(db);
      res.status(201).json({ artwork: newArtwork });
    } catch {
      res.status(500).json({ error: 'خطا در افزودن اثر جدید.' });
    }
  });

  app.put('/api/admin/artworks/:id', requireAdmin, async (req, res) => {
    try {
      const db = loadDb();
      const idx = db.artworks.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'اثر یافت نشد.' });
        return;
      }
      const body = req.body as Record<string, unknown>;
      const current = db.artworks[idx];

      if (body.title !== undefined && !isSafeString(body.title, 160)) {
        res.status(400).json({ error: 'عنوان اثر نامعتبر است.' });
        return;
      }
      if (body.price !== undefined) {
        const p = Number(body.price);
        if (!Number.isFinite(p) || p < 0 || p > 100_000_000_000) {
          res.status(400).json({ error: 'قیمت نامعتبر است.' });
          return;
        }
      }
      if (body.imageUrl !== undefined && !isSafeMediaUrl(String(body.imageUrl))) {
        res.status(400).json({ error: 'آدرس تصویر نامعتبر است.' });
        return;
      }
      if (body.categoryId !== undefined && !db.categories.some((c) => c.id === body.categoryId)) {
        res.status(400).json({ error: 'دسته‌بندی نامعتبر است.' });
        return;
      }

      const updated: Artwork = {
        ...current,
        code: body.code !== undefined ? sanitizeOptionalString(body.code, 40) || current.code : current.code,
        title: body.title !== undefined ? String(body.title).trim() : current.title,
        categoryId: body.categoryId !== undefined ? String(body.categoryId).trim() : current.categoryId,
        price: body.price !== undefined ? Math.round(Number(body.price)) : current.price,
        dimensions: body.dimensions !== undefined ? sanitizeOptionalString(body.dimensions, 80) : current.dimensions,
        medium: body.medium !== undefined ? sanitizeOptionalString(body.medium, 180) : current.medium,
        year: body.year !== undefined ? sanitizeOptionalString(body.year, 20) : current.year,
        description: body.description !== undefined ? sanitizeOptionalString(body.description, 800) : current.description,
        story: body.story !== undefined ? sanitizeOptionalString(body.story, 2000) : current.story,
        imageUrl: body.imageUrl !== undefined ? String(body.imageUrl).trim() : current.imageUrl,
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : current.isFeatured,
        isNew: body.isNew !== undefined ? Boolean(body.isNew) : current.isNew,
        available: body.available !== undefined ? Boolean(body.available) : current.available,
      };

      db.artworks[idx] = updated;
      await saveDb(db);
      res.json({ artwork: updated });
    } catch {
      res.status(500).json({ error: 'خطا در ویرایش اثر.' });
    }
  });

  app.delete('/api/admin/artworks/:id', requireAdmin, async (req, res) => {
    try {
      const db = loadDb();
      const idx = db.artworks.findIndex((a) => a.id === req.params.id);
      if (idx === -1) {
        res.status(404).json({ error: 'اثر یافت نشد.' });
        return;
      }
      db.artworks.splice(idx, 1);
      await saveDb(db);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'خطا در حذف اثر.' });
    }
  });

  // Categories CRUD
  app.post('/api/admin/categories', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      if (!isSafeString(body.name, 80)) {
        res.status(400).json({ error: 'نام دسته‌بندی الزامی است.' });
        return;
      }
      const db = loadDb();
      const cat: Category = {
        id: `cat-${Date.now().toString(36)}`,
        name: body.name.trim(),
        slug: sanitizeOptionalString(body.slug, 80) || `cat-${Date.now().toString(36)}`,
        description: sanitizeOptionalString(body.description, 300),
        order: db.categories.length + 1,
      };
      db.categories.push(cat);
      await saveDb(db);
      res.status(201).json({ category: cat });
    } catch {
      res.status(500).json({ error: 'خطا در ایجاد دسته‌بندی.' });
    }
  });

  app.put('/api/admin/categories/:id', requireAdmin, async (req, res) => {
    try {
      const db = loadDb();
      const cat = db.categories.find((c) => c.id === req.params.id);
      if (!cat) {
        res.status(404).json({ error: 'دسته‌بندی یافت نشد.' });
        return;
      }
      const body = req.body as Record<string, unknown>;
      if (body.name !== undefined) {
        if (!isSafeString(body.name, 80)) {
          res.status(400).json({ error: 'نام دسته‌بندی نامعتبر است.' });
          return;
        }
        cat.name = body.name.trim();
      }
      if (body.description !== undefined) {
        cat.description = sanitizeOptionalString(body.description, 300);
      }
      await saveDb(db);
      res.json({ category: cat });
    } catch {
      res.status(500).json({ error: 'خطا در ویرایش دسته‌بندی.' });
    }
  });

  app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
    try {
      const db = loadDb();
      if (db.categories.length <= 1) {
        res.status(400).json({ error: 'حداقل یک دسته‌بندی باید در گالری باقی بماند.' });
        return;
      }
      const usedByArtwork = db.artworks.some((a) => a.categoryId === req.params.id);
      if (usedByArtwork) {
        res.status(400).json({ error: 'ابتدا آثار متعلق به این دسته‌بندی را ویرایش یا حذف کنید.' });
        return;
      }
      db.categories = db.categories.filter((c) => c.id !== req.params.id);
      await saveDb(db);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'خطا در حذف دسته‌بندی.' });
    }
  });

  // Orders management
  app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
    try {
      const db = loadDb();
      const order = db.orders.find((o) => o.id === req.params.id);
      if (!order) {
        res.status(404).json({ error: 'سفارش یافت نشد.' });
        return;
      }
      const allowed: OrderStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];
      const status = (req.body as { status?: OrderStatus }).status;
      if (!status || !allowed.includes(status)) {
        res.status(400).json({ error: 'وضعیت سفارش نامعتبر است.' });
        return;
      }
      order.status = status;
      // If purchase confirmed/completed, mark artwork unavailable
      if (order.type === 'purchase' && order.artworkId && (status === 'confirmed' || status === 'completed')) {
        const art = db.artworks.find((a) => a.id === order.artworkId);
        if (art) art.available = false;
      }
      await saveDb(db);
      res.json({ order });
    } catch {
      res.status(500).json({ error: 'خطا در به‌روزرسانی وضعیت سفارش.' });
    }
  });

  app.delete('/api/admin/orders/:id', requireAdmin, async (req, res) => {
    try {
      const db = loadDb();
      db.orders = db.orders.filter((o) => o.id !== req.params.id);
      await saveDb(db);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'خطا در حذف سفارش.' });
    }
  });

  // Messages management
  app.patch('/api/admin/messages/:id', requireAdmin, async (req, res) => {
    try {
      const db = loadDb();
      const msg = db.messages.find((m) => m.id === req.params.id);
      if (!msg) {
        res.status(404).json({ error: 'پیام یافت نشد.' });
        return;
      }
      msg.read = Boolean((req.body as { read?: boolean }).read);
      await saveDb(db);
      res.json({ message: msg });
    } catch {
      res.status(500).json({ error: 'خطا در به‌روزرسانی پیام.' });
    }
  });

  app.delete('/api/admin/messages/:id', requireAdmin, async (req, res) => {
    try {
      const db = loadDb();
      db.messages = db.messages.filter((m) => m.id !== req.params.id);
      await saveDb(db);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'خطا در حذف پیام.' });
    }
  });

  // Site Settings & Artist Info
  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Partial<SiteSettings>;
      const db = loadDb();
      const current = db.siteSettings;

      if (body.heroImage !== undefined && !isSafeMediaUrl(body.heroImage)) {
        res.status(400).json({ error: 'تصویر بخش ابتدایی نامعتبر است.' });
        return;
      }
      if (body.artistPortrait !== undefined && !isSafeMediaUrl(body.artistPortrait)) {
        res.status(400).json({ error: 'تصویر هنرمند نامعتبر است.' });
        return;
      }
      if (body.whatsapp !== undefined && !isSafeExternalLink(body.whatsapp)) {
        res.status(400).json({ error: 'لینک واتساپ نامعتبر است.' });
        return;
      }
      if (body.instagram !== undefined && !isSafeExternalLink(body.instagram)) {
        res.status(400).json({ error: 'لینک اینستاگرام نامعتبر است.' });
        return;
      }

      const next: SiteSettings = {
        brandName: sanitizeOptionalString(body.brandName, 80) || current.brandName,
        artistName: sanitizeOptionalString(body.artistName, 80) || current.artistName,
        artistTitle: sanitizeOptionalString(body.artistTitle, 160) || current.artistTitle,
        heroEyebrow: sanitizeOptionalString(body.heroEyebrow, 160) || current.heroEyebrow,
        heroTitle: sanitizeOptionalString(body.heroTitle, 200) || current.heroTitle,
        heroSubtitle: sanitizeOptionalString(body.heroSubtitle, 600) || current.heroSubtitle,
        heroImage: body.heroImage !== undefined ? body.heroImage.trim() : current.heroImage,
        artistPortrait: body.artistPortrait !== undefined ? body.artistPortrait.trim() : current.artistPortrait,
        artStyleTitle: sanitizeOptionalString(body.artStyleTitle, 160) || current.artStyleTitle,
        artStyleDescription: sanitizeOptionalString(body.artStyleDescription, 1200) || current.artStyleDescription,
        aboutHeading: sanitizeOptionalString(body.aboutHeading, 160) || current.aboutHeading,
        aboutBio: sanitizeOptionalString(body.aboutBio, 2000) || current.aboutBio,
        aboutJourney: sanitizeOptionalString(body.aboutJourney, 2500) || current.aboutJourney,
        aboutQuote: sanitizeOptionalString(body.aboutQuote, 500) || current.aboutQuote,
        experienceYears: sanitizeOptionalString(body.experienceYears, 80) || current.experienceYears,
        exhibitionsCount: sanitizeOptionalString(body.exhibitionsCount, 80) || current.exhibitionsCount,
        collectorsCount: sanitizeOptionalString(body.collectorsCount, 80) || current.collectorsCount,
        phone: sanitizeOptionalString(body.phone, 40) || current.phone,
        mobile: sanitizeOptionalString(body.mobile, 40) || current.mobile,
        whatsapp: body.whatsapp !== undefined ? body.whatsapp.trim() : current.whatsapp,
        instagram: body.instagram !== undefined ? body.instagram.trim() : current.instagram,
        email: sanitizeOptionalString(body.email, 120) || current.email,
        address: sanitizeOptionalString(body.address, 300) || current.address,
        visitingHours: sanitizeOptionalString(body.visitingHours, 200) || current.visitingHours,
        footerTagline: sanitizeOptionalString(body.footerTagline, 120) || current.footerTagline,
      };

      db.siteSettings = next;
      await saveDb(db);
      res.json({ siteSettings: next });
    } catch {
      res.status(500).json({ error: 'خطا در ذخیره تنظیمات سایت.' });
    }
  });

  // ==================== VITE / STATIC SERVING ====================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MAHYAR ART server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
