import React from "react";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Cpu, Globe, Layers, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AboutContent />;
}

function AboutContent() {
  const t = useTranslations();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-12">
      <div className="space-y-3">
        <span className="inline-block rounded-full border border-[#397BFF]/40 bg-[#397BFF]/10 px-3 py-1 text-xs font-mono-tech text-[#65D9F5]">
          BSES-DEMO-04
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7FB]">
          {t("about.title")}
        </h1>
        <p className="text-base text-[#A6B1C3]">{t("about.subtitle")}</p>
      </div>

      <div className="rounded-3xl border border-[#2A3447] bg-[#121826] p-6 sm:p-10 space-y-4">
        <h2 className="text-2xl font-bold text-[#F5F7FB]">{t("about.storyTitle")}</h2>
        <p className="text-sm sm:text-base leading-relaxed text-[#A6B1C3]">
          {t("about.storyDesc")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          { icon: Cpu, title: "Next.js App Router + TypeScript Strict", desc: "Architecture moderne, rapide et optimisée pour le SEO et les Core Web Vitals." },
          { icon: Globe, title: "Multilingue FR / AR / EN + RTL", desc: "Support complet de l'arabe en direction droite-à-gauche avec CSS logique." },
          { icon: Layers, title: "Source de vérité unifiée", desc: "Toutes les opérations de l'Admin Démo mettent à jour la boutique instantanément." },
          { icon: ShieldCheck, title: "Démonstration sécurisée", desc: "Aucune donnée bancaire collectée, persistance locale typée et réinitialisable." },
        ].map((item, i) => (
          <div key={i} className="rounded-2xl border border-[#2A3447] bg-[#121826] p-5 space-y-2">
            <item.icon className="h-5 w-5 text-[#65D9F5]" />
            <h3 className="font-bold text-[#F5F7FB]">{item.title}</h3>
            <p className="text-xs sm:text-sm text-[#A6B1C3]">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/shop"
          className="rounded-xl bg-[#397BFF] px-5 py-3 text-sm font-semibold text-white"
        >
          {t("home.heroCtaPrimary")}
        </Link>
        <Link
          href="/contact"
          className="rounded-xl border border-[#2A3447] bg-[#121826] px-5 py-3 text-sm font-semibold text-[#F5F7FB]"
        >
          {t("home.bsesCtaButton")}
        </Link>
      </div>
    </div>
  );
}
