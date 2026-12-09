"use client";

import React, { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocale, useTranslations } from "next-intl";
import { AlertTriangle, CheckCircle2, CreditCard, ShieldCheck, Truck } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useNextechStore } from "@/store/useNextechStore";
import { useToast } from "@/components/ui/ToastProvider";
import { calculateCartSummary } from "@/lib/catalog-utils";
import { formatMad, getLocalizedText } from "@/lib/format";
import type { DeliveryMethod, LocaleCode, PaymentMethod } from "@/types";

const MOROCCO_CITIES = [
  "Casablanca",
  "Rabat",
  "Marrakech",
  "Tanger",
  "Agadir",
  "Fès",
  "Meknès",
  "Oujda",
  "Kénitra",
  "Tétouan",
];

const checkoutSchema = z.object({
  fullName: z.string().min(2).max(80),
  phone: z.string().min(6).max(24),
  city: z.string().min(2),
  address: z.string().min(4).max(160),
  notes: z.string().max(240).optional(),
  deliveryMethod: z.enum(["standard", "express", "pickup"]),
  paymentMethod: z.enum(["cod", "card_sim"]),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function CheckoutClient() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const router = useRouter();
  const { showToast } = useToast();

  const cart = useNextechStore((s) => s.cart);
  const products = useNextechStore((s) => s.products);
  const promotions = useNextechStore((s) => s.promotions);
  const appliedPromoCode = useNextechStore((s) => s.appliedPromoCode);
  const settings = useNextechStore((s) => s.settings);
  const placeSimulatedOrder = useNextechStore((s) => s.placeSimulatedOrder);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      city: "Casablanca",
      address: "",
      notes: "",
      deliveryMethod: "standard",
      paymentMethod: "cod",
    },
  });

  const deliveryMethod =
    useWatch({ control, name: "deliveryMethod" }) as DeliveryMethod;
  const paymentMethod =
    useWatch({ control, name: "paymentMethod" }) as PaymentMethod;

  const summary = useMemo(
    () =>
      calculateCartSummary(
        cart,
        products,
        promotions,
        appliedPromoCode,
        deliveryMethod,
        settings
      ),
    [cart, products, promotions, appliedPromoCode, deliveryMethod, settings]
  );

  if (summary.validItems.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-[#F5F7FB]">{t("cart.emptyTitle")}</h1>
        <p className="mt-2 text-sm text-[#A6B1C3]">{t("cart.emptyDesc")}</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-xl bg-[#397BFF] px-5 text-sm font-semibold text-white"
        >
          {t("cart.continueShopping")}
        </Link>
      </div>
    );
  }

  const onSubmit = (values: CheckoutFormValues) => {
    const res = placeSimulatedOrder(values);
    if (!res.ok || !res.order) {
      showToast(t("checkout.validationError"), "error");
      return;
    }
    router.push(`/order-success?ref=${encodeURIComponent(res.order.reference)}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-[#F5F7FB]">
        {t("checkout.title")}
      </h1>

      {/* Explicit Demo Safety Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#F0B95B]/50 bg-[#F0B95B]/10 p-4 text-xs sm:text-sm text-[#F0B95B]">
        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
        <p className="font-medium">{t("checkout.warningBanner")}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Details */}
          <section className="rounded-2xl border border-[#2A3447] bg-[#121826] p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#F5F7FB]">{t("checkout.customerSection")}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A6B1C3] mb-1.5">
                  {t("checkout.fullName")} *
                </label>
                <input
                  {...register("fullName")}
                  placeholder="Ex: Amine Benali (Démo)"
                  className="min-h-[44px] w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] px-3.5 text-sm text-[#F5F7FB] focus:border-[#397BFF] focus:outline-none"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-[#F16C7C]">{t("checkout.validationError")}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A6B1C3] mb-1.5">
                  {t("checkout.phone")} *
                </label>
                <input
                  {...register("phone")}
                  placeholder="Ex: +212 600-000000"
                  className="min-h-[44px] w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] px-3.5 text-sm text-[#F5F7FB] focus:border-[#397BFF] focus:outline-none"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#F16C7C]">{t("checkout.validationError")}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A6B1C3] mb-1.5">
                  {t("checkout.city")} *
                </label>
                <select
                  {...register("city")}
                  className="min-h-[44px] w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] px-3.5 text-sm text-[#F5F7FB] focus:border-[#397BFF] focus:outline-none"
                >
                  {MOROCCO_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A6B1C3] mb-1.5">
                  {t("checkout.address")} *
                </label>
                <input
                  {...register("address")}
                  placeholder="Quartier, Avenue, N° (Démo)"
                  className="min-h-[44px] w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] px-3.5 text-sm text-[#F5F7FB] focus:border-[#397BFF] focus:outline-none"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-[#F16C7C]">{t("checkout.validationError")}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A6B1C3] mb-1.5">
                {t("checkout.notes")}
              </label>
              <textarea
                {...register("notes")}
                rows={2}
                className="w-full rounded-xl border border-[#2A3447] bg-[#0B0F19] p-3 text-sm text-[#F5F7FB] focus:border-[#397BFF] focus:outline-none"
              />
            </div>
          </section>

          {/* Delivery Method */}
          <section className="rounded-2xl border border-[#2A3447] bg-[#121826] p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#F5F7FB]">
              <Truck className="h-5 w-5 text-[#65D9F5]" />
              <span>{t("checkout.deliverySection")}</span>
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {[
                {
                  id: "standard",
                  label: t("checkout.deliveryStandard"),
                  price:
                    summary.subtotalMad - summary.discountMad >= settings.freeShippingThresholdMad
                      ? t("cart.freeShipping")
                      : formatMad(settings.standardShippingMad, locale),
                },
                {
                  id: "express",
                  label: t("checkout.deliveryExpress"),
                  price: formatMad(settings.expressShippingMad, locale),
                },
                {
                  id: "pickup",
                  label: t("checkout.deliveryPickup"),
                  price: t("cart.freeShipping"),
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center justify-between rounded-xl border p-4 cursor-pointer transition-colors ${
                    deliveryMethod === opt.id
                      ? "border-[#397BFF] bg-[#397BFF]/15"
                      : "border-[#2A3447] bg-[#0B0F19]"
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm font-medium text-[#F5F7FB]">
                    <input
                      type="radio"
                      value={opt.id}
                      {...register("deliveryMethod")}
                      className="accent-[#397BFF]"
                    />
                    {opt.label}
                  </span>
                  <span className="text-xs font-mono-tech text-[#65D9F5]">{opt.price}</span>
                </label>
              ))}
            </div>
          </section>

          {/* Simulated Payment */}
          <section className="rounded-2xl border border-[#2A3447] bg-[#121826] p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#F5F7FB]">
              <CreditCard className="h-5 w-5 text-[#9D87FF]" />
              <span>{t("checkout.paymentSection")}</span>
            </h2>
            <div className="grid grid-cols-1 gap-3">
              <label
                className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                  paymentMethod === "cod"
                    ? "border-[#397BFF] bg-[#397BFF]/15"
                    : "border-[#2A3447] bg-[#0B0F19]"
                }`}
              >
                <input
                  type="radio"
                  value="cod"
                  {...register("paymentMethod")}
                  className="mt-1 accent-[#397BFF]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#F5F7FB]">{t("checkout.paymentCod")}</p>
                  <p className="text-xs text-[#A6B1C3] mt-0.5">{t("checkout.paymentCodDesc")}</p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors ${
                  paymentMethod === "card_sim"
                    ? "border-[#397BFF] bg-[#397BFF]/15"
                    : "border-[#2A3447] bg-[#0B0F19]"
                }`}
              >
                <input
                  type="radio"
                  value="card_sim"
                  {...register("paymentMethod")}
                  className="mt-1 accent-[#397BFF]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#F5F7FB]">{t("checkout.paymentCard")}</p>
                  <p className="text-xs text-[#A6B1C3] mt-0.5">{t("checkout.paymentCardDesc")}</p>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-[#2A3447] bg-[#121826] p-6 space-y-5">
            <h2 className="text-lg font-bold text-[#F5F7FB]">{t("checkout.orderSummary")}</h2>

            <div className="divide-y divide-[#2A3447] max-h-72 overflow-y-auto">
              {summary.validItems.map(({ item, product, variant, lineTotalMad }) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#F5F7FB]">
                      {getLocalizedText(product.name, locale)}
                    </p>
                    <p className="text-xs text-[#A6B1C3]">
                      {getLocalizedText(variant.name, locale)} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono-tech text-[#F5F7FB] shrink-0">
                    {formatMad(lineTotalMad, locale)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-[#2A3447] pt-4 text-sm">
              <div className="flex justify-between text-[#A6B1C3]">
                <span>{t("cart.subtotal")}</span>
                <span className="font-mono-tech text-[#F5F7FB]">
                  {formatMad(summary.subtotalMad, locale)}
                </span>
              </div>
              {summary.discountMad > 0 && (
                <div className="flex justify-between text-[#32C48D]">
                  <span>{t("cart.discount")}</span>
                  <span className="font-mono-tech">-{formatMad(summary.discountMad, locale)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#A6B1C3]">
                <span>{t("cart.shipping")}</span>
                <span className="font-mono-tech text-[#F5F7FB]">
                  {summary.shippingMad === 0
                    ? t("cart.freeShipping")
                    : formatMad(summary.shippingMad, locale)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#2A3447] pt-3 text-lg font-extrabold text-[#F5F7FB]">
                <span>{t("cart.total")}</span>
                <span className="text-[#65D9F5]">{formatMad(summary.totalMad, locale)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#32C48D] px-5 text-sm font-bold text-[#0B0F19] hover:bg-[#32C48D]/90 transition-colors"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{t("checkout.confirmOrder")}</span>
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#A6B1C3]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#65D9F5]" />
              <span>BSES-DEMO-04 · Local Simulation</span>
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
