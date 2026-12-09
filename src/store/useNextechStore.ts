"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type {
  AdminSettings,
  Category,
  DeliveryMethod,
  Order,
  OrderStatus,
  PaymentMethod,
  PersistedStoreState,
  Product,
  Promotion,
} from "@/types";
import { createInitialStoreState, STORE_SCHEMA_VERSION } from "@/data/seed";
import { calculateCartSummary, getProductEffectiveAvailability } from "@/lib/catalog-utils";

const STORAGE_KEY = "nextech-bses-demo-v1";

const safeLocalStorage: StateStorage = {
  getItem: (name: string): string | null => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Handle quota exceeded or disabled storage gracefully
    }
  },
  removeItem: (name: string): void => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

export interface PlaceOrderInput {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
}

export interface NextechStore extends PersistedStoreState {
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;

  // Cart Actions
  addToCart: (productId: string, variantId?: string, quantity?: number) => { ok: boolean; reason?: string };
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  applyPromoCode: (code: string | null) => { ok: boolean; reason?: string };

  // Wishlist Actions
  toggleWishlist: (productId: string) => boolean;
  clearWishlist: () => void;

  // Comparison Actions
  toggleCompare: (productId: string) => { ok: boolean; added: boolean; reason?: string };
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;

  // Checkout Simulation
  placeSimulatedOrder: (input: PlaceOrderInput) => { ok: boolean; order?: Order; reason?: string };

  // Admin CRUD Actions
  createProduct: (product: Product) => void;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;

  createCategory: (category: Category) => void;
  updateCategory: (categoryId: string, patch: Partial<Category>) => void;
  deleteCategory: (categoryId: string) => void;

  createPromotion: (promo: Promotion) => void;
  updatePromotion: (promoId: string, patch: Partial<Promotion>) => void;
  deletePromotion: (promoId: string) => void;

  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateSettings: (patch: Partial<AdminSettings>) => void;
  resetDemoState: () => void;
}

const initialState = createInitialStoreState();

export const useNextechStore = create<NextechStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),

      addToCart: (productId, variantId, quantity = 1) => {
        const state = get();
        const product = state.products.find((p) => p.id === productId);
        if (!product) return { ok: false, reason: "PRODUCT_NOT_FOUND" };

        const variant =
          (variantId ? product.variants.find((v) => v.id === variantId) : product.variants[0]) ??
          product.variants[0];
        if (!variant || variant.stock <= 0) {
          return { ok: false, reason: "OUT_OF_STOCK" };
        }

        const safeQty = Math.max(1, Math.floor(quantity));
        const existingIndex = state.cart.findIndex(
          (item) => item.productId === productId && item.variantId === variant.id
        );

        const nextCart = [...state.cart];
        if (existingIndex >= 0) {
          const existing = nextCart[existingIndex];
          if (existing) {
            const targetQty = Math.min(variant.stock, existing.quantity + safeQty);
            nextCart[existingIndex] = { ...existing, quantity: targetQty };
          }
        } else {
          nextCart.push({
            productId,
            variantId: variant.id,
            quantity: Math.min(variant.stock, safeQty),
            addedAt: new Date().toISOString(),
          });
        }

        set({ cart: nextCart });
        return { ok: true };
      },

      updateCartQuantity: (productId, variantId, quantity) => {
        const state = get();
        if (quantity <= 0) {
          set({
            cart: state.cart.filter(
              (item) => !(item.productId === productId && item.variantId === variantId)
            ),
          });
          return;
        }
        const product = state.products.find((p) => p.id === productId);
        const variant = product?.variants.find((v) => v.id === variantId);
        const maxStock = variant ? Math.max(1, variant.stock) : 99;
        const clamped = Math.min(maxStock, Math.max(1, Math.floor(quantity)));

        set({
          cart: state.cart.map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity: clamped }
              : item
          ),
        });
      },

      removeFromCart: (productId, variantId) => {
        set((state) => ({
          cart: state.cart.filter(
            (item) => !(item.productId === productId && item.variantId === variantId)
          ),
        }));
      },

      clearCart: () => set({ cart: [], appliedPromoCode: null }),

      applyPromoCode: (code) => {
        if (!code || !code.trim()) {
          set({ appliedPromoCode: null });
          return { ok: true };
        }
        const normalized = code.trim().toUpperCase();
        const promo = get().promotions.find(
          (p) => p.active && p.code.toUpperCase() === normalized
        );
        if (!promo) {
          return { ok: false, reason: "INVALID_PROMO" };
        }
        set({ appliedPromoCode: promo.code });
        return { ok: true };
      },

      toggleWishlist: (productId) => {
        const exists = get().wishlist.includes(productId);
        set((state) => ({
          wishlist: exists
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId],
        }));
        return !exists;
      },

      clearWishlist: () => set({ wishlist: [] }),

      toggleCompare: (productId) => {
        const current = get().compareIds;
        if (current.includes(productId)) {
          set({ compareIds: current.filter((id) => id !== productId) });
          return { ok: true, added: false };
        }
        if (current.length >= 4) {
          return { ok: false, added: false, reason: "COMPARE_LIMIT_REACHED" };
        }
        set({ compareIds: [...current, productId] });
        return { ok: true, added: true };
      },

      removeFromCompare: (productId) => {
        set((state) => ({
          compareIds: state.compareIds.filter((id) => id !== productId),
        }));
      },

      clearCompare: () => set({ compareIds: [] }),

      placeSimulatedOrder: (input) => {
        const state = get();
        const summary = calculateCartSummary(
          state.cart,
          state.products,
          state.promotions,
          state.appliedPromoCode,
          input.deliveryMethod,
          state.settings
        );

        if (summary.validItems.length === 0) {
          return { ok: false, reason: "EMPTY_CART" };
        }

        const now = new Date();
        const randomCode = Math.floor(1000 + Math.random() * 9000);
        const reference = `NT-${now.getFullYear()}-${randomCode}`;
        const orderId = `ord-${now.getTime()}`;

        const newOrder: Order = {
          id: orderId,
          reference,
          createdAt: now.toISOString(),
          status: "confirmed",
          customer: {
            fullName: input.fullName,
            phone: input.phone,
            city: input.city,
            address: input.address,
            notes: input.notes,
          },
          deliveryMethod: input.deliveryMethod,
          paymentMethod: input.paymentMethod,
          promoCode: state.appliedPromoCode ?? undefined,
          subtotalMad: summary.subtotalMad,
          discountMad: summary.discountMad,
          shippingMad: summary.shippingMad,
          totalMad: summary.totalMad,
          items: summary.validItems.map((entry) => ({
            productId: entry.product.id,
            variantId: entry.variant.id,
            productName: entry.product.name,
            variantName: entry.variant.name,
            sku: entry.variant.sku,
            unitPriceMad: entry.unitPriceMad,
            quantity: entry.item.quantity,
            image: entry.product.images[0] ?? "/images/products/aetheris-x1-titanium-pro.webp",
          })),
        };

        // Deduct simulated inventory
        const updatedProducts = state.products.map((product) => {
          const orderedForProduct = summary.validItems.filter(
            (entry) => entry.product.id === product.id
          );
          if (orderedForProduct.length === 0) return product;

          const updatedVariants = product.variants.map((variant) => {
            const match = orderedForProduct.find((e) => e.variant.id === variant.id);
            if (!match) return variant;
            return {
              ...variant,
              stock: Math.max(0, variant.stock - match.item.quantity),
            };
          });

          const totalStock = updatedVariants.reduce((sum, v) => sum + v.stock, 0);
          const nextProduct: Product = {
            ...product,
            variants: updatedVariants,
            stock: totalStock,
          };
          nextProduct.availability = getProductEffectiveAvailability(nextProduct);
          return nextProduct;
        });

        set({
          products: updatedProducts,
          orders: [newOrder, ...state.orders],
          cart: [],
          appliedPromoCode: null,
        });

        return { ok: true, order: newOrder };
      },

      createProduct: (product) => {
        set((state) => ({
          products: [product, ...state.products],
        }));
      },

      updateProduct: (productId, patch) => {
        set((state) => ({
          products: state.products.map((p) => {
            if (p.id !== productId) return p;
            const updated: Product = { ...p, ...patch };
            if (patch.variants) {
              updated.stock = patch.variants.reduce((sum, v) => sum + Math.max(0, v.stock), 0);
            }
            updated.availability = getProductEffectiveAvailability(updated);
            return updated;
          }),
        }));
      },

      deleteProduct: (productId) => {
        set((state) => ({
          products: state.products.filter((p) => p.id !== productId),
          cart: state.cart.filter((item) => item.productId !== productId),
          wishlist: state.wishlist.filter((id) => id !== productId),
          compareIds: state.compareIds.filter((id) => id !== productId),
        }));
      },

      createCategory: (category) => {
        set((state) => ({
          categories: [...state.categories, category],
        }));
      },

      updateCategory: (categoryId, patch) => {
        set((state) => ({
          categories: state.categories.map((c) => (c.id === categoryId ? { ...c, ...patch } : c)),
        }));
      },

      deleteCategory: (categoryId) => {
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== categoryId),
        }));
      },

      createPromotion: (promo) => {
        set((state) => ({
          promotions: [promo, ...state.promotions],
        }));
      },

      updatePromotion: (promoId, patch) => {
        set((state) => ({
          promotions: state.promotions.map((p) => (p.id === promoId ? { ...p, ...patch } : p)),
        }));
      },

      deletePromotion: (promoId) => {
        set((state) => ({
          promotions: state.promotions.filter((p) => p.id !== promoId),
        }));
      },

      updateOrderStatus: (orderId, status) => {
        set((state) => ({
          orders: state.orders.map((o) => (o.id === orderId ? { ...o, status } : o)),
        }));
      },

      updateSettings: (patch) => {
        set((state) => ({
          settings: { ...state.settings, ...patch },
        }));
      },

      resetDemoState: () => {
        const fresh = createInitialStoreState();
        set({
          ...fresh,
          hasHydrated: true,
        });
      },
    }),
    {
      name: STORAGE_KEY,
      version: STORE_SCHEMA_VERSION,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({
        schemaVersion: state.schemaVersion,
        products: state.products,
        categories: state.categories,
        promotions: state.promotions,
        orders: state.orders,
        customers: state.customers,
        cart: state.cart,
        wishlist: state.wishlist,
        compareIds: state.compareIds,
        appliedPromoCode: state.appliedPromoCode,
        settings: state.settings,
        lastResetAt: state.lastResetAt,
      }),
      migrate: (persistedState: unknown, version: number) => {
        if (
          !persistedState ||
          typeof persistedState !== "object" ||
          version !== STORE_SCHEMA_VERSION
        ) {
          return createInitialStoreState();
        }
        const candidate = persistedState as Partial<PersistedStoreState>;
        if (!Array.isArray(candidate.products) || !Array.isArray(candidate.categories)) {
          return createInitialStoreState();
        }
        return {
          ...createInitialStoreState(),
          ...candidate,
          schemaVersion: STORE_SCHEMA_VERSION,
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
