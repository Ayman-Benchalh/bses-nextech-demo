import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "ar", "en"],
  defaultLocale: "fr",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];

export const LOCALE_LABELS: Record<Locale, { label: string; native: string; dir: "ltr" | "rtl" }> = {
  fr: { label: "FR", native: "Français", dir: "ltr" },
  ar: { label: "AR", native: "العربية", dir: "rtl" },
  en: { label: "EN", native: "English", dir: "ltr" },
};
