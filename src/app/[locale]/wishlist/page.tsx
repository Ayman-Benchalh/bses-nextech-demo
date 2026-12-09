import React from "react";
import { setRequestLocale } from "next-intl/server";
import { WishlistClient } from "@/components/wishlist/WishlistClient";

export default async function WishlistPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <WishlistClient />;
}
