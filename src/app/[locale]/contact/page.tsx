"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckCircle2, Mail } from "lucide-react";

export default function ContactPage() {
  const t = useTranslations();
  const [submitted, setSubmitted] = useState(false);
  const whatsappUrl = process.env.NEXT_PUBLIC_BSES_WHATSAPP_URL?.trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-10">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7FB]">
          {t("contact.title")}
        </h1>
        <p className="text-sm sm:text-base text-[#A6B1C3]">{t("contact.subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-5 rounded-2xl border border-[#2A3447] bg-[#121826] p-6 space-y-4">
          <h2 className="text-sm font-mono-tech uppercase tracking-wider text-[#65D9F5]">
            BSES — Benchalh Solution E-commerce System
          </h2>
          <div className="space-y-2">
            <p className="text-xs text-[#A6B1C3]">{t("contact.emailLabel")}</p>
            <a
              href="mailto:Bses47113@gmail.com"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5F7FB] hover:text-[#65D9F5]"
            >
              <Mail className="h-4 w-4 text-[#397BFF]" />
              <span>Bses47113@gmail.com</span>
            </a>
          </div>
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center rounded-xl border border-[#32C48D]/40 bg-[#32C48D]/10 px-4 text-xs font-semibold text-[#32C48D]"
            >
              WhatsApp BSES
            </a>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="md:col-span-7 rounded-2xl border border-[#2A3447] bg-[#121826] p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-[#A6B1C3] mb-1.5">
              {t("contact.formName")}
            </label>
            <input
              type="text"
              required
              className="min-h-[44px] w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] px-3.5 text-sm text-[#F5F7FB] focus:border-[#397BFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A6B1C3] mb-1.5">
              {t("contact.formEmail")}
            </label>
            <input
              type="email"
              required
              className="min-h-[44px] w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] px-3.5 text-sm text-[#F5F7FB] focus:border-[#397BFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A6B1C3] mb-1.5">
              {t("contact.formMessage")}
            </label>
            <textarea
              required
              rows={4}
              className="w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] p-3.5 text-sm text-[#F5F7FB] focus:border-[#397BFF] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-[#397BFF] px-5 text-sm font-semibold text-white hover:bg-[#397BFF]/90"
          >
            {t("contact.formSubmit")}
          </button>
          {submitted && (
            <p className="flex items-center gap-2 text-xs sm:text-sm text-[#32C48D]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t("contact.formSuccess")}</span>
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
