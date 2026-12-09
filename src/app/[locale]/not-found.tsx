import React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFoundPage() {
  const t = useTranslations();

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="rounded-full border border-[#2A3447] bg-[#121826] px-4 py-1 text-xs font-mono-tech text-[#65D9F5]">
        404 · NEXTECH
      </span>
      <h1 className="mt-6 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7FB]">
        {t("product.notFoundTitle")}
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[#A6B1C3]">
        {t("product.notFoundDesc")}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-[#397BFF] px-5 py-3 text-sm font-semibold text-white hover:bg-[#397BFF]/90 transition-colors"
        >
          {t("common.backHome")}
        </Link>
        <Link
          href="/shop"
          className="rounded-xl border border-[#2A3447] bg-[#121826] px-5 py-3 text-sm font-semibold text-[#F5F7FB] hover:border-[#397BFF]/60 transition-colors"
        >
          {t("nav.shop")}
        </Link>
      </div>
    </div>
  );
}
