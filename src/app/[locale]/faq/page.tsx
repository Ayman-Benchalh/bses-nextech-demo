import React from "react";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";

const FAQ_ITEMS = [
  {
    q: {
      fr: "S'agit-il d'un vrai site marchand avec paiement réel ?",
      ar: "هل هذا متجر حقيقي يقبل الدفع الفعلي؟",
      en: "Is this a real store that processes live payments?",
    },
    a: {
      fr: "Non. NEXTECH (BSES-DEMO-04) est une démonstration frontend complète. Aucune carte bancaire n'est demandée et aucune transaction réelle n'est effectuée.",
      ar: "لا. NEXTECH هو عرض تجريبي تفاعلي للواجهة الأمامية فقط، لا يطلب بطاقات بنكية ولا ينفذ معاملات مالية حقيقية.",
      en: "No. NEXTECH (BSES-DEMO-04) is a complete frontend demonstration. No card details are collected and no live transactions occur.",
    },
  },
  {
    q: {
      fr: "Où sont sauvegardées mes modifications dans l'Admin Démo ?",
      ar: "أين يتم حفظ التعديلات في لوحة الإدارة التجريبية؟",
      en: "Where are my Admin Demo changes stored?",
    },
    a: {
      fr: "Dans le stockage local (localStorage) de votre navigateur. Vous pouvez créer/modifier/supprimer des produits et réinitialiser la démo à tout moment.",
      ar: "في التخزين المحلي (localStorage) لمتصفحك. يمكنك تعديل المنتجات والطلبات وإعادة ضبط العرض في أي وقت.",
      en: "In your browser's localStorage. You can create/edit/delete products, update order statuses, and reset the demo anytime.",
    },
  },
  {
    q: {
      fr: "Quels codes promo puis-je tester dans le panier ?",
      ar: "ما هي أكواد الخصم التي يمكنني تجربتها في السلة؟",
      en: "Which promo codes can I test in the cart?",
    },
    a: {
      fr: "Testez NEXTECH10 (-10% dès 2 000 MAD), AUDIO300 (-300 MAD sur l'Audio) ou PRO500 (-500 MAD sur PC Portables & Écrans).",
      ar: "يمكنك تجربة NEXTECH10 (خصم 10%) أو AUDIO300 (خصم 300 د.م. على الصوتيات) أو PRO500.",
      en: "Try NEXTECH10 (10% off over 2,000 MAD), AUDIO300 (300 MAD off Audio), or PRO500 (500 MAD off Laptops & Monitors).",
    },
  },
];

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = (locale === "ar" || locale === "en" ? locale : "fr") as "fr" | "ar" | "en";

  return <FaqContent loc={loc} />;
}

function FaqContent({ loc }: { loc: "fr" | "ar" | "en" }) {
  const t = useTranslations();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F7FB]">
          {t("faq.title")}
        </h1>
        <p className="text-sm sm:text-base text-[#A6B1C3]">{t("faq.subtitle")}</p>
      </div>

      <div className="space-y-4">
        {FAQ_ITEMS.map((item, idx) => (
          <details
            key={idx}
            open={idx === 0}
            className="group rounded-2xl border border-[#2A3447] bg-[#121826] p-5"
          >
            <summary className="cursor-pointer list-none font-bold text-[#F5F7FB] flex items-center justify-between gap-4">
              <span>{item.q[loc]}</span>
              <span className="text-[#65D9F5] font-mono-tech group-open:rotate-45 transition-transform">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-[#A6B1C3]">{item.a[loc]}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
