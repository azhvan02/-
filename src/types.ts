export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
}

export interface Artwork {
  id: string;
  code: string;
  title: string;
  categoryId: string;
  price: number;
  dimensions: string;
  medium: string;
  year: string;
  description: string;
  story: string;
  imageUrl: string;
  isFeatured: boolean;
  isNew: boolean;
  available: boolean;
  views: number;
  createdAt: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type OrderType = 'purchase' | 'commission';

export interface ArtOrder {
  id: string;
  type: OrderType;
  artworkId?: string;
  artworkTitle?: string;
  artworkPrice?: number;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  commissionStyle?: string;
  commissionSize?: string;
  commissionSubject?: string;
  budgetRange?: string;
  notes: string;
  status: OrderStatus;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  contact: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  artistName: string;
  artistTitle: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  artistPortrait: string;
  artStyleTitle: string;
  artStyleDescription: string;
  aboutHeading: string;
  aboutBio: string;
  aboutJourney: string;
  aboutQuote: string;
  experienceYears: string;
  exhibitionsCount: string;
  collectorsCount: string;
  phone: string;
  mobile: string;
  whatsapp: string;
  instagram: string;
  email: string;
  address: string;
  visitingHours: string;
  footerTagline: string;
}

export interface AdminDashboardData {
  siteSettings: SiteSettings;
  categories: Category[];
  artworks: Artwork[];
  orders: ArtOrder[];
  messages: ContactMessage[];
  analytics: {
    totalVisits: number;
    dailyVisits: Record<string, number>;
    totalArtworkViews: number;
    totalArtworks: number;
    availableArtworks: number;
    pendingOrders: number;
    totalOrders: number;
    unreadMessages: number;
    topArtworks: Artwork[];
  };
}

export interface AuthStatus {
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
  authenticated: boolean;
}
