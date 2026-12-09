import React from "react";
import { setRequestLocale } from "next-intl/server";
import { CartClient } from "@/components/cart/CartClient";

export default async function CartPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <CartClient />;
}
