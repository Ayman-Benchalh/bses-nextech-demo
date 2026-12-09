"use client";

import React from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { GitCompareArrows, Heart, ShoppingBag, Star } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useNextechStore } from "@/store/useNextechStore";
import { useToast } from "@/components/ui/ToastProvider";
import { calculateDiscountPercent, formatMad, getLocalizedText } from "@/lib/format";
import { getProductEffectiveAvailability } from "@/lib/catalog-utils";
import type { LocaleCode, Product } from "@/types";

interface ProductCardProps {
  product: Product;
  viewMode?: "grid" | "list";
}

export function ProductCard({ product, viewMode = "grid" }: ProductCardProps) {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const { showToast } = useToast();

  const hasHydrated = useNextechStore((s) => s.hasHydrated);
  const wishlist = useNextechStore((s) => s.wishlist);
  const compareIds = useNextechStore((s) => s.compareIds);
  const addToCart = useNextechStore((s) => s.addToCart);
  const toggleWishlist = useNextechStore((s) => s.toggleWishlist);
  const toggleCompare = useNextechStore((s) => s.toggleCompare);

  const isWishlisted = hasHydrated && wishlist.includes(product.id);
  const isCompared = hasHydrated && compareIds.includes(product.id);
  const availability = getProductEffectiveAvailability(product);
  const discountPercent = calculateDiscountPercent(product.priceMad, product.previousPriceMad);
  const name = getLocalizedText(product.name, locale);
  const alt = getLocalizedText(product.alt, locale) || name;
  const primaryImage = product.images[0] ?? "/images/products/aetheris-x1-titanium-pro.webp";

  const handleAddToCart = () => {
    const firstAvailableVariant =
      product.variants.find((v) => v.stock > 0) ?? product.variants[0];
    const res = addToCart(product.id, firstAvailableVariant?.id, 1);
    if (res.ok) {
      showToast(`${t("common.addedToCart")}: ${name}`, "success");
    } else {
      showToast(t("common.outOfStock"), "error");
    }
  };

  const handleWishlist = () => {
    const added = toggleWishlist(product.id);
    showToast(
      added ? `${t("common.wishlist")}: + ${name}` : `${t("common.wishlist")}: - ${name}`,
      "info"
    );
  };

  const handleCompare = () => {
    const res = toggleCompare(product.id);
    if (!res.ok) {
      showToast(t("compare.limitReached"), "error");
      return;
    }
    showToast(
      res.added ? `${t("common.inCompare")}: ${name}` : `${t("common.remove")}: ${name}`,
      "info"
    );
  };

  const availabilityBadge =
    availability === "in_stock" ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#32C48D]/15 px-2 py-0.5 text-[11px] font-medium text-[#32C48D]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#32C48D]" />
        {t("common.inStock")}
      </span>
    ) : availability === "low_stock" ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#F0B95B]/15 px-2 py-0.5 text-[11px] font-medium text-[#F0B95B]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#F0B95B]" />
        {t("common.lowStock")}
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#F16C7C]/15 px-2 py-0.5 text-[11px] font-medium text-[#F16C7C]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#F16C7C]" />
        {t("common.outOfStock")}
      </span>
    );

  if (viewMode === "list") {
    return (
      <article
        data-testid={`product-card-${product.slug}`}
        className="group flex flex-col sm:flex-row gap-4 rounded-2xl border border-[#2A3447] bg-[#121826] p-4 transition-all hover:border-[#397BFF]/60 hover:bg-[#1B2434]/60"
      >
        <Link
          href={`/product/${product.slug}`}
          className="relative aspect-square w-full sm:w-44 shrink-0 overflow-hidden rounded-xl border border-[#2A3447] bg-[#0B0F19]"
        >
          <Image
            src={primaryImage}
            alt={alt}
            fill
            sizes="(max-width: 640px) 100vw, 176px"
            className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          />
          {discountPercent > 0 && (
            <span className="absolute top-2.5 start-2.5 rounded-full bg-[#397BFF] px-2 py-0.5 text-[11px] font-bold text-white">
              -{discountPercent}%
            </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-3 min-w-0">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono-tech uppercase tracking-wider text-[#65D9F5]">
                {product.brand} · {product.model}
              </span>
              {availabilityBadge}
            </div>
            <Link href={`/product/${product.slug}`} className="mt-1 block">
              <h3 className="text-base sm:text-lg font-bold text-[#F5F7FB] group-hover:text-[#65D9F5] transition-colors line-clamp-1">
                {name}
              </h3>
            </Link>
            <p className="mt-1 text-sm text-[#A6B1C3] line-clamp-2">
              {getLocalizedText(product.shortDescription, locale)}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#2A3447]/70">
            <div className="flex items-baseline gap-2.5">
              <span className="text-lg font-extrabold text-[#F5F7FB]">
                {formatMad(product.priceMad, locale)}
              </span>
              {product.previousPriceMad && product.previousPriceMad > product.priceMad && (
                <span className="text-xs text-[#A6B1C3] line-through">
                  {formatMad(product.previousPriceMad, locale)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={t("common.wishlist")}
                aria-pressed={isWishlisted}
                className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                  isWishlisted
                    ? "border-[#9D87FF] bg-[#9D87FF]/20 text-[#9D87FF]"
                    : "border-[#2A3447] bg-[#0B0F19] text-[#A6B1C3] hover:text-[#F5F7FB]"
                }`}
              >
                <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
              </button>
              <button
                type="button"
                onClick={handleCompare}
                aria-label={t("common.compare")}
                aria-pressed={isCompared}
                className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                  isCompared
                    ? "border-[#65D9F5] bg-[#65D9F5]/20 text-[#65D9F5]"
                    : "border-[#2A3447] bg-[#0B0F19] text-[#A6B1C3] hover:text-[#F5F7FB]"
                }`}
              >
                <GitCompareArrows className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={availability === "out_of_stock"}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#397BFF] px-4 text-xs sm:text-sm font-semibold text-white hover:bg-[#397BFF]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{t("common.addToCart")}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      data-testid={`product-card-${product.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-[#2A3447] bg-[#121826] p-3.5 sm:p-4 transition-all duration-200 hover:border-[#397BFF]/60 hover:bg-[#1B2434]/50"
    >
      {/* Image Box */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#2A3447] bg-[#0B0F19]">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <Image
            src={primaryImage}
            alt={alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute top-2.5 start-2.5 flex flex-wrap gap-1.5">
          {discountPercent > 0 && (
            <span className="rounded-full bg-[#397BFF] px-2 py-0.5 text-[11px] font-bold text-white shadow">
              -{discountPercent}%
            </span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-[#9D87FF] px-2 py-0.5 text-[11px] font-bold text-[#0B0F19] shadow">
              NEW
            </span>
          )}
        </div>

        {/* Top-End Action Icons */}
        <div className="absolute top-2 end-2 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label={t("common.wishlist")}
            aria-pressed={isWishlisted}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border backdrop-blur-md transition-colors ${
              isWishlisted
                ? "border-[#9D87FF] bg-[#9D87FF]/25 text-[#9D87FF]"
                : "border-[#2A3447] bg-[#121826]/85 text-[#A6B1C3] hover:text-[#F5F7FB]"
            }`}
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? "fill-current" : ""}`} />
          </button>
          <button
            type="button"
            onClick={handleCompare}
            aria-label={t("common.compare")}
            aria-pressed={isCompared}
            className={`flex h-9 w-9 items-center justify-center rounded-lg border backdrop-blur-md transition-colors ${
              isCompared
                ? "border-[#65D9F5] bg-[#65D9F5]/25 text-[#65D9F5]"
                : "border-[#2A3447] bg-[#121826]/85 text-[#A6B1C3] hover:text-[#F5F7FB]"
            }`}
          >
            <GitCompareArrows className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="mt-3.5 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-mono-tech uppercase tracking-wider text-[#65D9F5]">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-[#A6B1C3] shrink-0">
            <Star className="h-3 w-3 fill-[#F0B95B] text-[#F0B95B]" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <Link href={`/product/${product.slug}`} className="mt-1.5 block">
          <h3 className="min-h-[2.75rem] text-sm sm:text-base font-bold leading-snug text-[#F5F7FB] group-hover:text-[#65D9F5] transition-colors line-clamp-2">
            {name}
          </h3>
        </Link>

        <div className="mt-2">{availabilityBadge}</div>

        <div className="mt-auto pt-3.5 flex flex-col gap-3">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-base sm:text-lg font-extrabold text-[#F5F7FB]">
              {formatMad(product.priceMad, locale)}
            </span>
            {product.previousPriceMad && product.previousPriceMad > product.priceMad && (
              <span className="text-xs text-[#A6B1C3] line-through">
                {formatMad(product.previousPriceMad, locale)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={availability === "out_of_stock"}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#397BFF] px-3 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#397BFF]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span className="truncate">{t("common.addToCart")}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
