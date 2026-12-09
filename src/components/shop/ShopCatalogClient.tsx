"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useNextechStore } from "@/store/useNextechStore";
import { ProductCard } from "@/components/product/ProductCard";
import {
  extractAvailableFilterOptions,
  filterAndSortProducts,
  type SortOption,
} from "@/lib/catalog-utils";
import { formatMad, getLocalizedText } from "@/lib/format";
import type { CategorySlug, LocaleCode } from "@/types";

interface ShopCatalogClientProps {
  lockedCategory?: CategorySlug;
}

export function ShopCatalogClient({ lockedCategory }: ShopCatalogClientProps) {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const products = useNextechStore((s) => s.products);
  const categories = useNextechStore((s) => s.categories);

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [selectedCategoryState, setSelectedCategory] = useState<CategorySlug | "all">(
    lockedCategory ?? ((searchParams.get("category") as CategorySlug) || "all")
  );
  const selectedCategory = lockedCategory ?? selectedCategoryState;
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(25000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [promoOnly, setPromoOnly] = useState(searchParams.get("promo") === "1");
  const [selectedSpecs, setSelectedSpecs] = useState<Record<string, string[]>>({});
  const [sort, setSort] = useState<SortOption>(
    (searchParams.get("sort") as SortOption) || "featured"
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync query & sort to URL when on /shop
  useEffect(() => {
    if (lockedCategory) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    if (sort !== "featured") params.set("sort", sort);
    if (promoOnly) params.set("promo", "1");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [query, selectedCategory, sort, promoOnly, lockedCategory, pathname, router]);

  const filterOptions = useMemo(
    () => extractAvailableFilterOptions(products, selectedCategory, locale),
    [products, selectedCategory, locale]
  );

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(
        products,
        {
          query,
          category: selectedCategory,
          brands: selectedBrands,
          maxPrice,
          inStockOnly,
          promoOnly,
          specs: selectedSpecs,
          sort,
        },
        locale
      ),
    [
      products,
      query,
      selectedCategory,
      selectedBrands,
      maxPrice,
      inStockOnly,
      promoOnly,
      selectedSpecs,
      sort,
      locale,
    ]
  );

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const toggleSpecValue = (group: string, value: string) => {
    setSelectedSpecs((prev) => {
      const current = prev[group] ?? [];
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [group]: next };
    });
  };

  const clearAllFilters = () => {
    setQuery("");
    if (!lockedCategory) setSelectedCategory("all");
    setSelectedBrands([]);
    setMaxPrice(25000);
    setInStockOnly(false);
    setPromoOnly(false);
    setSelectedSpecs({});
    setSort("featured");
  };

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);
  const hasActiveFilters =
    Boolean(query.trim()) ||
    (!lockedCategory && selectedCategory !== "all") ||
    selectedBrands.length > 0 ||
    maxPrice < 25000 ||
    inStockOnly ||
    promoOnly ||
    Object.values(selectedSpecs).some((arr) => arr.length > 0);

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Category */}
      {!lockedCategory && (
        <div>
          <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#F5F7FB] mb-3">
            {t("shop.categories")}
          </h3>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedSpecs({});
              }}
              className={`w-full text-start rounded-xl px-3 py-2 text-sm transition-colors ${
                selectedCategory === "all"
                  ? "bg-[#397BFF] text-white font-semibold"
                  : "text-[#A6B1C3] hover:bg-[#1B2434] hover:text-[#F5F7FB]"
              }`}
            >
              {t("shop.allCategories")}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setSelectedSpecs({});
                }}
                className={`w-full text-start rounded-xl px-3 py-2 text-sm transition-colors ${
                  selectedCategory === cat.slug
                    ? "bg-[#397BFF] text-white font-semibold"
                    : "text-[#A6B1C3] hover:bg-[#1B2434] hover:text-[#F5F7FB]"
                }`}
              >
                {getLocalizedText(cat.name, locale)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#F5F7FB]">
            {t("shop.priceRange")}
          </h3>
          <span className="text-xs font-mono-tech text-[#65D9F5]">
            ≤ {formatMad(maxPrice, locale)}
          </span>
        </div>
        <input
          type="range"
          min={500}
          max={25000}
          step={250}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label={t("shop.priceRange")}
          className="w-full accent-[#397BFF]"
        />
      </div>

      {/* Availability & Promo */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#F5F7FB]">
          {t("shop.availability")}
        </h3>
        <label className="flex items-center gap-2.5 text-sm text-[#A6B1C3] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-[#2A3447] accent-[#397BFF]"
          />
          <span>{t("shop.inStockOnly")}</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-[#A6B1C3] cursor-pointer">
          <input
            type="checkbox"
            checked={promoOnly}
            onChange={(e) => setPromoOnly(e.target.checked)}
            className="h-4 w-4 rounded border-[#2A3447] accent-[#397BFF]"
          />
          <span>{t("shop.promoOnly")}</span>
        </label>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#F5F7FB] mb-3">
          {t("shop.brands")}
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {filterOptions.brands.map((brand) => {
            const active = selectedBrands.includes(brand);
            return (
              <button
                key={brand}
                type="button"
                onClick={() => toggleBrand(brand)}
                aria-pressed={active}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#397BFF] bg-[#397BFF]/20 text-[#65D9F5]"
                    : "border-[#2A3447] bg-[#0B0F19] text-[#A6B1C3] hover:text-[#F5F7FB]"
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category-Specific Technical Specs */}
      {Object.keys(filterOptions.specs).length > 0 && (
        <div className="space-y-4 border-t border-[#2A3447] pt-4">
          <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#65D9F5]">
            {t("shop.technicalSpecs")}
          </h3>
          {Object.entries(filterOptions.specs).map(([group, values]) => (
            <div key={group}>
              <p className="mb-2 text-xs font-semibold capitalize text-[#F5F7FB]">
                {group}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {values.map((val) => {
                  const active = (selectedSpecs[group] ?? []).includes(val);
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => toggleSpecValue(group, val)}
                      aria-pressed={active}
                      className={`rounded-lg border px-2 py-1 text-[11px] transition-colors ${
                        active
                          ? "border-[#9D87FF] bg-[#9D87FF]/20 text-[#F5F7FB]"
                          : "border-[#2A3447] bg-[#0B0F19] text-[#A6B1C3] hover:text-[#F5F7FB]"
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] py-2.5 text-xs font-semibold text-[#F16C7C] hover:bg-[#1B2434] transition-colors"
        >
          {t("shop.clearFilters")}
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Header */}
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7FB]">
          {activeCategoryObj
            ? getLocalizedText(activeCategoryObj.name, locale)
            : t("shop.title")}
        </h1>
        <p className="text-sm sm:text-base text-[#A6B1C3]">
          {activeCategoryObj
            ? getLocalizedText(activeCategoryObj.description, locale)
            : t("shop.subtitle")}
        </p>
      </div>

      {/* Top Toolbar */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#2A3447] bg-[#121826] p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A6B1C3]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("common.searchPlaceholder")}
            className="min-h-[44px] w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] ps-10 pe-4 text-sm text-[#F5F7FB] placeholder:text-[#A6B1C3] focus:border-[#397BFF] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex lg:hidden min-h-[44px] items-center gap-2 rounded-xl border border-[#2A3447] bg-[#0B0F19] px-4 text-xs font-semibold text-[#F5F7FB]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#65D9F5]" />
            <span>{t("shop.filters")}</span>
          </button>

          <span className="text-xs font-mono-tech text-[#A6B1C3]">
            {t("shop.resultsCount", { count: filteredProducts.length })}
          </span>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            aria-label={t("shop.sortBy")}
            className="min-h-[44px] rounded-xl border border-[#2A3447] bg-[#0B0F19] px-3 text-xs sm:text-sm text-[#F5F7FB] focus:border-[#397BFF] focus:outline-none"
          >
            <option value="featured">{t("shop.sortFeatured")}</option>
            <option value="popularity">{t("shop.sortPopularity")}</option>
            <option value="price_asc">{t("shop.sortPriceAsc")}</option>
            <option value="price_desc">{t("shop.sortPriceDesc")}</option>
            <option value="newest">{t("shop.sortNewest")}</option>
            <option value="discount">{t("shop.sortDiscount")}</option>
          </select>

          <div className="hidden sm:flex items-center rounded-xl border border-[#2A3447] bg-[#0B0F19] p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label={t("shop.gridView")}
              aria-pressed={viewMode === "grid"}
              className={`rounded-lg p-2 ${
                viewMode === "grid" ? "bg-[#397BFF] text-white" : "text-[#A6B1C3]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label={t("shop.listView")}
              aria-pressed={viewMode === "list"}
              className={`rounded-lg p-2 ${
                viewMode === "list" ? "bg-[#397BFF] text-white" : "text-[#A6B1C3]"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 rounded-2xl border border-[#2A3447] bg-[#121826] p-5">
            {filterPanelContent}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-[#2A3447] bg-[#121826] p-12 text-center space-y-4">
              <h2 className="text-xl font-bold text-[#F5F7FB]">{t("shop.emptyTitle")}</h2>
              <p className="text-sm text-[#A6B1C3]">{t("shop.emptyDesc")}</p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#397BFF] px-5 text-sm font-semibold text-white hover:bg-[#397BFF]/90"
              >
                {t("shop.clearFilters")}
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} viewMode="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} viewMode="list" />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-[75] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t("shop.filters")}
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="fixed inset-y-0 start-0 flex w-full max-w-xs flex-col border-e border-[#2A3447] bg-[#121826] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#2A3447] px-4 py-3.5">
              <span className="font-bold text-[#F5F7FB]">{t("shop.filters")}</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label={t("common.close")}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#2A3447] bg-[#0B0F19] text-[#F5F7FB]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{filterPanelContent}</div>
          </div>
        </div>
      )}
    </div>
  );
}
