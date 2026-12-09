import React from "react";
import { useTranslations } from "next-intl";
import { Mail, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LogoMark } from "./LogoMark";

export function SiteFooter() {
  const t = useTranslations();
  const whatsappUrl = process.env.NEXT_PUBLIC_BSES_WHATSAPP_URL?.trim();

  return (
    <footer className="border-t border-[#2A3447] bg-[#0B0F19]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <LogoMark className="h-8 w-8" />
              <span className="text-lg font-extrabold tracking-tight text-[#F5F7FB]">
                {t("common.brand")}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#A6B1C3]">
              {t("footer.tagline")}
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#2A3447] bg-[#121826] px-3 py-1.5 text-xs text-[#65D9F5] font-mono-tech">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>BSES-DEMO-04</span>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#F5F7FB]">
              {t("footer.shopHeading")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A6B1C3]">
              <li>
                <Link href="/shop" className="hover:text-[#F5F7FB] transition-colors">
                  {t("nav.shop")}
                </Link>
              </li>
              <li>
                <Link href="/offers" className="hover:text-[#F5F7FB] transition-colors">
                  {t("nav.deals")}
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-[#F5F7FB] transition-colors">
                  {t("nav.compare")}
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[#F5F7FB] transition-colors">
                  {t("nav.wishlist")}
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#F5F7FB] transition-colors">
                  {t("nav.trackOrder")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Demo Links */}
          <div>
            <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#F5F7FB]">
              {t("footer.companyHeading")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A6B1C3]">
              <li>
                <Link href="/about" className="hover:text-[#F5F7FB] transition-colors">
                  {t("nav.about")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#F5F7FB] transition-colors">
                  {t("nav.contact")}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#F5F7FB] transition-colors">
                  {t("nav.faq")}
                </Link>
              </li>
              <li>
                <Link href="/admin-demo" className="hover:text-[#F5F7FB] transition-colors">
                  {t("nav.adminDemo")}
                </Link>
              </li>
              <li>
                <Link href="/design-system" className="hover:text-[#F5F7FB] transition-colors">
                  {t("nav.designSystem")}
                </Link>
              </li>
            </ul>
          </div>

          {/* BSES Attribution */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono-tech uppercase tracking-wider text-[#F5F7FB]">
              {t("footer.bsesHeading")}
            </h3>
            <p className="text-xs leading-relaxed text-[#A6B1C3]">
              {t("common.demoNotice")}
            </p>
            <div className="space-y-2 text-sm">
              <a
                href="mailto:Bses47113@gmail.com"
                className="inline-flex items-center gap-2 text-[#65D9F5] hover:underline"
              >
                <Mail className="h-4 w-4" />
                <span>Bses47113@gmail.com</span>
              </a>
              {whatsappUrl && (
                <div>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#32C48D]/40 bg-[#32C48D]/10 px-3 py-1.5 text-xs font-semibold text-[#32C48D] hover:bg-[#32C48D]/20"
                  >
                    WhatsApp BSES
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[#2A3447] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A6B1C3]">
          <p>{t("footer.rights")}</p>
          <p className="font-mono-tech">MAROC · MAD · FR / AR / EN</p>
        </div>
      </div>
    </footer>
  );
}
