import { describe, expect, it } from "vitest";
import { SEED_CATEGORIES } from "@/data/categories";
import { SEED_PRODUCTS, SEED_PROMOTIONS, DEFAULT_ADMIN_SETTINGS } from "@/data/seed";
import {
  calculateCartSummary,
  filterAndSortProducts,
  getProductEffectiveAvailability,
} from "@/lib/catalog-utils";
import { calculateDiscountPercent, formatMad } from "@/lib/format";

describe("NEXTECH Catalog Validation", () => {
  it("contains at least 48 unique products across 10 categories", () => {
    expect(SEED_PRODUCTS.length).toBeGreaterThanOrEqual(48);
    expect(SEED_CATEGORIES.length).toBe(10);

    const ids = new Set(SEED_PRODUCTS.map((p) => p.id));
    const slugs = new Set(SEED_PRODUCTS.map((p) => p.slug));
    const categorySlugs = new Set(SEED_CATEGORIES.map((c) => c.slug));

    expect(ids.size).toBe(SEED_PRODUCTS.length);
    expect(slugs.size).toBe(SEED_PRODUCTS.length);

    for (const product of SEED_PRODUCTS) {
      expect(categorySlugs.has(product.category)).toBe(true);
      expect(product.priceMad).toBeGreaterThan(0);
      expect(product.images.length).toBeGreaterThan(0);
    }
  });

  it("filters by category, brand, price, and search query", () => {
    const smartphones = filterAndSortProducts(
      SEED_PRODUCTS,
      { category: "smartphones", sort: "price_asc" },
      "fr"
    );
    expect(smartphones.length).toBeGreaterThanOrEqual(5);
    expect(smartphones.every((p) => p.category === "smartphones")).toBe(true);
    for (let i = 1; i < smartphones.length; i += 1) {
      expect(smartphones[i]!.priceMad).toBeGreaterThanOrEqual(smartphones[i - 1]!.priceMad);
    }

    const searchResult = filterAndSortProducts(
      SEED_PRODUCTS,
      { query: "Titanium" },
      "en"
    );
    expect(searchResult.some((p) => p.slug === "aetheris-x1-titanium-pro")).toBe(true);
  });

  it("calculates discounts and MAD formatting deterministically", () => {
    expect(calculateDiscountPercent(900, 1000)).toBe(10);
    expect(calculateDiscountPercent(1000, 900)).toBe(0);
    expect(formatMad(12990, "fr")).toContain("MAD");
    expect(formatMad(12990, "ar")).toContain("د.م.");
  });
});

describe("NEXTECH Cart & Promo Calculations", () => {
  it("computes subtotal, percentage promo discount, and free shipping threshold", () => {
    const phone = SEED_PRODUCTS.find((p) => p.id === "nt-sph-01")!;
    const variant = phone.variants[0]!;

    const summary = calculateCartSummary(
      [{ productId: phone.id, variantId: variant.id, quantity: 1, addedAt: "" }],
      SEED_PRODUCTS,
      SEED_PROMOTIONS,
      "NEXTECH10",
      "standard",
      DEFAULT_ADMIN_SETTINGS
    );

    expect(summary.validItems.length).toBe(1);
    expect(summary.subtotalMad).toBe(phone.priceMad);
    expect(summary.discountMad).toBe(Math.round(phone.priceMad * 0.1));
    expect(summary.shippingMad).toBe(0); // above 1500 MAD threshold
    expect(summary.totalMad).toBe(summary.subtotalMad - summary.discountMad);
  });

  it("gracefully removes deleted or out-of-stock products and clamps to available stock", () => {
    const phone = SEED_PRODUCTS.find((p) => p.id === "nt-sph-01")!;
    const variant = phone.variants[0]!;

    const summary = calculateCartSummary(
      [
        { productId: "non-existent-id", variantId: "v1", quantity: 2, addedAt: "" },
        { productId: phone.id, variantId: variant.id, quantity: 999, addedAt: "" },
      ],
      SEED_PRODUCTS,
      SEED_PROMOTIONS,
      null,
      "express",
      DEFAULT_ADMIN_SETTINGS
    );

    expect(summary.removedCount).toBe(1);
    expect(summary.validItems.length).toBe(1);
    expect(summary.validItems[0]!.item.quantity).toBe(variant.stock);
    expect(summary.shippingMad).toBe(DEFAULT_ADMIN_SETTINGS.expressShippingMad);
  });

  it("derives availability from variant stock", () => {
    const product = structuredClone(SEED_PRODUCTS[0]!);
    product.variants = product.variants.map((v) => ({ ...v, stock: 0 }));
    expect(getProductEffectiveAvailability(product)).toBe("out_of_stock");
  });
});
