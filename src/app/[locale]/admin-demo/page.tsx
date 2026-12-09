import React from "react";
import { setRequestLocale } from "next-intl/server";
import { AdminDemoClient } from "@/components/admin/AdminDemoClient";

export default async function AdminDemoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AdminDemoClient />;
}
