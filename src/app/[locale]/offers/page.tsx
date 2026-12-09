"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Copy, Tag } from "lucide-react";
import { useNextechStore } from "@/store/useNextechStore";
import { ProductCard } from "@/components/product/ProductCard";
import { formatMad, getLocalizedText } from "@/lib/format";
import type { LocaleCode } from "@/types";

export default function OffersPage() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;

  const products = useNextechStore((s) => s.products);
  const promotions = useNextechStore((s) => s.promotions);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const promoProducts = useMemo(
    () => products.filter((p) => p.isPromo || (p.previousPriceMad && p.previousPriceMad > p.priceMad)),
    [products]
  );

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      setCopiedCode(code);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-12">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7FB]">
          {t("offers.title")}
        </h1>
        <p className="text-sm sm:text-base text-[#A6B1C3]">{t("offers.subtitle")}</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#F5F7FB]">{t("offers.activeCoupons")}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {promotions
            .filter((p) => p.active)
            .map((promo) => (
              <div
                key={promo.id}
                className="flex flex-col justify-between rounded-2xl border border-[#397BFF]/40 bg-[#121826] p-5 space-y-4"
              >
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 rounded-lg bg-[#397BFF]/15 px-3 py-1 font-mono-tech text-sm font-bold text-[#65D9F5]">
                    <Tag className="h-3.5 w-3.5" />
                    <span>{promo.code}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#F5F7FB]">
                    {getLocalizedText(promo.title, locale)}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A6B1C3]">
                    {getLocalizedText(promo.description, locale)}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-[#2A3447] pt-3">
                  <span className="text-xs text-[#A6B1C3]">
                    {t("offers.minOrder", { amount: formatMad(promo.minOrderMad, locale) })}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyCode(promo.code)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A3447] bg-[#0B0F19] px-3 py-1.5 text-xs font-semibold text-[#F5F7FB] hover:border-[#397BFF]"
                  >
                    {copiedCode === promo.code ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#32C48D]" />
                        <span>{t("offers.copied")}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{t("offers.copyCode")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-extrabold text-[#F5F7FB]">{t("offers.promoProducts")}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {promoProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
