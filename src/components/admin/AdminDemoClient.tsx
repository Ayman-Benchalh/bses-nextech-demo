"use client";

import React, { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  BarChart3,
  Box,
  Download,
  FolderTree,
  LayoutDashboard,
  Moon,
  Package,
  Percent,
  Plus,
  RotateCcw,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Sun,
  Trash2,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link } from "@/i18n/navigation";
import { useNextechStore } from "@/store/useNextechStore";
import { useToast } from "@/components/ui/ToastProvider";
import { formatDate, formatMad, getLocalizedText } from "@/lib/format";
import type { CategorySlug, LocaleCode, OrderStatus, Product } from "@/types";

type AdminTab =
  | "overview"
  | "analytics"
  | "orders"
  | "products"
  | "categories"
  | "inventory"
  | "promotions"
  | "customers"
  | "reports"
  | "settings";

export function AdminDemoClient() {
  const t = useTranslations();
  const locale = useLocale() as LocaleCode;
  const { showToast } = useToast();

  const products = useNextechStore((s) => s.products);
  const categories = useNextechStore((s) => s.categories);
  const orders = useNextechStore((s) => s.orders);
  const promotions = useNextechStore((s) => s.promotions);
  const customers = useNextechStore((s) => s.customers);
  const settings = useNextechStore((s) => s.settings);

  const createProduct = useNextechStore((s) => s.createProduct);
  const updateProduct = useNextechStore((s) => s.updateProduct);
  const deleteProduct = useNextechStore((s) => s.deleteProduct);
  const updateOrderStatus = useNextechStore((s) => s.updateOrderStatus);
  const createPromotion = useNextechStore((s) => s.createPromotion);
  const updatePromotion = useNextechStore((s) => s.updatePromotion);
  const deletePromotion = useNextechStore((s) => s.deletePromotion);
  const updateSettings = useNextechStore((s) => s.updateSettings);
  const resetDemoState = useNextechStore((s) => s.resetDemoState);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [showNewProductForm, setShowNewProductForm] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdBrand, setNewProdBrand] = useState("Aetheris");
  const [newProdCat, setNewProdCat] = useState<CategorySlug>("smartphones");
  const [newProdPrice, setNewProdPrice] = useState("4990");
  const newProdStock = "15";

  const [newPromoCode, setNewPromoCode] = useState("");
  const [newPromoValue, setNewPromoValue] = useState("15");

  const isLight = settings.adminTheme === "light";

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => (o.status !== "cancelled" ? sum + o.totalMad : sum), 0),
    [orders]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 5),
    [products]
  );

  const categoryChartData = useMemo(() => {
    return categories.map((cat) => {
      const catProducts = products.filter((p) => p.category === cat.slug);
      return {
        name: getLocalizedText(cat.name, locale),
        count: catProducts.length,
        stock: catProducts.reduce((s, p) => s + p.stock, 0),
      };
    });
  }, [categories, products, locale]);

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    const price = Math.max(100, Number(newProdPrice) || 1000);
    const stock = Math.max(0, Number(newProdStock) || 10);
    const slug = `${newProdName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

    const created: Product = {
      id: `nt-custom-${Date.now()}`,
      slug,
      name: { fr: newProdName.trim(), ar: newProdName.trim(), en: newProdName.trim() },
      shortDescription: {
        fr: "Produit ajouté depuis l'Admin Démo NEXTECH.",
        ar: "منتج مضاف من لوحة الإدارة التجريبية.",
        en: "Product created via NEXTECH Admin Demo.",
      },
      description: {
        fr: "Fiche produit créée en local dans le navigateur.",
        ar: "بطاقة منتج محفوظة محلياً في المتصفح.",
        en: "Product entry persisted locally in browser storage.",
      },
      category: newProdCat,
      brand: newProdBrand.trim() || "NEXTECH",
      model: `DEMO-${Date.now().toString().slice(-4)}`,
      priceMad: price,
      images: ["/images/products/aetheris-x1-titanium-pro.webp"],
      alt: { fr: newProdName, ar: newProdName, en: newProdName },
      stock,
      availability: stock === 0 ? "out_of_stock" : stock <= 5 ? "low_stock" : "in_stock",
      specs: [
        {
          key: "edition",
          label: { fr: "Édition", ar: "الإصدار", en: "Edition" },
          value: "Demo Admin Created",
        },
      ],
      variants: [
        {
          id: `v-${Date.now()}`,
          sku: `SKU-${Date.now().toString().slice(-5)}`,
          name: { fr: "Standard", ar: "قياسي", en: "Standard" },
          priceDeltaMad: 0,
          stock,
        },
      ],
      featured: true,
      isNew: true,
      isPromo: false,
      popularity: 80,
      rating: 4.8,
      reviewCount: 1,
      createdAt: new Date().toISOString(),
    };

    createProduct(created);
    setNewProdName("");
    setShowNewProductForm(false);
    showToast(`+ ${created.name.fr}`, "success");
  };

  const handleExportCsv = (type: "products" | "orders") => {
    let csv = "";
    if (type === "products") {
      csv = [
        "id,slug,name,category,brand,price_mad,stock,availability",
        ...products.map(
          (p) =>
            `"${p.id}","${p.slug}","${p.name.fr.replace(/"/g, '""')}","${p.category}","${p.brand}",${p.priceMad},${p.stock},"${p.availability}"`
        ),
      ].join("\n");
    } else {
      csv = [
        "reference,created_at,status,customer,city,total_mad",
        ...orders.map(
          (o) =>
            `"${o.reference}","${o.createdAt}","${o.status}","${o.customer.fullName.replace(/"/g, '""')}","${o.customer.city}",${o.totalMad}`
        ),
      ].join("\n");
    }

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nextech-demo-${type}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`CSV exported: ${type}`, "success");
  };

  const handleReset = () => {
    if (window.confirm(t("admin.resetConfirm"))) {
      resetDemoState();
      showToast("Demo reset to defaults", "info");
    }
  };

  const shellClass = isLight
    ? "bg-[#F4F6FA] text-[#0B0F19]"
    : "bg-[#0B0F19] text-[#F5F7FB]";
  const cardClass = isLight
    ? "border border-[#DCE2EE] bg-white text-[#0B0F19]"
    : "border border-[#2A3447] bg-[#121826] text-[#F5F7FB]";
  const mutedClass = isLight ? "text-[#4B5568]" : "text-[#A6B1C3]";
  const inputClass = isLight
    ? "border border-[#CBD5E1] bg-white text-[#0B0F19]"
    : "border border-[#2A3447] bg-[#0B0F19] text-[#F5F7FB]";

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: t("admin.tabs.overview"), icon: LayoutDashboard },
    { id: "analytics", label: t("admin.tabs.analytics"), icon: BarChart3 },
    { id: "orders", label: t("admin.tabs.orders"), icon: ShoppingCart },
    { id: "products", label: t("admin.tabs.products"), icon: Package },
    { id: "categories", label: t("admin.tabs.categories"), icon: FolderTree },
    { id: "inventory", label: t("admin.tabs.inventory"), icon: Box },
    { id: "promotions", label: t("admin.tabs.promotions"), icon: Percent },
    { id: "customers", label: t("admin.tabs.customers"), icon: Users },
    { id: "reports", label: t("admin.tabs.reports"), icon: Download },
    { id: "settings", label: t("admin.tabs.settings"), icon: Settings },
  ];

  return (
    <div className={`min-h-screen transition-colors ${shellClass}`}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {/* Top Admin Banner */}
        <div className={`rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${cardClass}`}>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#397BFF]/15 px-3 py-1 text-xs font-mono-tech font-bold text-[#397BFF]">
                <ShieldAlert className="h-3.5 w-3.5" />
                {t("admin.badge")}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold">{t("admin.title")}</h1>
            </div>
            <p className={`text-xs sm:text-sm ${mutedClass}`}>{t("admin.disclaimer")}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => updateSettings({ adminTheme: isLight ? "dark" : "light" })}
              aria-label="Toggle admin theme"
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold ${inputClass}`}
            >
              {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              <span>{isLight ? "Dark" : "Light"}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#F16C7C]/40 bg-[#F16C7C]/10 px-3 text-xs font-semibold text-[#F16C7C] hover:bg-[#F16C7C]/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t("admin.resetDemo")}</span>
            </button>

            <Link
              href="/shop"
              className="inline-flex h-10 items-center rounded-xl bg-[#397BFF] px-4 text-xs font-semibold text-white hover:bg-[#397BFF]/90"
            >
              {t("admin.backToStore")}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <nav
              aria-label="Admin navigation"
              className={`rounded-2xl p-2 flex lg:flex-col gap-1 overflow-x-auto ${cardClass}`}
            >
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? "bg-[#397BFF] text-white"
                        : `${mutedClass} hover:bg-[#397BFF]/10`
                    }`}
                  >
                    <tab.icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Admin Workspace */}
          <section className="lg:col-span-9 space-y-6 min-w-0">
            {/* OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[
                    { label: t("admin.kpiRevenue"), val: formatMad(totalRevenue, locale), color: "text-[#397BFF]" },
                    { label: t("admin.kpiOrders"), val: String(orders.length), color: "text-[#32C48D]" },
                    { label: t("admin.kpiProducts"), val: String(products.length), color: "text-[#9D87FF]" },
                    { label: t("admin.kpiLowStock"), val: String(lowStockProducts.length), color: "text-[#F0B95B]" },
                  ].map((kpi, i) => (
                    <div key={i} className={`rounded-2xl p-4 space-y-1 ${cardClass}`}>
                      <p className={`text-xs ${mutedClass}`}>{kpi.label}</p>
                      <p className={`text-xl sm:text-2xl font-extrabold ${kpi.color}`}>{kpi.val}</p>
                    </div>
                  ))}
                </div>

                <div className={`rounded-2xl p-5 space-y-4 ${cardClass}`}>
                  <h2 className="text-base font-bold">{t("admin.tabs.orders")}</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-start text-xs sm:text-sm">
                      <thead>
                        <tr className={`border-b ${isLight ? "border-[#DCE2EE]" : "border-[#2A3447]"}`}>
                          <th className="py-2 text-start">Ref</th>
                          <th className="py-2 text-start">Client</th>
                          <th className="py-2 text-start">Total</th>
                          <th className="py-2 text-start">Status</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${isLight ? "divide-[#DCE2EE]" : "divide-[#2A3447]"}`}>
                        {orders.slice(0, 5).map((o) => (
                          <tr key={o.id}>
                            <td className="py-2.5 font-mono-tech font-semibold">{o.reference}</td>
                            <td className="py-2.5">{o.customer.fullName}</td>
                            <td className="py-2.5 font-mono-tech">{formatMad(o.totalMad, locale)}</td>
                            <td className="py-2.5">
                              <span className="rounded-full bg-[#397BFF]/15 px-2.5 py-0.5 text-xs font-mono-tech text-[#397BFF]">
                                {o.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ANALYTICS */}
            {activeTab === "analytics" && (
              <div className={`rounded-2xl p-6 space-y-4 ${cardClass}`}>
                <h2 className="text-lg font-bold">{t("admin.tabs.analytics")}</h2>
                <p className={`text-xs ${mutedClass}`}>
                  Catalog distribution & stock levels computed directly from browser-local state.
                </p>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryChartData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="stock" fill="#397BFF" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* ORDERS */}
            {activeTab === "orders" && (
              <div className={`rounded-2xl p-5 space-y-4 ${cardClass}`}>
                <h2 className="text-lg font-bold">{t("admin.tabs.orders")} ({orders.length})</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-start text-xs sm:text-sm">
                    <thead>
                      <tr className={`border-b ${isLight ? "border-[#DCE2EE]" : "border-[#2A3447]"}`}>
                        <th className="py-2 text-start">Ref</th>
                        <th className="py-2 text-start">Date</th>
                        <th className="py-2 text-start">Client</th>
                        <th className="py-2 text-start">Total</th>
                        <th className="py-2 text-start">Status</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isLight ? "divide-[#DCE2EE]" : "divide-[#2A3447]"}`}>
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td className="py-3 font-mono-tech font-bold">{o.reference}</td>
                          <td className={`py-3 ${mutedClass}`}>{formatDate(o.createdAt, locale)}</td>
                          <td className="py-3">{o.customer.fullName} ({o.customer.city})</td>
                          <td className="py-3 font-mono-tech">{formatMad(o.totalMad, locale)}</td>
                          <td className="py-3">
                            <select
                              value={o.status}
                              onChange={(e) => {
                                updateOrderStatus(o.id, e.target.value as OrderStatus);
                                showToast(`${o.reference} → ${e.target.value}`, "success");
                              }}
                              aria-label={`Status for ${o.reference}`}
                              className={`rounded-lg px-2 py-1 text-xs font-mono-tech ${inputClass}`}
                            >
                              {["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled"].map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PRODUCTS CRUD */}
            {activeTab === "products" && (
              <div className={`rounded-2xl p-5 space-y-5 ${cardClass}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold">{t("admin.tabs.products")} ({products.length})</h2>
                  <button
                    type="button"
                    onClick={() => setShowNewProductForm((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#397BFF] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{t("admin.addProduct")}</span>
                  </button>
                </div>

                {showNewProductForm && (
                  <form
                    onSubmit={handleCreateProduct}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 rounded-xl border border-[#397BFF]/40 p-4"
                  >
                    <input
                      type="text"
                      required
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      placeholder="Nom produit"
                      className={`min-h-[40px] rounded-lg px-3 text-xs ${inputClass}`}
                    />
                    <input
                      type="text"
                      value={newProdBrand}
                      onChange={(e) => setNewProdBrand(e.target.value)}
                      placeholder="Marque"
                      className={`min-h-[40px] rounded-lg px-3 text-xs ${inputClass}`}
                    />
                    <select
                      value={newProdCat}
                      onChange={(e) => setNewProdCat(e.target.value as CategorySlug)}
                      className={`min-h-[40px] rounded-lg px-3 text-xs ${inputClass}`}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {getLocalizedText(c.name, locale)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={50}
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      placeholder="Prix MAD"
                      className={`min-h-[40px] rounded-lg px-3 text-xs ${inputClass}`}
                    />
                    <button
                      type="submit"
                      className="min-h-[40px] rounded-lg bg-[#32C48D] px-4 text-xs font-bold text-[#0B0F19]"
                    >
                      {t("common.save")}
                    </button>
                  </form>
                )}

                <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                  <table className="w-full text-start text-xs sm:text-sm">
                    <thead>
                      <tr className={`border-b ${isLight ? "border-[#DCE2EE]" : "border-[#2A3447]"}`}>
                        <th className="py-2 text-start">Produit</th>
                        <th className="py-2 text-start">Catégorie</th>
                        <th className="py-2 text-start">Prix (MAD)</th>
                        <th className="py-2 text-start">Stock</th>
                        <th className="py-2 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isLight ? "divide-[#DCE2EE]" : "divide-[#2A3447]"}`}>
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td className="py-2.5 font-semibold">{getLocalizedText(p.name, locale)}</td>
                          <td className={`py-2.5 capitalize ${mutedClass}`}>{p.category}</td>
                          <td className="py-2.5">
                            <input
                              type="number"
                              min={50}
                              value={p.priceMad}
                              onChange={(e) =>
                                updateProduct(p.id, { priceMad: Math.max(1, Number(e.target.value) || 1) })
                              }
                              aria-label={`Price for ${p.slug}`}
                              className={`w-24 rounded-lg px-2 py-1 font-mono-tech text-xs ${inputClass}`}
                            />
                          </td>
                          <td className="py-2.5 font-mono-tech">{p.stock}</td>
                          <td className="py-2.5 text-end">
                            <button
                              type="button"
                              onClick={() => {
                                deleteProduct(p.id);
                                showToast(`Deleted ${p.slug}`, "info");
                              }}
                              aria-label={`Delete ${p.slug}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#F16C7C] hover:bg-[#F16C7C]/15"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CATEGORIES */}
            {activeTab === "categories" && (
              <div className={`rounded-2xl p-5 space-y-4 ${cardClass}`}>
                <h2 className="text-lg font-bold">{t("admin.tabs.categories")}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {categories.map((c) => (
                    <div key={c.id} className={`rounded-xl p-4 border ${isLight ? "border-[#DCE2EE]" : "border-[#2A3447]"}`}>
                      <p className="font-bold">{getLocalizedText(c.name, locale)}</p>
                      <p className={`text-xs mt-1 ${mutedClass}`}>{getLocalizedText(c.description, locale)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* INVENTORY */}
            {activeTab === "inventory" && (
              <div className={`rounded-2xl p-5 space-y-4 ${cardClass}`}>
                <h2 className="text-lg font-bold">{t("admin.tabs.inventory")}</h2>
                <div className="space-y-2 max-h-[520px] overflow-y-auto">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
                        isLight ? "border-[#DCE2EE]" : "border-[#2A3447]"
                      }`}
                    >
                      <span className="text-sm font-semibold">{getLocalizedText(p.name, locale)}</span>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-mono-tech ${mutedClass}`}>Stock:</span>
                        <input
                          type="number"
                          min={0}
                          value={p.stock}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            updateProduct(p.id, {
                              stock: val,
                              variants: p.variants.map((v, i) => (i === 0 ? { ...v, stock: val } : v)),
                            });
                          }}
                          className={`w-20 rounded-lg px-2 py-1 font-mono-tech text-xs ${inputClass}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PROMOTIONS */}
            {activeTab === "promotions" && (
              <div className={`rounded-2xl p-5 space-y-4 ${cardClass}`}>
                <h2 className="text-lg font-bold">{t("admin.tabs.promotions")}</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newPromoCode.trim()) return;
                    createPromotion({
                      id: `promo-${Date.now()}`,
                      code: newPromoCode.trim().toUpperCase(),
                      title: {
                        fr: `Code ${newPromoCode.trim().toUpperCase()}`,
                        ar: `كود ${newPromoCode.trim().toUpperCase()}`,
                        en: `Code ${newPromoCode.trim().toUpperCase()}`,
                      },
                      description: { fr: "Promo Démo", ar: "عرض تجريبي", en: "Demo Promo" },
                      discountType: "percentage",
                      discountValue: Math.min(80, Math.max(1, Number(newPromoValue) || 10)),
                      minOrderMad: 500,
                      active: true,
                      appliesToCategories: "all",
                      expiresAt: "2027-12-31T23:59:59Z",
                    });
                    setNewPromoCode("");
                    showToast("Promo created", "success");
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    type="text"
                    value={newPromoCode}
                    onChange={(e) => setNewPromoCode(e.target.value)}
                    placeholder="CODE20"
                    className={`min-h-[40px] rounded-lg px-3 text-xs font-mono-tech ${inputClass}`}
                  />
                  <input
                    type="number"
                    min={1}
                    max={80}
                    value={newPromoValue}
                    onChange={(e) => setNewPromoValue(e.target.value)}
                    className={`min-h-[40px] w-20 rounded-lg px-3 text-xs ${inputClass}`}
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-lg bg-[#397BFF] px-4 text-xs font-semibold text-white"
                  >
                    + Promo (%)
                  </button>
                </form>

                <div className="space-y-2">
                  {promotions.map((pr) => (
                    <div
                      key={pr.id}
                      className={`flex items-center justify-between rounded-xl border p-3 ${
                        isLight ? "border-[#DCE2EE]" : "border-[#2A3447]"
                      }`}
                    >
                      <div>
                        <span className="font-mono-tech font-bold text-[#397BFF]">{pr.code}</span>
                        <span className={`ms-3 text-xs ${mutedClass}`}>
                          {pr.discountType === "percentage" ? `${pr.discountValue}%` : `${pr.discountValue} MAD`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updatePromotion(pr.id, { active: !pr.active })}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            pr.active ? "bg-[#32C48D]/20 text-[#32C48D]" : "bg-[#F16C7C]/20 text-[#F16C7C]"
                          }`}
                        >
                          {pr.active ? "Active" : "Paused"}
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePromotion(pr.id)}
                          className="text-[#F16C7C] p-1"
                          aria-label={`Delete ${pr.code}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CUSTOMERS */}
            {activeTab === "customers" && (
              <div className={`rounded-2xl p-5 space-y-4 ${cardClass}`}>
                <h2 className="text-lg font-bold">{t("admin.tabs.customers")}</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-start text-xs sm:text-sm">
                    <thead>
                      <tr className={`border-b ${isLight ? "border-[#DCE2EE]" : "border-[#2A3447]"}`}>
                        <th className="py-2 text-start">Client (Démo)</th>
                        <th className="py-2 text-start">Ville</th>
                        <th className="py-2 text-start">Commandes</th>
                        <th className="py-2 text-start">Total</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isLight ? "divide-[#DCE2EE]" : "divide-[#2A3447]"}`}>
                      {customers.map((c) => (
                        <tr key={c.id}>
                          <td className="py-2.5 font-semibold">{c.fullName}</td>
                          <td className="py-2.5">{c.city}</td>
                          <td className="py-2.5 font-mono-tech">{c.ordersCount}</td>
                          <td className="py-2.5 font-mono-tech">{formatMad(c.totalSpentMad, locale)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* REPORTS */}
            {activeTab === "reports" && (
              <div className={`rounded-2xl p-6 space-y-4 ${cardClass}`}>
                <h2 className="text-lg font-bold">{t("admin.tabs.reports")}</h2>
                <p className={`text-sm ${mutedClass}`}>
                  Export fictional demo datasets as UTF-8 CSV files.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => handleExportCsv("products")}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#397BFF] px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    <Download className="h-4 w-4" />
                    <span>{t("admin.exportCsv")} — Products</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportCsv("orders")}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#397BFF] px-4 py-2.5 text-xs font-semibold text-[#397BFF]"
                  >
                    <Download className="h-4 w-4" />
                    <span>{t("admin.exportCsv")} — Orders</span>
                  </button>
                </div>
              </div>
            )}

            {/* SETTINGS */}
            {activeTab === "settings" && (
              <div className={`rounded-2xl p-6 space-y-4 ${cardClass}`}>
                <h2 className="text-lg font-bold">{t("admin.tabs.settings")}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-medium mb-1 ${mutedClass}`}>Store Name</label>
                    <input
                      type="text"
                      value={settings.storeName}
                      onChange={(e) => updateSettings({ storeName: e.target.value })}
                      className={`min-h-[42px] w-full rounded-xl px-3 text-sm ${inputClass}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-xs font-medium mb-1 ${mutedClass}`}>
                      Free Shipping Threshold (MAD)
                    </label>
                    <input
                      type="number"
                      value={settings.freeShippingThresholdMad}
                      onChange={(e) =>
                        updateSettings({ freeShippingThresholdMad: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className={`min-h-[42px] w-full rounded-xl px-3 text-sm ${inputClass}`}
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.demoBannerVisible}
                    onChange={(e) => updateSettings({ demoBannerVisible: e.target.checked })}
                    className="accent-[#397BFF]"
                  />
                  <span>Show announcement bar on storefront</span>
                </label>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
