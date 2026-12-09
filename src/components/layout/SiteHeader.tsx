"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  ChevronDown,
  GitCompareArrows,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_LABELS, routing, type Locale } from "@/i18n/routing";
import { useNextechStore } from "@/store/useNextechStore";
import { formatMad, getLocalizedText } from "@/lib/format";
import { filterAndSortProducts } from "@/lib/catalog-utils";
import { LogoMark } from "./LogoMark";
import type { LocaleCode } from "@/types";

export function SiteHeader() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const pathname = usePathname();
  const router = useRouter();

  const hasHydrated = useNextechStore((s) => s.hasHydrated);
  const cart = useNextechStore((s) => s.cart);
  const wishlist = useNextechStore((s) => s.wishlist);
  const compareIds = useNextechStore((s) => s.compareIds);
  const categories = useNextechStore((s) => s.categories);
  const products = useNextechStore((s) => s.products);
  const settings = useNextechStore((s) => s.settings);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [prevPathname, setPrevPathname] = useState(pathname);

  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const categoriesRef = useRef<HTMLDivElement>(null);

  const cartCount = hasHydrated ? cart.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const wishlistCount = hasHydrated ? wishlist.length : 0;
  const compareCount = hasHydrated ? compareIds.length : 0;

  // Close mobile menu and dropdowns on route change without useEffect setState
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileMenuOpen(false);
    setCategoriesOpen(false);
    setSearchOpen(false);
  }

  // Body scroll lock & Escape handler for Mobile Drawer
  useEffect(() => {
    if (!mobileMenuOpen && !searchOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (searchOpen) {
          setSearchOpen(false);
        } else if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          menuTriggerRef.current?.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen, searchOpen]);

  // Focus search input when modal opens
  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 30);
    }
  }, [searchOpen]);

  // Close categories dropdown when clicking outside
  useEffect(() => {
    if (!categoriesOpen) return;
    const onClick = (e: MouseEvent) => {
      if (categoriesRef.current && !categoriesRef.current.contains(e.target as Node)) {
        setCategoriesOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [categoriesOpen]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return filterAndSortProducts(products, { query: searchQuery }, locale).slice(0, 8);
  }, [products, searchQuery, locale]);

  const switchLocale = (targetLocale: Locale) => {
    const nextPath = pathname === "/" ? "" : pathname;
    window.location.assign(`/${targetLocale}${nextPath}${window.location.search}`);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <>
      {settings.demoBannerVisible && (
        <div className="border-b border-[#2A3447] bg-[#121826] px-3 py-1.5 text-center text-[11px] sm:text-xs text-[#A6B1C3]">
          <span className="inline-flex items-center gap-2 max-w-full truncate">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#32C48D] shrink-0" />
            <span className="truncate">{t("home.announcement")}</span>
          </span>
        </div>
      )}

      <header className="sticky top-0 z-50 border-b border-[#2A3447] bg-[#0B0F19]/92 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          {/* Logo */}
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-none"
            >
              <LogoMark className="h-8 w-8 shrink-0" />
              <div className="flex flex-col leading-none">
                <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#F5F7FB]">
                  {t("common.brand")}
                </span>
                <span className="hidden sm:inline-block text-[10px] font-mono-tech uppercase tracking-widest text-[#65D9F5]">
                  {t("common.portfolioBadge")}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1 text-sm font-medium text-[#A6B1C3]"
          >
            <Link
              href="/shop"
              className="rounded-lg px-3 py-2 hover:bg-[#121826] hover:text-[#F5F7FB] transition-colors"
            >
              {t("nav.shop")}
            </Link>

            <div className="relative" ref={categoriesRef}>
              <button
                type="button"
                onClick={() => setCategoriesOpen((v) => !v)}
                aria-expanded={categoriesOpen}
                className="flex items-center gap-1 rounded-lg px-3 py-2 hover:bg-[#121826] hover:text-[#F5F7FB] transition-colors"
              >
                <span>{t("nav.categories")}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${categoriesOpen ? "rotate-180" : ""}`}
                />
              </button>

              {categoriesOpen && (
                <div className="absolute start-0 top-full mt-2 w-80 rounded-2xl border border-[#2A3447] bg-[#121826] p-2 shadow-2xl">
                  <div className="grid grid-cols-1 gap-0.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        onClick={() => setCategoriesOpen(false)}
                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-[#F5F7FB] hover:bg-[#1B2434] transition-colors"
                      >
                        <span>{getLocalizedText(cat.name, locale)}</span>
                        <span className="text-xs text-[#65D9F5] font-mono-tech">→</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/offers"
              className="rounded-lg px-3 py-2 hover:bg-[#121826] hover:text-[#F5F7FB] transition-colors"
            >
              {t("nav.deals")}
            </Link>

            <Link
              href="/compare"
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 hover:bg-[#121826] hover:text-[#F5F7FB] transition-colors"
            >
              <span>{t("nav.compare")}</span>
              {compareCount > 0 && (
                <span className="rounded-full bg-[#397BFF]/20 px-1.5 py-0.5 text-[11px] font-mono-tech text-[#65D9F5]">
                  {compareCount}
                </span>
              )}
            </Link>
          </nav>

          {/* Desktop Actions + Mobile Compact Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("common.searchPlaceholder")}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2A3447] bg-[#121826] text-[#A6B1C3] hover:border-[#397BFF]/60 hover:text-[#F5F7FB] transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Wishlist (Desktop) */}
            <Link
              href="/wishlist"
              aria-label={t("nav.wishlist")}
              className="relative hidden lg:flex h-10 w-10 items-center justify-center rounded-xl border border-[#2A3447] bg-[#121826] text-[#A6B1C3] hover:border-[#397BFF]/60 hover:text-[#F5F7FB] transition-colors"
            >
              <Heart className="h-4 w-4" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#9D87FF] px-1 text-[10px] font-bold text-[#0B0F19]">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              aria-label={t("nav.cart")}
              className="relative flex h-10 items-center gap-2 rounded-xl border border-[#2A3447] bg-[#121826] px-2.5 sm:px-3 text-[#F5F7FB] hover:border-[#397BFF]/60 transition-colors"
            >
              <ShoppingBag className="h-4 w-4 text-[#65D9F5]" />
              <span className="hidden sm:inline text-xs font-semibold">{t("nav.cart")}</span>
              <span
                data-testid="header-cart-count"
                className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#397BFF] px-1.5 text-[11px] font-bold text-white"
              >
                {cartCount}
              </span>
            </Link>

            {/* Language Switcher (Desktop) */}
            <div
              role="group"
              aria-label={t("nav.language")}
              className="hidden lg:flex items-center rounded-xl border border-[#2A3447] bg-[#121826] p-0.5"
            >
              {routing.locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => switchLocale(loc)}
                  aria-pressed={locale === loc}
                  className={`rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                    locale === loc
                      ? "bg-[#397BFF] text-white"
                      : "text-[#A6B1C3] hover:text-[#F5F7FB]"
                  }`}
                >
                  {LOCALE_LABELS[loc].label}
                </button>
              ))}
            </div>

            {/* Admin Demo Access (Desktop) */}
            <Link
              href="/admin-demo"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-xl border border-[#9D87FF]/40 bg-[#9D87FF]/10 px-3 py-2 text-xs font-semibold text-[#F5F7FB] hover:bg-[#9D87FF]/20 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#9D87FF]" />
              <span>{t("nav.adminDemo")}</span>
            </Link>

            {/* Mobile Menu Trigger */}
            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t("nav.menu")}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="flex lg:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#2A3447] bg-[#121826] text-[#F5F7FB] hover:border-[#397BFF]/60 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[70] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t("nav.menu")}
          id="mobile-nav-drawer"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => {
              setMobileMenuOpen(false);
              menuTriggerRef.current?.focus();
            }}
          />
          <div className="fixed inset-y-0 end-0 flex w-full max-w-[320px] flex-col border-s border-[#2A3447] bg-[#0B0F19] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#2A3447] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <LogoMark className="h-7 w-7" />
                <span className="font-bold text-[#F5F7FB]">{t("common.brand")}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  menuTriggerRef.current?.focus();
                }}
                aria-label={t("common.close")}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2A3447] bg-[#121826] text-[#F5F7FB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {/* Language Switcher */}
              <div>
                <p className="mb-2 text-xs font-mono-tech uppercase tracking-wider text-[#A6B1C3]">
                  {t("nav.language")}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {routing.locales.map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => switchLocale(loc)}
                      aria-pressed={locale === loc}
                      className={`min-h-[44px] rounded-xl border text-xs font-semibold transition-colors ${
                        locale === loc
                          ? "border-[#397BFF] bg-[#397BFF] text-white"
                          : "border-[#2A3447] bg-[#121826] text-[#A6B1C3]"
                      }`}
                    >
                      {LOCALE_LABELS[loc].native}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Links */}
              <nav className="space-y-1">
                <Link
                  href="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium text-[#F5F7FB] hover:bg-[#121826]"
                >
                  <span>{t("nav.shop")}</span>
                  <span className="text-[#65D9F5]">→</span>
                </Link>
                <Link
                  href="/offers"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium text-[#F5F7FB] hover:bg-[#121826]"
                >
                  <span>{t("nav.deals")}</span>
                  <span className="text-[#65D9F5]">→</span>
                </Link>
                <Link
                  href="/compare"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium text-[#F5F7FB] hover:bg-[#121826]"
                >
                  <span className="flex items-center gap-2">
                    <GitCompareArrows className="h-4 w-4 text-[#65D9F5]" />
                    {t("nav.compare")}
                  </span>
                  <span className="rounded-full bg-[#1B2434] px-2 py-0.5 text-xs font-mono-tech">
                    {compareCount}
                  </span>
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium text-[#F5F7FB] hover:bg-[#121826]"
                >
                  <span className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-[#9D87FF]" />
                    {t("nav.wishlist")}
                  </span>
                  <span className="rounded-full bg-[#1B2434] px-2 py-0.5 text-xs font-mono-tech">
                    {wishlistCount}
                  </span>
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium text-[#F5F7FB] hover:bg-[#121826]"
                >
                  <span>{t("nav.trackOrder")}</span>
                </Link>
                <Link
                  href="/admin-demo"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#9D87FF]/40 bg-[#9D87FF]/10 px-3 text-sm font-semibold text-[#F5F7FB]"
                >
                  <ShieldCheck className="h-4 w-4 text-[#9D87FF]" />
                  <span>{t("nav.adminDemo")}</span>
                </Link>
              </nav>

              {/* Categories */}
              <div>
                <p className="mb-2 text-xs font-mono-tech uppercase tracking-wider text-[#A6B1C3]">
                  {t("nav.categories")}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/category/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center rounded-xl border border-[#2A3447] bg-[#121826] px-3 text-xs font-medium text-[#F5F7FB] hover:border-[#397BFF]/60"
                    >
                      <span className="truncate">{getLocalizedText(cat.name, locale)}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-16 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label={t("common.searchPlaceholder")}
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-[#2A3447] bg-[#121826] shadow-2xl overflow-hidden">
            <form onSubmit={handleSearchSubmit} className="flex items-center border-b border-[#2A3447] px-4">
              <Search className="h-5 w-5 text-[#65D9F5] shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("common.searchPlaceholder")}
                className="w-full bg-transparent px-3 py-4 text-sm sm:text-base text-[#F5F7FB] placeholder:text-[#A6B1C3] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={t("common.close")}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#A6B1C3] hover:bg-[#1B2434] hover:text-[#F5F7FB]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {!searchQuery.trim() ? (
                <p className="py-8 text-center text-sm text-[#A6B1C3]">
                  {t("common.searchEmpty")}
                </p>
              ) : searchResults.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#A6B1C3]">
                  {t("shop.emptyTitle")}
                </p>
              ) : (
                <div className="space-y-1.5">
                  {searchResults.map((product) => (
                    <Link
                      key={product.id}
                      href={`/product/${product.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 rounded-xl p-2 hover:bg-[#1B2434] transition-colors"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#2A3447] bg-[#0B0F19]">
                        <Image
                          src={product.images[0] ?? "/images/products/aetheris-x1-titanium-pro.webp"}
                          alt={getLocalizedText(product.alt, locale)}
                          fill
                          sizes="48px"
                          className="object-contain p-1"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#F5F7FB]">
                          {getLocalizedText(product.name, locale)}
                        </p>
                        <p className="text-xs text-[#A6B1C3]">
                          {product.brand} · {product.model}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#65D9F5] shrink-0">
                        {formatMad(product.priceMad, locale)}
                      </span>
                    </Link>
                  ))}
                  <div className="pt-2 border-t border-[#2A3447]">
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="w-full rounded-xl bg-[#397BFF]/15 py-2.5 text-center text-xs font-semibold text-[#65D9F5] hover:bg-[#397BFF]/25 transition-colors"
                    >
                      {t("common.viewAll")} →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
