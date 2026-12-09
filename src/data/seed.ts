import type {
  AdminSettings,
  DemoCustomer,
  Order,
  PersistedStoreState,
  Product,
  Promotion,
} from "@/types";
import { SEED_CATEGORIES } from "./categories";
import { PRODUCTS_PART_1 } from "./products-part1";
import { PRODUCTS_PART_2 } from "./products-part2";

export const STORE_SCHEMA_VERSION = 1;

export const SEED_PRODUCTS: Product[] = [...PRODUCTS_PART_1, ...PRODUCTS_PART_2];

export const SEED_PROMOTIONS: Promotion[] = [
  {
    id: "promo-nextech10",
    code: "NEXTECH10",
    title: {
      fr: "-10% sur toute la boutique",
      ar: "خصم 10% على جميع المنتجات",
      en: "10% off storewide",
    },
    description: {
      fr: "Valable dès 2 000 MAD d'achat sur l'ensemble du catalogue NEXTECH.",
      ar: "صالح ابتداءً من 2000 درهم على جميع منتجات NEXTECH.",
      en: "Valid on orders over 2,000 MAD across the entire NEXTECH catalog.",
    },
    discountType: "percentage",
    discountValue: 10,
    minOrderMad: 2000,
    active: true,
    appliesToCategories: "all",
    expiresAt: "2027-12-31T23:59:59Z",
  },
  {
    id: "promo-audio300",
    code: "AUDIO300",
    title: {
      fr: "300 MAD offerts sur l'Audio",
      ar: "خصم 300 درهم على الصوتيات",
      en: "300 MAD off Audio",
    },
    description: {
      fr: "Réduction immédiate de 300 MAD dès 1 500 MAD dans la catégorie Audio & Casques.",
      ar: "خصم فوري بقيمة 300 درهم عند شراء صوتيات بقيمة 1500 درهم أو أكثر.",
      en: "Instant 300 MAD discount on Audio & Headphones orders over 1,500 MAD.",
    },
    discountType: "fixed",
    discountValue: 300,
    minOrderMad: 1500,
    active: true,
    appliesToCategories: ["headphones"],
    expiresAt: "2027-12-31T23:59:59Z",
  },
  {
    id: "promo-pro500",
    code: "PRO500",
    title: {
      fr: "500 MAD sur PC Portables & Écrans",
      ar: "خصم 500 درهم على الحواسيب والشاشات",
      en: "500 MAD off Laptops & Monitors",
    },
    description: {
      fr: "Offre dédiée aux postes de travail dès 6 000 MAD.",
      ar: "عرض خاص لمحطات العمل ابتداءً من 6000 درهم.",
      en: "Workstation bundle savings on orders from 6,000 MAD.",
    },
    discountType: "fixed",
    discountValue: 500,
    minOrderMad: 6000,
    active: true,
    appliesToCategories: ["laptops", "monitors"],
    expiresAt: "2027-12-31T23:59:59Z",
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: "ord-demo-1001",
    reference: "NT-2026-1001",
    createdAt: "2026-12-01T14:20:00Z",
    status: "delivered",
    customer: {
      fullName: "Youssef El Amrani (Démo)",
      phone: "+212 600-000101",
      city: "Casablanca",
      address: "Boulevard d'Anfa, Résidence Démo",
      notes: "Livraison bureau",
    },
    deliveryMethod: "express",
    paymentMethod: "card_sim",
    promoCode: "NEXTECH10",
    subtotalMad: 12990,
    discountMad: 1299,
    shippingMad: 90,
    totalMad: 11781,
    items: [
      {
        productId: "nt-sph-01",
        variantId: "nt-sph-01-v1",
        productName: {
          fr: "Aetheris X1 Titanium Pro",
          ar: "أيثيريس X1 تيتانيوم برو",
          en: "Aetheris X1 Titanium Pro",
        },
        variantName: {
          fr: "256 GB · Titane Noir",
          ar: "256 جيجابايت · تيتانيوم أسود",
          en: "256 GB · Black Titanium",
        },
        sku: "AX1-256-TI",
        unitPriceMad: 12990,
        quantity: 1,
        image: "/images/products/aetheris-x1-titanium-pro.webp",
      },
    ],
  },
  {
    id: "ord-demo-1002",
    reference: "NT-2026-1002",
    createdAt: "2026-12-03T11:05:00Z",
    status: "shipped",
    customer: {
      fullName: "Salma Bennani (Démo)",
      phone: "+212 600-000202",
      city: "Rabat",
      address: "Avenue Mohammed V, Agdal",
    },
    deliveryMethod: "standard",
    paymentMethod: "cod",
    subtotalMad: 5380,
    discountMad: 0,
    shippingMad: 0,
    totalMad: 5380,
    items: [
      {
        productId: "nt-aud-01",
        variantId: "nt-aud-01-v1",
        productName: {
          fr: "Lumina Studio ANC Pro",
          ar: "لومينا ستوديو ANC برو",
          en: "Lumina Studio ANC Pro",
        },
        variantName: {
          fr: "Noir Obsidienne",
          ar: "أسود أوبسيديان",
          en: "Obsidian Black",
        },
        sku: "LSANC-BK",
        unitPriceMad: 3490,
        quantity: 1,
        image: "/images/products/lumina-studio-anc-pro.webp",
      },
      {
        productId: "nt-aud-02",
        variantId: "nt-aud-02-v1",
        productName: {
          fr: "Pulse Buds Pro 3 ANC",
          ar: "بالس بادز برو 3 ANC",
          en: "Pulse Buds Pro 3 ANC",
        },
        variantName: {
          fr: "Noir Titane",
          ar: "أسود تيتانيوم",
          en: "Titanium Black",
        },
        sku: "PBP3-BK",
        unitPriceMad: 1890,
        quantity: 1,
        image: "/images/products/pulse-buds-pro-3.webp",
      },
    ],
  },
  {
    id: "ord-demo-1003",
    reference: "NT-2026-1003",
    createdAt: "2026-12-05T17:45:00Z",
    status: "preparing",
    customer: {
      fullName: "Karim Tazi (Démo)",
      phone: "+212 600-000303",
      city: "Marrakech",
      address: "Guéliz, Rue de la Liberté",
    },
    deliveryMethod: "standard",
    paymentMethod: "cod",
    subtotalMad: 12490,
    discountMad: 0,
    shippingMad: 0,
    totalMad: 12490,
    items: [
      {
        productId: "nt-lap-02",
        variantId: "nt-lap-02-v1",
        productName: {
          fr: "Zenith Air 14 OLED",
          ar: "زينيث إير 14 OLED",
          en: "Zenith Air 14 OLED",
        },
        variantName: {
          fr: "16 GB · 512 GB · Argent",
          ar: "16 جيجابايت · 512 جيجابايت · فضي",
          en: "16 GB · 512 GB · Silver",
        },
        sku: "ZA14-16-512",
        unitPriceMad: 12490,
        quantity: 1,
        image: "/images/products/zenith-air-14-oled.webp",
      },
    ],
  },
  {
    id: "ord-demo-1004",
    reference: "NT-2026-1004",
    createdAt: "2026-12-06T09:30:00Z",
    status: "confirmed",
    customer: {
      fullName: "Nadia Chraibi (Démo)",
      phone: "+212 600-000404",
      city: "Tanger",
      address: "Boulevard Pasteur, Centre Ville",
    },
    deliveryMethod: "pickup",
    paymentMethod: "card_sim",
    subtotalMad: 2680,
    discountMad: 0,
    shippingMad: 0,
    totalMad: 2680,
    items: [
      {
        productId: "nt-gam-01",
        variantId: "nt-gam-01-v1",
        productName: {
          fr: "Noxus Key75 HE Magnétique",
          ar: "نوكسوس Key75 HE لوحة مفاتيح مغناطيسية",
          en: "Noxus Key75 HE Magnetic",
        },
        variantName: {
          fr: "Noir Carbone · AZERTY/QWERTY",
          ar: "أسود كربوني",
          en: "Carbon Black",
        },
        sku: "NK75-BK",
        unitPriceMad: 1690,
        quantity: 1,
        image: "/images/products/noxus-key75-he-magnetic.webp",
      },
      {
        productId: "nt-gam-02",
        variantId: "nt-gam-02-v1",
        productName: {
          fr: "Noxus AeroMouse 49g Wireless",
          ar: "نوكسوس أيرو ماوس 49 غرام",
          en: "Noxus AeroMouse 49g Wireless",
        },
        variantName: {
          fr: "Noir Mat",
          ar: "أسود مطفي",
          en: "Matte Black",
        },
        sku: "NAM49-BK",
        unitPriceMad: 990,
        quantity: 1,
        image: "/images/products/noxus-aeromouse-49g.webp",
      },
    ],
  },
];

export const SEED_CUSTOMERS: DemoCustomer[] = [
  {
    id: "cust-01",
    fullName: "Youssef El Amrani (Démo)",
    city: "Casablanca",
    ordersCount: 3,
    totalSpentMad: 24500,
    lastOrderAt: "2026-12-01T14:20:00Z",
    segment: "vip",
  },
  {
    id: "cust-02",
    fullName: "Salma Bennani (Démo)",
    city: "Rabat",
    ordersCount: 2,
    totalSpentMad: 8900,
    lastOrderAt: "2026-12-03T11:05:00Z",
    segment: "regular",
  },
  {
    id: "cust-03",
    fullName: "Karim Tazi (Démo)",
    city: "Marrakech",
    ordersCount: 1,
    totalSpentMad: 12490,
    lastOrderAt: "2026-12-05T17:45:00Z",
    segment: "new",
  },
  {
    id: "cust-04",
    fullName: "Nadia Chraibi (Démo)",
    city: "Tanger",
    ordersCount: 2,
    totalSpentMad: 6120,
    lastOrderAt: "2026-12-06T09:30:00Z",
    segment: "regular",
  },
];

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  storeName: "NEXTECH Maroc (Démo)",
  freeShippingThresholdMad: 1500,
  standardShippingMad: 45,
  expressShippingMad: 90,
  taxIncluded: true,
  demoBannerVisible: true,
  maintenanceMode: false,
  adminTheme: "light",
};

export function createInitialStoreState(): PersistedStoreState {
  return {
    schemaVersion: STORE_SCHEMA_VERSION,
    products: structuredClone(SEED_PRODUCTS),
    categories: structuredClone(SEED_CATEGORIES),
    promotions: structuredClone(SEED_PROMOTIONS),
    orders: structuredClone(SEED_ORDERS),
    customers: structuredClone(SEED_CUSTOMERS),
    cart: [],
    wishlist: ["nt-sph-01", "nt-aud-01"],
    compareIds: ["nt-sph-01", "nt-sph-02"],
    appliedPromoCode: null,
    settings: structuredClone(DEFAULT_ADMIN_SETTINGS),
    lastResetAt: new Date().toISOString(),
  };
}
