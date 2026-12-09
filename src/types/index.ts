export type LocaleCode = "fr" | "ar" | "en";

export type LocalizedText = {
  fr: string;
  ar: string;
  en: string;
};

export type CategorySlug =
  | "smartphones"
  | "laptops"
  | "tablets"
  | "headphones"
  | "smartwatches"
  | "gaming"
  | "monitors"
  | "storage"
  | "chargers"
  | "accessories";

export interface Category {
  id: string;
  slug: CategorySlug;
  name: LocalizedText;
  description: LocalizedText;
  icon: string;
  featured: boolean;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  sku: string;
  name: LocalizedText;
  colorName?: LocalizedText;
  colorHex?: string;
  storage?: string;
  ram?: string;
  priceDeltaMad: number;
  stock: number;
}

export type SpecValue = string | number | boolean;

export interface ProductSpecItem {
  key: string;
  label: LocalizedText;
  value: LocalizedText | string;
  unit?: string;
  filterable?: boolean;
  filterGroup?: "ram" | "storage" | "screen" | "processor" | "connectivity" | "anc" | "refreshRate" | "capacity" | "wattage";
}

export interface Product {
  id: string;
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  category: CategorySlug;
  brand: string;
  model: string;
  priceMad: number;
  previousPriceMad?: number;
  images: string[];
  alt: LocalizedText;
  stock: number;
  availability: "in_stock" | "low_stock" | "out_of_stock";
  specs: ProductSpecItem[];
  variants: ProductVariant[];
  featured: boolean;
  isNew: boolean;
  isPromo: boolean;
  popularity: number; // 1-100 simulated score
  rating: number; // 4.0-5.0
  reviewCount: number;
  createdAt: string;
}

export interface Promotion {
  id: string;
  code: string;
  title: LocalizedText;
  description: LocalizedText;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderMad: number;
  active: boolean;
  appliesToCategories: CategorySlug[] | "all";
  expiresAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
  addedAt: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "card_sim";
export type DeliveryMethod = "standard" | "express" | "pickup";

export interface OrderItem {
  productId: string;
  variantId: string;
  productName: LocalizedText;
  variantName: LocalizedText;
  sku: string;
  unitPriceMad: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  reference: string;
  createdAt: string;
  status: OrderStatus;
  customer: {
    fullName: string;
    phone: string;
    city: string;
    address: string;
    notes?: string;
  };
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  subtotalMad: number;
  discountMad: number;
  shippingMad: number;
  totalMad: number;
  items: OrderItem[];
}

export interface DemoCustomer {
  id: string;
  fullName: string;
  city: string;
  ordersCount: number;
  totalSpentMad: number;
  lastOrderAt: string;
  segment: "vip" | "regular" | "new";
}

export interface AdminSettings {
  storeName: string;
  freeShippingThresholdMad: number;
  standardShippingMad: number;
  expressShippingMad: number;
  taxIncluded: boolean;
  demoBannerVisible: boolean;
  maintenanceMode: boolean;
  adminTheme: "light" | "dark";
}

export interface PersistedStoreState {
  schemaVersion: number;
  products: Product[];
  categories: Category[];
  promotions: Promotion[];
  orders: Order[];
  customers: DemoCustomer[];
  cart: CartItem[];
  wishlist: string[]; // product IDs
  compareIds: string[]; // up to 4 product IDs
  appliedPromoCode: string | null;
  settings: AdminSettings;
  lastResetAt: string;
}
