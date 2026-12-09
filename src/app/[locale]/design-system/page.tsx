import React from "react";
import { setRequestLocale } from "next-intl/server";

const COLOR_TOKENS = [
  { name: "Background", hex: "#0B0F19", token: "--nt-bg" },
  { name: "Surface", hex: "#121826", token: "--nt-surface" },
  { name: "Elevated Surface", hex: "#1B2434", token: "--nt-surface-elevated" },
  { name: "Electric Blue", hex: "#397BFF", token: "--nt-blue" },
  { name: "Iridescent Violet", hex: "#9D87FF", token: "--nt-violet" },
  { name: "Precision Cyan", hex: "#65D9F5", token: "--nt-cyan" },
  { name: "Primary Text", hex: "#F5F7FB", token: "--nt-text" },
  { name: "Muted Text", hex: "#A6B1C3", token: "--nt-muted" },
  { name: "Border", hex: "#2A3447", token: "--nt-border" },
  { name: "Success", hex: "#32C48D", token: "--nt-success" },
  { name: "Warning", hex: "#F0B95B", token: "--nt-warning" },
  { name: "Error", hex: "#F16C7C", token: "--nt-error" },
];

export default async function DesignSystemPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-12">
      <div className="space-y-2">
        <span className="inline-block rounded-full border border-[#397BFF]/40 bg-[#397BFF]/10 px-3 py-1 text-xs font-mono-tech text-[#65D9F5]">
          NEXTECH DESIGN SYSTEM · v1.0
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7FB]">
          Design Tokens & Components
        </h1>
        <p className="text-sm sm:text-base text-[#A6B1C3]">
          Shared color tokens, typography scale, surfaces, and accessible interactive primitives.
        </p>
      </div>

      {/* Color Tokens */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#F5F7FB]">Color Palette</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {COLOR_TOKENS.map((c) => (
            <div
              key={c.token}
              className="rounded-2xl border border-[#2A3447] bg-[#121826] p-3 space-y-2.5"
            >
              <div
                className="h-16 w-full rounded-xl border border-white/10"
                style={{ backgroundColor: c.hex }}
              />
              <div>
                <p className="text-sm font-bold text-[#F5F7FB]">{c.name}</p>
                <p className="text-xs font-mono-tech text-[#65D9F5]">{c.hex}</p>
                <p className="text-[11px] font-mono-tech text-[#A6B1C3]">{c.token}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography & Visual Patterns */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#2A3447] bg-[#121826] p-6 space-y-4">
          <h2 className="text-xl font-bold text-[#F5F7FB]">Typography Scale</h2>
          <p className="text-3xl font-extrabold text-[#F5F7FB]">Display Heading (Plus Jakarta)</p>
          <p className="text-xl font-bold text-gradient-tech">Gradient Tech Accent</p>
          <p className="text-sm text-[#A6B1C3]">
            Body copy optimized for dark-mode legibility and Arabic IBM Plex Sans Arabic harmony.
          </p>
          <p className="font-mono-tech text-xs text-[#65D9F5]">
            SPEC-SKU-2026 · JetBrains Mono · 12,990 MAD
          </p>
        </div>

        <div className="rounded-2xl border border-[#2A3447] bg-[#121826] bg-blueprint-grid p-6 space-y-4">
          <h2 className="text-xl font-bold text-[#F5F7FB]">Surface & Grid Accents</h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-xl bg-[#397BFF] px-4 py-2.5 text-xs font-semibold text-white"
            >
              Primary Action
            </button>
            <button
              type="button"
              className="rounded-xl border border-[#2A3447] bg-[#1B2434] px-4 py-2.5 text-xs font-semibold text-[#F5F7FB]"
            >
              Elevated Surface
            </button>
            <span className="inline-flex items-center rounded-full bg-[#32C48D]/15 px-3 py-1 text-xs font-semibold text-[#32C48D]">
              In Stock
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
