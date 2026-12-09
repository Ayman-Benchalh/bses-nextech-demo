import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { SEED_CATEGORIES } from "@/data/categories";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import type { CategorySlug } from "@/types";

export function generateStaticParams() {
  return SEED_CATEGORIES.map((cat) => ({ slug: cat.slug }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const isValid = SEED_CATEGORIES.some((c) => c.slug === slug);
  if (!isValid) {
    notFound();
  }

  return (
    <Suspense fallback={<div className="p-12 text-center text-[#A6B1C3]">Loading...</div>}>
      <ShopCatalogClient lockedCategory={slug as CategorySlug} />
    </Suspense>
  );
}
