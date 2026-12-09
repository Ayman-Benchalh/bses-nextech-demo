import type { LocaleCode, LocalizedText } from "@/types";

export function formatMad(amount: number, locale: LocaleCode = "fr"): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat(
    locale === "ar" ? "ar-MA" : locale === "en" ? "en-US" : "fr-MA",
    {
      maximumFractionDigits: 0,
    }
  ).format(rounded);

  if (locale === "ar") {
    return `${formatted} د.م.`;
  }
  return `${formatted} MAD`;
}

export function getLocalizedText(
  text: LocalizedText | string | undefined,
  locale: LocaleCode
): string {
  if (!text) return "";
  if (typeof text === "string") return text;
  return text[locale] || text.fr || text.en || text.ar || "";
}

export function calculateDiscountPercent(
  priceMad: number,
  previousPriceMad?: number
): number {
  if (!previousPriceMad || previousPriceMad <= priceMad || previousPriceMad <= 0) {
    return 0;
  }
  return Math.round(((previousPriceMad - priceMad) / previousPriceMad) * 100);
}

export function formatDate(isoDate: string, locale: LocaleCode = "fr"): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat(
      locale === "ar" ? "ar-MA" : locale === "en" ? "en-US" : "fr-MA",
      {
        year: "numeric",
        month: "short",
        day: "numeric",
      }
    ).format(date);
  } catch {
    return isoDate;
  }
}
