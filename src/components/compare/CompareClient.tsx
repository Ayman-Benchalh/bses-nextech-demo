"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, ShoppingBag, Trash2, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useNextechStore } from "@/store/useNextechStore";
import { useToast } from "@/components/ui/ToastProvider";
import { formatMad, getLocalizedText } from "@/lib/format";
import { getProductEffectiveAvailability } from "@/lib/catalog-utils";
import type { LocaleCode } from "@/types";

export function CompareClient() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const { showToast } = useToast();

  const products = useNextechStore((s) => s.products);
  const compareIds = useNextechStore((s) => s.compareIds);
  const removeFromCompare = useNextechStore((s) => s.removeFromCompare);
  const clearCompare = useNextechStore((s) => s.clearCompare);
  const addToCart = useNextechStore((s) => s.addToCart);

  const [highlightDiffs, setHighlightDiffs] = useState(true);

  const comparedProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [compareIds, products]
  );

  const isCrossCategory = useMemo(() => {
    const cats = new Set(comparedProducts.map((p) => p.category));
    return cats.size > 1;
  }, [comparedProducts]);

  const allSpecRows = useMemo(() => {
    const map = new Map<string, { key: string; label: string }>();
    for (const product of comparedProducts) {
      for (const spec of product.specs) {
        if (!map.has(spec.key)) {
          map.set(spec.key, {
            key: spec.key,
            label: getLocalizedText(spec.label, locale),
          });
        }
      }
    }
    return Array.from(map.values());
  }, [comparedProducts, locale]);

  if (comparedProducts.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5F7FB]">
          {t("compare.emptyTitle")}
        </h1>
        <p className="mt-2 text-sm text-[#A6B1C3]">{t("compare.emptyDesc")}</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-[#397BFF] px-5 text-sm font-semibold text-white hover:bg-[#397BFF]/90"
        >
          {t("compare.browseCatalog")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F7FB]">
            {t("compare.title")}
          </h1>
          <p className="mt-1 text-sm text-[#A6B1C3]">{t("compare.subtitle")}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 rounded-xl border border-[#2A3447] bg-[#121826] px-3.5 py-2 text-xs font-medium text-[#F5F7FB] cursor-pointer">
            <input
              type="checkbox"
              checked={highlightDiffs}
              onChange={(e) => setHighlightDiffs(e.target.checked)}
              className="h-4 w-4 accent-[#397BFF]"
            />
            <span>{t("compare.highlightDiffs")}</span>
          </label>
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#F16C7C]/40 bg-[#F16C7C]/10 px-3.5 text-xs font-semibold text-[#F16C7C] hover:bg-[#F16C7C]/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t("compare.clearAll")}</span>
          </button>
        </div>
      </div>

      {isCrossCategory && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#F0B95B]/40 bg-[#F0B95B]/10 p-4 text-xs sm:text-sm text-[#F0B95B]">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{t("compare.crossCategoryWarning")}</span>
        </div>
      )}

      {/* Responsive Comparison Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#2A3447] bg-[#121826]">
        <table className="w-full min-w-[640px] border-collapse text-start">
          <thead>
            <tr className="border-b border-[#2A3447]">
              <th className="w-44 p-4 text-start text-xs font-mono-tech uppercase tracking-wider text-[#A6B1C3] align-top">
                {t("compare.specLabel")}
              </th>
              {comparedProducts.map((product) => {
                const name = getLocalizedText(product.name, locale);
                const availability = getProductEffectiveAvailability(product);
                return (
                  <th key={product.id} className="p-4 text-start align-top min-w-[200px]">
                    <div className="relative rounded-xl border border-[#2A3447] bg-[#0B0F19] p-3 space-y-3">
                      <button
                        type="button"
                        onClick={() => removeFromCompare(product.id)}
                        aria-label={`${t("common.remove")} ${name}`}
                        className="absolute top-2 end-2 flex h-7 w-7 items-center justify-center rounded-lg bg-[#121826] text-[#A6B1C3] hover:text-[#F16C7C]"
                      >
                        <X className="h-4 w-4" />
                      </button>

                      <Link href={`/product/${product.slug}`} className="block">
                        <div className="relative mx-auto h-28 w-28">
                          <Image
                            src={product.images[0] ?? "/images/products/aetheris-x1-titanium-pro.webp"}
                            alt={getLocalizedText(product.alt, locale)}
                            fill
                            sizes="112px"
                            className="object-contain"
                          />
                        </div>
                        <p className="mt-2 text-sm font-bold text-[#F5F7FB] line-clamp-2 hover:text-[#65D9F5]">
                          {name}
                        </p>
                      </Link>

                      <p className="text-base font-extrabold text-[#65D9F5]">
                        {formatMad(product.priceMad, locale)}
                      </p>

                      <button
                        type="button"
                        disabled={availability === "out_of_stock"}
                        onClick={() => {
                          const v = product.variants.find((x) => x.stock > 0) ?? product.variants[0];
                          const res = addToCart(product.id, v?.id, 1);
                          if (res.ok) showToast(`${t("common.addedToCart")}: ${name}`, "success");
                        }}
                        className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#397BFF] px-3 text-xs font-semibold text-white hover:bg-[#397BFF]/90 disabled:opacity-40"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>{t("common.addToCart")}</span>
                      </button>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2A3447] text-sm">
            <tr>
              <td className="p-4 text-xs font-semibold text-[#A6B1C3]">{t("compare.brandLabel")}</td>
              {comparedProducts.map((p) => (
                <td key={p.id} className="p-4 font-mono-tech text-[#F5F7FB]">
                  {p.brand}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 text-xs font-semibold text-[#A6B1C3]">{t("compare.categoryLabel")}</td>
              {comparedProducts.map((p) => (
                <td key={p.id} className="p-4 capitalize text-[#F5F7FB]">
                  {p.category}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 text-xs font-semibold text-[#A6B1C3]">{t("compare.ratingLabel")}</td>
              {comparedProducts.map((p) => (
                <td key={p.id} className="p-4 font-mono-tech text-[#F0B95B]">
                  ★ {p.rating.toFixed(1)} ({p.reviewCount})
                </td>
              ))}
            </tr>
            {allSpecRows.map((row) => {
              const values = comparedProducts.map((p) => {
                const match = p.specs.find((s) => s.key === row.key);
                return match ? getLocalizedText(match.value, locale) : "—";
              });
              const uniqueNonEmpty = new Set(values);
              const isDifferent = uniqueNonEmpty.size > 1;
              return (
                <tr
                  key={row.key}
                  className={
                    highlightDiffs && isDifferent ? "bg-[#397BFF]/8" : undefined
                  }
                >
                  <td className="p-4 text-xs font-semibold text-[#A6B1C3]">
                    <span className="flex items-center gap-2">
                      {row.label}
                      {highlightDiffs && isDifferent && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#65D9F5]" />
                      )}
                    </span>
                  </td>
                  {values.map((val, idx) => (
                    <td
                      key={`${row.key}-${idx}`}
                      className={`p-4 font-mono-tech text-xs sm:text-sm ${
                        highlightDiffs && isDifferent ? "text-[#65D9F5] font-semibold" : "text-[#F5F7FB]"
                      }`}
                    >
                      {val}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
