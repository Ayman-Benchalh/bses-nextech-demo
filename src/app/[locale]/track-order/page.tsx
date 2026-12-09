"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { PackageSearch, Search } from "lucide-react";
import { useNextechStore } from "@/store/useNextechStore";
import { formatDate, formatMad, getLocalizedText } from "@/lib/format";
import type { LocaleCode } from "@/types";

function TrackOrderInner() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const searchParams = useSearchParams();
  const orders = useNextechStore((s) => s.orders);

  const [refQuery, setRefQuery] = useState(searchParams.get("ref") ?? "NT-2026-1001");

  const matchedOrder = useMemo(() => {
    const clean = refQuery.trim().toUpperCase();
    if (!clean) return null;
    return orders.find((o) => o.reference.toUpperCase() === clean) ?? null;
  }, [orders, refQuery]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F7FB]">
          {t("trackOrder.title")}
        </h1>
        <p className="text-sm text-[#A6B1C3]">{t("trackOrder.subtitle")}</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 rounded-2xl border border-[#2A3447] bg-[#121826] p-4">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A6B1C3]" />
          <input
            type="text"
            value={refQuery}
            onChange={(e) => setRefQuery(e.target.value)}
            placeholder={t("trackOrder.placeholder")}
            className="min-h-[44px] w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] ps-10 pe-4 font-mono-tech text-sm text-[#F5F7FB] focus:border-[#397BFF] focus:outline-none"
          />
        </div>
      </div>

      {matchedOrder ? (
        <div className="rounded-2xl border border-[#397BFF]/40 bg-[#121826] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A3447] pb-4">
            <div>
              <p className="font-mono-tech text-lg font-bold text-[#65D9F5]">
                {matchedOrder.reference}
              </p>
              <p className="text-xs text-[#A6B1C3]">
                {formatDate(matchedOrder.createdAt, locale)} · {matchedOrder.customer.city}
              </p>
            </div>
            <span className="rounded-full bg-[#397BFF]/20 px-3 py-1 text-xs font-mono-tech uppercase text-[#65D9F5]">
              {matchedOrder.status}
            </span>
          </div>

          <div className="divide-y divide-[#2A3447]">
            {matchedOrder.items.map((item) => (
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

          <div className="flex justify-between border-t border-[#2A3447] pt-3 text-base font-extrabold text-[#F5F7FB]">
            <span>{t("cart.total")}</span>
            <span className="text-[#32C48D]">{formatMad(matchedOrder.totalMad, locale)}</span>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#2A3447] bg-[#121826] p-8 text-center text-sm text-[#A6B1C3]">
          <PackageSearch className="mx-auto h-8 w-8 text-[#A6B1C3] mb-2" />
          {t("trackOrder.notFound")}
        </div>
      )}

      {/* Quick List of Recent Orders */}
      <div className="space-y-3">
        <h2 className="text-sm font-mono-tech uppercase tracking-wider text-[#A6B1C3]">
          {t("trackOrder.recentOrders")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {orders.slice(0, 6).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setRefQuery(o.reference)}
              className="flex items-center justify-between rounded-xl border border-[#2A3447] bg-[#121826] p-3.5 text-start hover:border-[#397BFF]/60 transition-colors"
            >
              <div>
                <p className="font-mono-tech text-sm font-bold text-[#F5F7FB]">{o.reference}</p>
                <p className="text-xs text-[#A6B1C3]">{o.customer.city}</p>
              </div>
              <span className="rounded-full bg-[#1B2434] px-2.5 py-1 text-[11px] font-mono-tech text-[#65D9F5]">
                {o.status}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-[#A6B1C3]">Loading...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}
