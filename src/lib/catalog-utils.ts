import type {
  AdminSettings,
  CartItem,
  CategorySlug,
  DeliveryMethod,
  LocaleCode,
  Product,
  ProductVariant,
  Promotion,
} from "@/types";
import { getLocalizedText } from "./format";

export type SortOption =
  | "featured"
  | "popularity"
  | "price_asc"
  | "price_desc"
  | "newest"
  | "discount";

export interface CatalogFilterState {
  query?: string;
  category?: CategorySlug | "all";
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  promoOnly?: boolean;
  specs?: Record<string, string[]>;
  sort?: SortOption;
}

export function getProductEffectiveAvailability(product: Product): "in_stock" | "low_stock" | "out_of_stock" {
  const totalVariantStock =
    product.variants.length > 0
      ? product.variants.reduce((acc, v) => acc + Math.max(0, v.stock), 0)
      : product.stock;
  const effectiveStock = Math.max(0, totalVariantStock);
  if (effectiveStock === 0) return "out_of_stock";
  if (effectiveStock <= 5) return "low_stock";
  return "in_stock";
}

export function getVariantPrice(product: Product, variant?: ProductVariant): number {
  const base = product.priceMad;
  const delta = variant ? variant.priceDeltaMad : 0;
  return Math.max(0, base + delta);
}

export function filterAndSortProducts(
  products: Product[],
  filters: CatalogFilterState,
  locale: LocaleCode = "fr"
): Product[] {
  const query = (filters.query ?? "").trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (filters.category && filters.category !== "all" && product.category !== filters.category) {
      return false;
    }

    if (filters.brands && filters.brands.length > 0) {
      if (!filters.brands.includes(product.brand)) return false;
    }

    if (typeof filters.minPrice === "number" && product.priceMad < filters.minPrice) {
      return false;
    }

    if (typeof filters.maxPrice === "number" && product.priceMad > filters.maxPrice) {
      return false;
    }

    if (filters.inStockOnly) {
      if (getProductEffectiveAvailability(product) === "out_of_stock") return false;
    }

    if (filters.promoOnly && !product.isPromo && !product.previousPriceMad) {
      return false;
    }

    if (filters.specs) {
      for (const [group, selectedValues] of Object.entries(filters.specs)) {
        if (!selectedValues || selectedValues.length === 0) continue;
        const matchingSpec = product.specs.find((s) => s.filterGroup === group);
        if (!matchingSpec) return false;
        const specStr = getLocalizedText(matchingSpec.value, locale);
        if (!selectedValues.includes(specStr)) return false;
      }
    }

    if (query.length > 0) {
      const searchable = [
        product.name.fr,
        product.name.ar,
        product.name.en,
        product.brand,
        product.model,
        product.category,
        product.shortDescription.fr,
        product.shortDescription.ar,
        product.shortDescription.en,
        ...product.specs.map((s) =>
          typeof s.value === "string" ? s.value : `${s.value.fr} ${s.value.en} ${s.value.ar}`
        ),
      ]
        .join(" ")
        .toLowerCase();

      if (!searchable.includes(query)) return false;
    }

    return true;
  });

  const sort = filters.sort ?? "featured";
  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case "price_asc":
        return a.priceMad - b.priceMad;
      case "price_desc":
        return b.priceMad - a.priceMad;
      case "popularity":
        return b.popularity - a.popularity;
      case "newest":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case "discount": {
        const discA = a.previousPriceMad ? (a.previousPriceMad - a.priceMad) / a.previousPriceMad : 0;
        const discB = b.previousPriceMad ? (b.previousPriceMad - b.priceMad) / b.previousPriceMad : 0;
        return discB - discA;
      }
      case "featured":
      default: {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.popularity - a.popularity;
      }
    }
  });

  return sorted;
}

export interface CartSummary {
  validItems: Array<{
    item: CartItem;
    product: Product;
    variant: ProductVariant;
    unitPriceMad: number;
    lineTotalMad: number;
    maxAvailable: number;
  }>;
  removedCount: number;
  subtotalMad: number;
  discountMad: number;
  shippingMad: number;
  totalMad: number;
  itemCount: number;
}

export function calculateCartSummary(
  cart: CartItem[],
  products: Product[],
  promotions: Promotion[],
  appliedPromoCode: string | null,
  deliveryMethod: DeliveryMethod,
  settings: AdminSettings
): CartSummary {
  const validItems: CartSummary["validItems"] = [];
  let removedCount = 0;

  for (const item of cart) {
    if (item.quantity <= 0) {
      removedCount += 1;
      continue;
    }
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      removedCount += 1;
      continue;
    }
    const variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
    if (!variant || variant.stock <= 0) {
      removedCount += 1;
      continue;
    }
    const safeQty = Math.min(item.quantity, variant.stock);
    const unitPriceMad = getVariantPrice(product, variant);
    validItems.push({
      item: { ...item, variantId: variant.id, quantity: safeQty },
      product,
      variant,
      unitPriceMad,
      lineTotalMad: unitPriceMad * safeQty,
      maxAvailable: variant.stock,
    });
  }

  const subtotalMad = validItems.reduce((sum, entry) => sum + entry.lineTotalMad, 0);
  const itemCount = validItems.reduce((sum, entry) => sum + entry.item.quantity, 0);

  let discountMad = 0;
  if (appliedPromoCode && subtotalMad > 0) {
    const promo = promotions.find(
      (p) => p.active && p.code.toUpperCase() === appliedPromoCode.trim().toUpperCase()
    );
    if (promo && subtotalMad >= promo.minOrderMad) {
      const eligibleSubtotal =
        promo.appliesToCategories === "all"
          ? subtotalMad
          : validItems
              .filter((e) => promo.appliesToCategories.includes(e.product.category))
              .reduce((sum, e) => sum + e.lineTotalMad, 0);

      if (eligibleSubtotal > 0) {
        if (promo.discountType === "percentage") {
          discountMad = Math.round((eligibleSubtotal * promo.discountValue) / 100);
        } else {
          discountMad = Math.min(eligibleSubtotal, promo.discountValue);
        }
      }
    }
  }

  const afterDiscount = Math.max(0, subtotalMad - discountMad);

  let shippingMad = 0;
  if (validItems.length > 0) {
    if (deliveryMethod === "pickup") {
      shippingMad = 0;
    } else if (deliveryMethod === "express") {
      shippingMad = settings.expressShippingMad;
    } else {
      shippingMad =
        afterDiscount >= settings.freeShippingThresholdMad ? 0 : settings.standardShippingMad;
    }
  }

  const totalMad = afterDiscount + shippingMad;

  return {
    validItems,
    removedCount,
    subtotalMad,
    discountMad,
    shippingMad,
    totalMad,
    itemCount,
  };
}

export function extractAvailableFilterOptions(
  products: Product[],
  category: CategorySlug | "all",
  locale: LocaleCode = "fr"
) {
  const scoped =
    category === "all" ? products : products.filter((p) => p.category === category);

  const brands = Array.from(new Set(scoped.map((p) => p.brand))).sort();
  const prices = scoped.map((p) => p.priceMad);
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 50000;

  const specGroups: Record<string, Set<string>> = {};
  for (const product of scoped) {
    for (const spec of product.specs) {
      if (spec.filterable && spec.filterGroup) {
        if (!specGroups[spec.filterGroup]) {
          specGroups[spec.filterGroup] = new Set();
        }
        specGroups[spec.filterGroup]?.add(getLocalizedText(spec.value, locale));
      }
    }
  }

  const specs: Record<string, string[]> = {};
  for (const [group, values] of Object.entries(specGroups)) {
    specs[group] = Array.from(values).sort();
  }

  return { brands, minPrice, maxPrice, specs };
}
