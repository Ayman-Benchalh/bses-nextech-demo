"use client";

import React, { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, PackageSearch, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useNextechStore } from "@/store/useNextechStore";
import { formatMad, getLocalizedText } from "@/lib/format";
import type { LocaleCode } from "@/types";

function OrderSuccessInner() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref");

  const orders = useNextechStore((s) => s.orders);
  const order = useMemo(
    () => (ref ? orders.find((o) => o.reference === ref) : orders[0]),
    [orders, ref]
  );

  if (!order) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-[#F5F7FB]">
          {t("orderSuccess.noOrderTitle")}
        </h1>
        <p className="mt-2 text-sm text-[#A6B1C3]">{t("orderSuccess.noOrderDesc")}</p>
        <Link
          href="/shop"
          className="mt-6 rounded-xl bg-[#397BFF] px-5 py-3 text-sm font-semibold text-white"
        >
          {t("nav.shop")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
      <div className="rounded-3xl border border-[#32C48D]/40 bg-[#121826] p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#32C48D]/15 text-[#32C48D]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5F7FB]">
          {t("orderSuccess.title")}
        </h1>
        <p className="text-sm text-[#A6B1C3]">{t("orderSuccess.subtitle")}</p>
        <div className="inline-flex items-center gap-2 rounded-xl border border-[#2A3447] bg-[#0B0F19] px-4 py-2 font-mono-tech text-sm text-[#65D9F5]">
          <span>{t("orderSuccess.reference")}:</span>
          <strong data-testid="order-reference">{order.reference}</strong>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2A3447] bg-[#121826] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2A3447] pb-3 text-sm">
          <span className="text-[#A6B1C3]">{order.customer.fullName} · {order.customer.city}</span>
          <span className="font-extrabold text-[#65D9F5]">{formatMad(order.totalMad, locale)}</span>
        </div>
        <div className="divide-y divide-[#2A3447]">
          {order.items.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="flex justify-between py-2.5 text-sm">
              <span className="text-[#F5F7FB]">
                {getLocalizedText(item.productName, locale)} × {item.quantity}
              </span>
              <span className="font-mono-tech text-[#A6B1C3]">
                {formatMad(item.unitPriceMad * item.quantity, locale)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href={`/track-order?ref=${encodeURIComponent(order.reference)}`}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#397BFF] px-5 text-sm font-semibold text-white"
        >
          <PackageSearch className="h-4 w-4" />
          <span>{t("orderSuccess.trackCta")}</span>
        </Link>
        <Link
          href="/admin-demo"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#9D87FF]/40 bg-[#9D87FF]/10 px-5 text-sm font-semibold text-[#F5F7FB]"
        >
          <ShieldCheck className="h-4 w-4 text-[#9D87FF]" />
          <span>{t("orderSuccess.adminCta")}</span>
        </Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-[#A6B1C3]">Loading...</div>}>
      <OrderSuccessInner />
    </Suspense>
  );
}
