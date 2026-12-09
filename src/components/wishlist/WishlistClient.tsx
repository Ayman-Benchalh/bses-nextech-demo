"use client";

import React, { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Heart, Trash2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useNextechStore } from "@/store/useNextechStore";
import { ProductCard } from "@/components/product/ProductCard";

export function WishlistClient() {
  const t = useTranslations();
  const products = useNextechStore((s) => s.products);
  const wishlist = useNextechStore((s) => s.wishlist);
  const clearWishlist = useNextechStore((s) => s.clearWishlist);

  const wishlistProducts = useMemo(
    () =>
      wishlist
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [wishlist, products]
  );

  if (wishlistProducts.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2A3447] bg-[#121826] text-[#9D87FF]">
          <Heart className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl sm:text-3xl font-extrabold text-[#F5F7FB]">
          {t("wishlist.emptyTitle")}
        </h1>
        <p className="mt-2 text-sm text-[#A6B1C3]">{t("wishlist.emptyDesc")}</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-[#397BFF] px-5 text-sm font-semibold text-white hover:bg-[#397BFF]/90"
        >
          {t("nav.shop")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F7FB]">
            {t("wishlist.title")}
          </h1>
          <p className="mt-1 text-sm text-[#A6B1C3]">{t("wishlist.subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={clearWishlist}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#F16C7C]/40 bg-[#F16C7C]/10 px-4 text-xs font-semibold text-[#F16C7C] hover:bg-[#F16C7C]/20 self-start"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>{t("compare.clearAll")}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {wishlistProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
