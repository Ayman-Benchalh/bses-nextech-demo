import React from "react";
import { setRequestLocale } from "next-intl/server";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  return <ProductDetailClient slug={slug} />;
}
