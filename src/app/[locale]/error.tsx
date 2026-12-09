"use client";

import React from "react";
import { useTranslations } from "next-intl";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations();

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <span className="rounded-full border border-[#F16C7C]/40 bg-[#F16C7C]/10 px-4 py-1 text-xs font-mono-tech text-[#F16C7C]">
        ERROR
      </span>
      <h1 className="mt-5 text-2xl font-bold text-[#F5F7FB]">
        NEXTECH Demo — Unexpected Error
      </h1>
      <p className="mt-2 text-sm text-[#A6B1C3]">
        {error.message || "An unexpected client error occurred."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-xl bg-[#397BFF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#397BFF]/90 transition-colors"
      >
        {t("common.reset")}
      </button>
    </div>
  );
}
