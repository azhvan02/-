import type {
  AdminDashboardData,
  ArtOrder,
  Artwork,
  AuthStatus,
  Category,
  ContactMessage,
  OrderStatus,
  SiteSettings,
} from '../types';

// Hold admin Bearer token strictly in memory (never localStorage/sessionStorage)
let adminToken: string | null = null;

export function setAdminToken(token: string | null): void {
  adminToken = token;
}

export function getAdminToken(): string | null {
  return adminToken;
}

async function requestJson<T>(url: string, options: RequestInit = {}, authRequired = false): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (authRequired && adminToken) {
    headers.set('Authorization', `Bearer ${adminToken}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    if (res.status === 401 && authRequired) {
      adminToken = null;
    }
    throw new Error(data.error || 'خطا در برقراری ارتباط با سرور');
  }
  return data;
}

export const api = {
  // Public
  getBootstrap: () =>
    requestJson<{
      siteSettings: SiteSettings;
      categories: Category[];
      artworks: Artwork[];
    }>('/api/bootstrap'),

  trackVisit: () =>
    requestJson<{ ok: boolean }>('/api/analytics/visit', {
      method: 'POST',
    }),

  trackArtworkView: (id: string) =>
    requestJson<{ views: number }>(`/api/artworks/${encodeURIComponent(id)}/view`, {
      method: 'POST',
    }),

  submitOrder: (payload: Record<string, unknown>) =>
    requestJson<{ order: ArtOrder }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitMessage: (payload: Record<string, unknown>) =>
    requestJson<{ message: ContactMessage }>('/api/messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Auth
  getAuthStatus: () => requestJson<AuthStatus>('/api/auth/status', {}, true),

  setupAdminPassword: (password: string) =>
    requestJson<{ token: string; expiresAt: number; mode: string }>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  loginAdmin: (password: string) =>
    requestJson<{ token: string; expiresAt: number; mode: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  logoutAdmin: () =>
    requestJson<{ ok: boolean }>(
      '/api/auth/logout',
      {
        method: 'POST',
      },
      true,
    ),

  changePassword: (currentPassword: string, newPassword: string) =>
    requestJson<{ ok: boolean }>(
      '/api/auth/change-password',
      {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      },
      true,
    ),

  // Admin
  getDashboard: () => requestJson<AdminDashboardData>('/api/admin/dashboard', {}, true),

  uploadImage: (dataUrl: string) =>
    requestJson<{ url: string }>(
      '/api/admin/upload',
      {
        method: 'POST',
        body: JSON.stringify({ dataUrl }),
      },
      true,
    ),

  createArtwork: (payload: Partial<Artwork>) =>
    requestJson<{ artwork: Artwork }>(
      '/api/admin/artworks',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      true,
    ),

  updateArtwork: (id: string, payload: Partial<Artwork>) =>
    requestJson<{ artwork: Artwork }>(
      `/api/admin/artworks/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      true,
    ),

  deleteArtwork: (id: string) =>
    requestJson<{ ok: boolean }>(
      `/api/admin/artworks/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
      true,
    ),

  createCategory: (payload: { name: string; description?: string }) =>
    requestJson<{ category: Category }>(
      '/api/admin/categories',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      true,
    ),

  updateCategory: (id: string, payload: { name: string; description?: string }) =>
    requestJson<{ category: Category }>(
      `/api/admin/categories/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      true,
    ),

  deleteCategory: (id: string) =>
    requestJson<{ ok: boolean }>(
      `/api/admin/categories/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
      true,
    ),

  updateOrderStatus: (id: string, status: OrderStatus) =>
    requestJson<{ order: ArtOrder }>(
      `/api/admin/orders/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      true,
    ),

  deleteOrder: (id: string) =>
    requestJson<{ ok: boolean }>(
      `/api/admin/orders/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
      true,
    ),

  updateMessageRead: (id: string, read: boolean) =>
    requestJson<{ message: ContactMessage }>(
      `/api/admin/messages/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ read }),
      },
      true,
    ),

  deleteMessage: (id: string) =>
    requestJson<{ ok: boolean }>(
      `/api/admin/messages/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
      true,
    ),

  updateSettings: (payload: Partial<SiteSettings>) =>
    requestJson<{ siteSettings: SiteSettings }>(
      '/api/admin/settings',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      true,
    ),
};
