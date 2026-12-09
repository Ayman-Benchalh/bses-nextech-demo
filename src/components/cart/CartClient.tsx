"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useNextechStore } from "@/store/useNextechStore";
import { useToast } from "@/components/ui/ToastProvider";
import { calculateCartSummary } from "@/lib/catalog-utils";
import { formatMad, getLocalizedText } from "@/lib/format";
import type { LocaleCode } from "@/types";

export function CartClient() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const { showToast } = useToast();

  const cart = useNextechStore((s) => s.cart);
  const products = useNextechStore((s) => s.products);
  const promotions = useNextechStore((s) => s.promotions);
  const appliedPromoCode = useNextechStore((s) => s.appliedPromoCode);
  const settings = useNextechStore((s) => s.settings);
  const updateCartQuantity = useNextechStore((s) => s.updateCartQuantity);
  const removeFromCart = useNextechStore((s) => s.removeFromCart);
  const applyPromoCode = useNextechStore((s) => s.applyPromoCode);

  const [promoInput, setPromoInput] = useState(appliedPromoCode ?? "");

  const summary = useMemo(
    () =>
      calculateCartSummary(
        cart,
        products,
        promotions,
        appliedPromoCode,
        "standard",
        settings
      ),
    [cart, products, promotions, appliedPromoCode, settings]
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    if (!res.ok) {
      showToast(t("cart.promoInvalid"), "error");
    } else if (promoInput.trim()) {
      showToast(t("cart.promoApplied", { code: promoInput.trim().toUpperCase() }), "success");
    }
  };

  if (summary.validItems.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2A3447] bg-[#121826] text-[#65D9F5]">
          <ShoppingBag className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl sm:text-3xl font-extrabold text-[#F5F7FB]">
          {t("cart.emptyTitle")}
        </h1>
        <p className="mt-2 text-sm text-[#A6B1C3]">{t("cart.emptyDesc")}</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-[#397BFF] px-5 text-sm font-semibold text-white hover:bg-[#397BFF]/90"
        >
          {t("cart.continueShopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F7FB]">
        {t("cart.title")}
      </h1>

      {summary.removedCount > 0 && (
        <div className="rounded-xl border border-[#F0B95B]/40 bg-[#F0B95B]/10 p-3 text-xs sm:text-sm text-[#F0B95B]">
          {t("cart.removedNotice")}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Line Items */}
        <div className="lg:col-span-8 space-y-4">
          {summary.validItems.map(({ item, product, variant, unitPriceMad, lineTotalMad, maxAvailable }) => {
            const name = getLocalizedText(product.name, locale);
            return (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-[#2A3447] bg-[#121826] p-4"
              >
                <Link
                  href={`/product/${product.slug}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#2A3447] bg-[#0B0F19]"
                >
                  <Image
                    src={product.images[0] ?? "/images/products/aetheris-x1-titanium-pro.webp"}
                    alt={getLocalizedText(product.alt, locale)}
                    fill
                    sizes="96px"
                    className="object-contain p-2"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <Link href={`/product/${product.slug}`}>
                    <h2 className="text-base font-bold text-[#F5F7FB] hover:text-[#65D9F5] truncate">
                      {name}
                    </h2>
                  </Link>
                  <p className="text-xs text-[#A6B1C3]">
                    {getLocalizedText(variant.name, locale)} ·{" "}
                    <span className="font-mono-tech">{variant.sku}</span>
                  </p>
                  <p className="text-sm font-semibold text-[#65D9F5]">
                    {formatMad(unitPriceMad, locale)}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="flex items-center rounded-xl border border-[#2A3447] bg-[#0B0F19] p-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateCartQuantity(item.productId, item.variantId, item.quantity - 1)
                      }
                      aria-label="Decrease quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A6B1C3] hover:bg-[#1B2434] hover:text-[#F5F7FB]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center font-mono-tech text-sm font-bold text-[#F5F7FB]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= maxAvailable}
                      onClick={() =>
                        updateCartQuantity(item.productId, item.variantId, item.quantity + 1)
                      }
                      aria-label="Increase quantity"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A6B1C3] hover:bg-[#1B2434] hover:text-[#F5F7FB] disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="min-w-[90px] text-end text-sm sm:text-base font-extrabold text-[#F5F7FB]">
                    {formatMad(lineTotalMad, locale)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.variantId)}
                    aria-label={`${t("common.remove")} ${name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[#A6B1C3] hover:bg-[#F16C7C]/15 hover:text-[#F16C7C]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Panel */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-[#2A3447] bg-[#121826] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#F5F7FB]">{t("checkout.orderSummary")}</h2>

            <form onSubmit={handleApplyPromo} className="space-y-2">
              <label className="text-xs font-mono-tech uppercase tracking-wider text-[#A6B1C3]">
                {t("cart.promoLabel")}
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A6B1C3]" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={t("cart.promoPlaceholder")}
                    className="min-h-[42px] w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] ps-9 pe-3 text-xs sm:text-sm text-[#F5F7FB] placeholder:text-[#A6B1C3] focus:border-[#397BFF] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[42px] rounded-xl border border-[#397BFF] bg-[#397BFF]/15 px-4 text-xs font-semibold text-[#65D9F5] hover:bg-[#397BFF]/25"
                >
                  {t("cart.applyPromo")}
                </button>
              </div>
            </form>

            <div className="space-y-2.5 border-t border-[#2A3447] pt-4 text-sm">
              <div className="flex justify-between text-[#A6B1C3]">
                <span>{t("cart.subtotal")}</span>
                <span className="font-mono-tech text-[#F5F7FB]">
                  {formatMad(summary.subtotalMad, locale)}
                </span>
              </div>
              {summary.discountMad > 0 && (
                <div className="flex justify-between text-[#32C48D]">
                  <span>{t("cart.discount")}</span>
                  <span className="font-mono-tech">-{formatMad(summary.discountMad, locale)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#A6B1C3]">
                <span>{t("cart.shipping")}</span>
                <span className="font-mono-tech text-[#F5F7FB]">
                  {summary.shippingMad === 0
                    ? t("cart.freeShipping")
                    : formatMad(summary.shippingMad, locale)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#2A3447] pt-3 text-base font-extrabold text-[#F5F7FB]">
                <span>{t("cart.total")}</span>
                <span className="text-[#65D9F5]">{formatMad(summary.totalMad, locale)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#397BFF] px-5 text-sm font-semibold text-white hover:bg-[#397BFF]/90 transition-colors"
            >
              <span>{t("cart.checkoutCta")}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
