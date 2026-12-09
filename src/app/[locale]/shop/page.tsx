import React, { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";

export default async function ShopPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <Suspense fallback={<div className="p-12 text-center text-[#A6B1C3]">Loading...</div>}>
      <ShopCatalogClient />
    </Suspense>
  );
}
