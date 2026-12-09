"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  BatteryCharging,
  Cable,
  CheckCircle2,
  Gamepad2,
  GitCompareArrows,
  HardDrive,
  Headphones,
  Laptop,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Truck,
  Watch,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useNextechStore } from "@/store/useNextechStore";
import { ProductCard } from "@/components/product/ProductCard";
import { formatMad, getLocalizedText } from "@/lib/format";
import type { LocaleCode } from "@/types";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Smartphone,
  Laptop,
  Tablet,
  Headphones,
  Watch,
  Gamepad2,
  Monitor,
  HardDrive,
  BatteryCharging,
  Cable,
};

export function HomeClient() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;

  const products = useNextechStore((s) => s.products);
  const categories = useNextechStore((s) => s.categories);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSaved, setNewsletterSaved] = useState(false);

  const trending = useMemo(
    () => [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 4),
    [products]
  );

  const newArrivals = useMemo(
    () => products.filter((p) => p.isNew).slice(0, 4),
    [products]
  );

  const audioProducts = useMemo(
    () => products.filter((p) => p.category === "headphones").slice(0, 4),
    [products]
  );

  const smartphoneProducts = useMemo(
    () => products.filter((p) => p.category === "smartphones").slice(0, 4),
    [products]
  );

  const laptopProducts = useMemo(
    () => products.filter((p) => p.category === "laptops").slice(0, 4),
    [products]
  );

  const gamingProducts = useMemo(
    () => products.filter((p) => p.category === "gaming").slice(0, 4),
    [products]
  );

  const popularProducts = useMemo(
    () => [...products].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4),
    [products]
  );

  const comparePreview = useMemo(
    () => products.filter((p) => p.category === "smartphones").slice(0, 3),
    [products]
  );

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSaved(true);
    setNewsletterEmail("");
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#2A3447] bg-[#0B0F19]">
        <div className="pointer-events-none absolute inset-0 bg-blueprint-grid opacity-70" />
        <div className="pointer-events-none absolute inset-0 bg-hero-glow" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#397BFF]/40 bg-[#397BFF]/10 px-3.5 py-1.5 text-xs font-mono-tech uppercase tracking-wider text-[#65D9F5]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t("home.heroEyebrow")}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight leading-[1.1] text-[#F5F7FB]">
                {t("home.heroTitle")}
              </h1>

              <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#A6B1C3]">
                {t("home.heroSubtitle")}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#397BFF] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_32px_-6px_rgba(57,123,255,0.55)] hover:bg-[#397BFF]/90 transition-all"
                >
                  <span>{t("home.heroCtaPrimary")}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
                <Link
                  href="/admin-demo"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#2A3447] bg-[#121826] px-5 py-3 text-sm font-semibold text-[#F5F7FB] hover:border-[#9D87FF]/70 hover:bg-[#1B2434] transition-colors"
                >
                  <ShieldCheck className="h-4 w-4 text-[#9D87FF]" />
                  <span>{t("home.heroCtaSecondary")}</span>
                </Link>
                <Link
                  href="/compare"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#2A3447] bg-transparent px-4 py-3 text-sm font-medium text-[#A6B1C3] hover:text-[#65D9F5] hover:border-[#65D9F5]/40 transition-colors"
                >
                  <GitCompareArrows className="h-4 w-4" />
                  <span>{t("home.heroCtaCompare")}</span>
                </Link>
              </div>

              {/* Key Metrics Strip */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#2A3447]/80 max-w-lg">
                <div>
                  <p className="text-base sm:text-lg font-extrabold text-[#F5F7FB]">
                    {products.length}+
                  </p>
                  <p className="text-xs text-[#A6B1C3]">{t("home.heroMetricProducts")}</p>
                </div>
                <div>
                  <p className="text-base sm:text-lg font-extrabold text-[#65D9F5]">24-48h</p>
                  <p className="text-xs text-[#A6B1C3]">{t("home.heroMetricDelivery")}</p>
                </div>
                <div>
                  <p className="text-base sm:text-lg font-extrabold text-[#9D87FF]">24m</p>
                  <p className="text-xs text-[#A6B1C3]">{t("home.heroMetricWarranty")}</p>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-[#2A3447] bg-[#121826] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)]">
                <Image
                  src="/images/hero/hero-flagship.webp"
                  alt="NEXTECH Flagship Consumer Electronics Ecosystem"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F19]/60 via-transparent to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED COLLECTIONS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F5F7FB]">
              {t("home.featuredCollectionsTitle")}
            </h2>
            <p className="mt-1.5 text-sm text-[#A6B1C3]">
              {t("home.featuredCollectionsSubtitle")}
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#65D9F5] hover:underline shrink-0"
          >
            <span>{t("common.viewAll")}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.icon] ?? Smartphone;
            const count = products.filter((p) => p.category === cat.slug).length;
            return (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#2A3447] bg-[#121826] p-4 transition-all hover:border-[#397BFF]/70 hover:bg-[#1B2434]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2A3447] bg-[#0B0F19] text-[#65D9F5] group-hover:border-[#397BFF]/50 group-hover:text-[#397BFF] transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-mono-tech text-[#A6B1C3]">{count}</span>
                </div>
                <div className="mt-4">
                  <h3 className="text-sm font-bold text-[#F5F7FB] group-hover:text-[#65D9F5] transition-colors truncate">
                    {getLocalizedText(cat.name, locale)}
                  </h3>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. TRENDING DEVICES */}
      <ProductShowcaseSection
        title={t("home.trendingTitle")}
        subtitle={t("home.trendingSubtitle")}
        href="/shop?sort=popularity"
        viewAllLabel={t("common.viewAll")}
        products={trending}
      />

      {/* 4. PROMO ECOSYSTEM BANNER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#2A3447] bg-[#121826]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="p-6 sm:p-10 lg:col-span-6 space-y-4">
              <span className="inline-block rounded-full border border-[#9D87FF]/40 bg-[#9D87FF]/15 px-3 py-1 text-xs font-mono-tech uppercase tracking-wider text-[#9D87FF]">
                {t("home.promoBannerEyebrow")}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F5F7FB]">
                {t("home.promoBannerTitle")}
              </h2>
              <p className="text-sm sm:text-base text-[#A6B1C3]">
                {t("home.promoBannerDesc")}
              </p>
              <div className="pt-2">
                <Link
                  href="/offers"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#9D87FF] px-5 py-2.5 text-sm font-bold text-[#0B0F19] hover:bg-[#9D87FF]/90 transition-colors"
                >
                  <span>{t("home.promoBannerCta")}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Link>
              </div>
            </div>
            <div className="relative aspect-[16/10] lg:aspect-auto lg:h-full min-h-[240px] lg:col-span-6">
              <Image
                src="/images/hero/promo-ecosystem.webp"
                alt="NEXTECH Pro Hardware Ecosystem"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. NEW ARRIVALS */}
      <ProductShowcaseSection
        title={t("home.newArrivalsTitle")}
        subtitle={t("home.newArrivalsSubtitle")}
        href="/shop?sort=newest"
        viewAllLabel={t("common.viewAll")}
        products={newArrivals}
      />

      {/* 6. SMARTPHONES SECTION */}
      <ProductShowcaseSection
        title={t("home.smartphonesTitle")}
        href="/category/smartphones"
        viewAllLabel={t("common.viewAll")}
        products={smartphoneProducts}
      />

      {/* 7. LAPTOPS SECTION */}
      <ProductShowcaseSection
        title={t("home.laptopsTitle")}
        href="/category/laptops"
        viewAllLabel={t("common.viewAll")}
        products={laptopProducts}
      />

      {/* 8. PREMIUM AUDIO SECTION */}
      <ProductShowcaseSection
        title={t("home.audioSectionTitle")}
        subtitle={t("home.audioSectionSubtitle")}
        href="/category/headphones"
        viewAllLabel={t("common.viewAll")}
        products={audioProducts}
      />

      {/* 9. GAMING ACCESSORIES */}
      <ProductShowcaseSection
        title={t("home.gamingTitle")}
        href="/category/gaming"
        viewAllLabel={t("common.viewAll")}
        products={gamingProducts}
      />

      {/* 10. TECHNOLOGY COMPARISON SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#2A3447] bg-[#121826] p-6 sm:p-10 bg-dot-matrix">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F5F7FB]">
                {t("home.compareShowcaseTitle")}
              </h2>
              <p className="mt-1.5 text-sm text-[#A6B1C3]">
                {t("home.compareShowcaseSubtitle")}
              </p>
            </div>
            <Link
              href="/compare"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#397BFF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#397BFF]/90 transition-colors shrink-0"
            >
              <GitCompareArrows className="h-4 w-4" />
              <span>{t("home.compareShowcaseCta")}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {comparePreview.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[#2A3447] bg-[#0B0F19]/90 p-4 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#2A3447] bg-[#121826]">
                    <Image
                      src={item.images[0] ?? "/images/products/aetheris-x1-titanium-pro.webp"}
                      alt={getLocalizedText(item.alt, locale)}
                      fill
                      sizes="56px"
                      className="object-contain p-1.5"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-mono-tech text-[#65D9F5]">{item.brand}</p>
                    <p className="truncate text-sm font-bold text-[#F5F7FB]">
                      {getLocalizedText(item.name, locale)}
                    </p>
                    <p className="text-xs font-bold text-[#32C48D]">
                      {formatMad(item.priceMad, locale)}
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 border-t border-[#2A3447] pt-3 text-xs">
                  {item.specs.slice(0, 3).map((spec) => (
                    <div key={spec.key} className="flex items-center justify-between gap-2">
                      <span className="text-[#A6B1C3]">
                        {getLocalizedText(spec.label, locale)}
                      </span>
                      <span className="font-mono-tech text-[#F5F7FB]">
                        {getLocalizedText(spec.value, locale)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. POPULAR PRODUCTS */}
      <ProductShowcaseSection
        title={t("home.popularTitle")}
        href="/shop?sort=popularity"
        viewAllLabel={t("common.viewAll")}
        products={popularProducts}
      />

      {/* 12. SERVICE INFORMATION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F5F7FB] mb-8">
          {t("home.servicesTitle")}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Truck, title: t("home.service1Title"), desc: t("home.service1Desc") },
            { icon: ShieldCheck, title: t("home.service2Title"), desc: t("home.service2Desc") },
            { icon: CheckCircle2, title: t("home.service3Title"), desc: t("home.service3Desc") },
            { icon: Sparkles, title: t("home.service4Title"), desc: t("home.service4Desc") },
          ].map((svc, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#2A3447] bg-[#121826] p-5 space-y-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#397BFF]/15 text-[#65D9F5]">
                <svc.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#F5F7FB]">{svc.title}</h3>
              <p className="text-xs sm:text-sm leading-relaxed text-[#A6B1C3]">{svc.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 13. NEWSLETTER DEMO & BSES COMMERCIAL CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-3xl border border-[#2A3447] bg-[#121826] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div>
            <h2 className="text-xl font-extrabold text-[#F5F7FB]">
              {t("home.newsletterTitle")}
            </h2>
            <p className="mt-2 text-sm text-[#A6B1C3]">{t("home.newsletterSubtitle")}</p>
          </div>
          <form onSubmit={handleNewsletter} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder={t("home.newsletterPlaceholder")}
                className="min-h-[44px] flex-1 rounded-xl border border-[#2A3447] bg-[#0B0F19] px-4 text-sm text-[#F5F7FB] placeholder:text-[#A6B1C3] focus:border-[#397BFF] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-[#397BFF] px-5 text-sm font-semibold text-white hover:bg-[#397BFF]/90 transition-colors shrink-0"
              >
                {t("home.newsletterCta")}
              </button>
            </div>
            {newsletterSaved && (
              <p className="text-xs text-[#32C48D]">{t("home.newsletterSuccess")}</p>
            )}
          </form>
        </div>

        <div className="lg:col-span-7 rounded-3xl border border-[#397BFF]/40 bg-gradient-to-br from-[#121826] via-[#1B2434] to-[#121826] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <span className="inline-block text-xs font-mono-tech uppercase tracking-wider text-[#65D9F5]">
              {t("home.bsesCtaEyebrow")}
            </span>
            <h2 className="text-2xl font-extrabold text-[#F5F7FB]">
              {t("home.bsesCtaTitle")}
            </h2>
            <p className="text-sm leading-relaxed text-[#A6B1C3]">
              {t("home.bsesCtaDesc")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#397BFF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#397BFF]/90 transition-colors"
            >
              <span>{t("home.bsesCtaButton")}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
            <Link
              href="/admin-demo"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#2A3447] bg-[#0B0F19] px-5 py-2.5 text-sm font-semibold text-[#F5F7FB] hover:border-[#9D87FF]/60 transition-colors"
            >
              <span>{t("home.bsesCtaAdmin")}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProductShowcaseSection({
  title,
  subtitle,
  href,
  viewAllLabel,
  products,
}: {
  title: string;
  subtitle?: string;
  href: string;
  viewAllLabel: string;
  products: ReturnType<typeof useNextechStore.getState>["products"];
}) {
  if (products.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F5F7FB]">
            {title}
          </h2>
          {subtitle && <p className="mt-1.5 text-sm text-[#A6B1C3]">{subtitle}</p>}
        </div>
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#65D9F5] hover:underline shrink-0"
        >
          <span>{viewAllLabel}</span>
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
