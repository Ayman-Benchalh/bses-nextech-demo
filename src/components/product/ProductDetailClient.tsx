"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  CheckCircle2,
  GitCompareArrows,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  ZoomIn,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useNextechStore } from "@/store/useNextechStore";
import { useToast } from "@/components/ui/ToastProvider";
import { ProductCard } from "./ProductCard";
import { calculateDiscountPercent, formatMad, getLocalizedText } from "@/lib/format";
import { getVariantPrice } from "@/lib/catalog-utils";
import type { LocaleCode } from "@/types";

export function ProductDetailClient({ slug }: { slug: string }) {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const { showToast } = useToast();

  const hasHydrated = useNextechStore((s) => s.hasHydrated);
  const products = useNextechStore((s) => s.products);
  const wishlist = useNextechStore((s) => s.wishlist);
  const compareIds = useNextechStore((s) => s.compareIds);
  const addToCart = useNextechStore((s) => s.addToCart);
  const toggleWishlist = useNextechStore((s) => s.toggleWishlist);
  const toggleCompare = useNextechStore((s) => s.toggleCompare);

  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);

  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [zoomed, setZoomed] = useState<boolean>(false);
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);
  const [prevSlug, setPrevSlug] = useState(slug);

  if (slug !== prevSlug) {
    setPrevSlug(slug);
    setSelectedVariantId("");
    setQuantity(1);
    setActiveImageIdx(0);
  }

  if (!product) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
        <span className="rounded-full border border-[#2A3447] bg-[#121826] px-4 py-1 text-xs font-mono-tech text-[#F16C7C]">
          404
        </span>
        <h1 className="mt-5 text-2xl sm:text-3xl font-extrabold text-[#F5F7FB]">
          {t("product.notFoundTitle")}
        </h1>
        <p className="mt-2 text-sm text-[#A6B1C3]">{t("product.notFoundDesc")}</p>
        <Link
          href="/shop"
          className="mt-6 rounded-xl bg-[#397BFF] px-5 py-3 text-sm font-semibold text-white hover:bg-[#397BFF]/90"
        >
          {t("nav.shop")}
        </Link>
      </div>
    );
  }

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = getVariantPrice(product, selectedVariant);
  const maxStock = selectedVariant ? selectedVariant.stock : product.stock;
  const discountPercent = calculateDiscountPercent(unitPrice, product.previousPriceMad);
  const isWishlisted = hasHydrated && wishlist.includes(product.id);
  const isCompared = hasHydrated && compareIds.includes(product.id);

  const name = getLocalizedText(product.name, locale);
  const alt = getLocalizedText(product.alt, locale) || name;
  const galleryImages = product.images.length > 0 ? product.images : ["/images/products/aetheris-x1-titanium-pro.webp"];
  const activeImage = galleryImages[activeImageIdx] ?? galleryImages[0]!;

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const bundleProducts = products
    .filter((p) => (p.category === "chargers" || p.category === "accessories") && p.id !== product.id)
    .slice(0, 2);

  const handleAddToCart = () => {
    const res = addToCart(product.id, selectedVariant?.id, quantity);
    if (res.ok) {
      showToast(`${t("common.addedToCart")}: ${name} (x${quantity})`, "success");
    } else {
      showToast(t("common.outOfStock"), "error");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 space-y-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#A6B1C3]">
        <Link href="/" className="hover:text-[#F5F7FB]">
          {t("common.brand")}
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#F5F7FB]">
          {t("nav.shop")}
        </Link>
        <span>/</span>
        <Link href={`/category/${product.category}`} className="hover:text-[#F5F7FB] capitalize">
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-[#F5F7FB] font-medium truncate">{name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-[#2A3447] bg-[#121826]">
            <Image
              src={activeImage}
              alt={alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={`object-contain p-6 transition-transform duration-300 ${
                zoomed ? "scale-125 cursor-zoom-out" : "cursor-zoom-in"
              }`}
              onClick={() => setZoomed((z) => !z)}
            />
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              aria-label="Toggle zoom"
              className="absolute bottom-4 end-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#2A3447] bg-[#0B0F19]/85 text-[#F5F7FB] hover:border-[#397BFF]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            {discountPercent > 0 && (
              <span className="absolute top-4 start-4 rounded-full bg-[#397BFF] px-3 py-1 text-xs font-bold text-white">
                -{discountPercent}%
              </span>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div className="flex gap-3">
              {galleryImages.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setActiveImageIdx(i)}
                  className={`relative h-20 w-20 overflow-hidden rounded-xl border bg-[#121826] ${
                    activeImageIdx === i ? "border-[#397BFF]" : "border-[#2A3447]"
                  }`}
                >
                  <Image src={img} alt={alt} fill sizes="80px" className="object-contain p-2" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Purchase Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-lg border border-[#2A3447] bg-[#121826] px-2.5 py-1 text-xs font-mono-tech text-[#65D9F5]">
                {product.brand} · {product.model}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#A6B1C3]">
                <Star className="h-3.5 w-3.5 fill-[#F0B95B] text-[#F0B95B]" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
              {selectedVariant && (
                <span className="text-xs font-mono-tech text-[#A6B1C3]">
                  {t("product.sku")}: {selectedVariant.sku}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7FB]">
              {name}
            </h1>
            <p className="text-sm sm:text-base text-[#A6B1C3]">
              {getLocalizedText(product.shortDescription, locale)}
            </p>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 rounded-2xl border border-[#2A3447] bg-[#121826] p-4">
            <span className="text-3xl font-extrabold text-[#F5F7FB]">
              {formatMad(unitPrice, locale)}
            </span>
            {product.previousPriceMad && product.previousPriceMad > unitPrice && (
              <span className="text-base text-[#A6B1C3] line-through">
                {formatMad(product.previousPriceMad, locale)}
              </span>
            )}
            <span
              className={`ms-auto rounded-full px-3 py-1 text-xs font-semibold ${
                maxStock > 5
                  ? "bg-[#32C48D]/15 text-[#32C48D]"
                  : maxStock > 0
                    ? "bg-[#F0B95B]/15 text-[#F0B95B]"
                    : "bg-[#F16C7C]/15 text-[#F16C7C]"
              }`}
            >
              {maxStock > 0
                ? t("product.unitsLeft", { count: maxStock })
                : t("common.outOfStock")}
            </span>
          </div>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-mono-tech uppercase tracking-wider text-[#A6B1C3]">
                {t("product.selectVariant")}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id;
                  const unavailable = variant.stock <= 0;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={unavailable}
                      onClick={() => {
                        setSelectedVariantId(variant.id);
                        setQuantity(1);
                      }}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-start transition-colors ${
                        active
                          ? "border-[#397BFF] bg-[#397BFF]/15 text-[#F5F7FB]"
                          : "border-[#2A3447] bg-[#121826] text-[#A6B1C3] hover:border-[#397BFF]/40"
                      } disabled:opacity-40 disabled:cursor-not-allowed`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {variant.colorHex && (
                          <span
                            className="h-4 w-4 rounded-full border border-white/20 shrink-0"
                            style={{ backgroundColor: variant.colorHex }}
                          />
                        )}
                        <span className="truncate text-xs sm:text-sm font-medium">
                          {getLocalizedText(variant.name, locale)}
                        </span>
                      </div>
                      {variant.priceDeltaMad !== 0 && (
                        <span className="text-xs font-mono-tech text-[#65D9F5] shrink-0">
                          {variant.priceDeltaMad > 0 ? "+" : ""}
                          {formatMad(variant.priceDeltaMad, locale)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex items-center justify-between rounded-xl border border-[#2A3447] bg-[#121826] px-2 h-12 sm:w-36">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#A6B1C3] hover:bg-[#1B2434] hover:text-[#F5F7FB]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-mono-tech text-sm font-bold text-[#F5F7FB]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#A6B1C3] hover:bg-[#1B2434] hover:text-[#F5F7FB]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              data-testid="product-detail-add-to-cart"
              onClick={handleAddToCart}
              disabled={maxStock <= 0}
              className="flex-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#397BFF] px-6 text-sm font-semibold text-white hover:bg-[#397BFF]/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{t("common.addToCart")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const added = toggleWishlist(product.id);
                showToast(
                  added ? `${t("common.wishlist")}: + ${name}` : `${t("common.wishlist")}: - ${name}`,
                  "info"
                );
              }}
              aria-label={t("common.wishlist")}
              aria-pressed={isWishlisted}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-colors ${
                isWishlisted
                  ? "border-[#9D87FF] bg-[#9D87FF]/20 text-[#9D87FF]"
                  : "border-[#2A3447] bg-[#121826] text-[#A6B1C3] hover:text-[#F5F7FB]"
              }`}
            >
              <Heart className={`h-5 w-5 ${isWishlisted ? "fill-current" : ""}`} />
            </button>

            <button
              type="button"
              onClick={() => {
                const res = toggleCompare(product.id);
                if (!res.ok) {
                  showToast(t("compare.limitReached"), "error");
                } else {
                  showToast(
                    res.added ? `${t("common.inCompare")}: ${name}` : `${t("common.remove")}: ${name}`,
                    "info"
                  );
                }
              }}
              aria-label={t("common.compare")}
              aria-pressed={isCompared}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-colors ${
                isCompared
                  ? "border-[#65D9F5] bg-[#65D9F5]/20 text-[#65D9F5]"
                  : "border-[#2A3447] bg-[#121826] text-[#A6B1C3] hover:text-[#F5F7FB]"
              }`}
            >
              <GitCompareArrows className="h-5 w-5" />
            </button>
          </div>

          {/* Delivery Box */}
          <div className="rounded-2xl border border-[#2A3447] bg-[#121826] p-4 space-y-2.5 text-xs sm:text-sm text-[#A6B1C3]">
            <div className="flex items-center gap-2 font-semibold text-[#F5F7FB]">
              <Truck className="h-4 w-4 text-[#65D9F5]" />
              <span>{t("product.deliveryTitle")}</span>
            </div>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#32C48D] shrink-0" />
              <span>{t("product.deliveryStandard")}</span>
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#32C48D] shrink-0" />
              <span>{t("product.deliveryExpress")}</span>
            </p>
            <p className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#32C48D] shrink-0" />
              <span>{t("product.deliveryPickup")}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Description & Technical Specs */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-[#2A3447] bg-[#121826] p-6 space-y-3">
          <h2 className="text-lg font-bold text-[#F5F7FB]">{t("product.descriptionTitle")}</h2>
          <p className="text-sm leading-relaxed text-[#A6B1C3]">
            {getLocalizedText(product.description, locale)}
          </p>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#2A3447] bg-[#121826] p-6">
          <h2 className="text-lg font-bold text-[#F5F7FB] mb-4">{t("product.specsTitle")}</h2>
          <div className="divide-y divide-[#2A3447]">
            {product.specs.map((spec) => (
              <div
                key={spec.key}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3 text-sm"
              >
                <span className="text-[#A6B1C3]">{getLocalizedText(spec.label, locale)}</span>
                <span className="font-mono-tech font-medium text-[#F5F7FB]">
                  {getLocalizedText(spec.value, locale)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Frequently Bought Together */}
      {bundleProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-[#F5F7FB]">{t("product.bundleTitle")}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {bundleProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-[#F5F7FB]">{t("product.relatedTitle")}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
