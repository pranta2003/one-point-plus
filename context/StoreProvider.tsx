"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItem, Product, SiteSettings } from "@/types";
import { SEED_SETTINGS } from "@/lib/mock-data";
import { api } from "@/lib/api";

export type StoreLocale = "bn" | "en";

interface AddToCartInput {
  product: Product;
  colour?: string;
  size?: string;
  qty?: number;
}

interface StoreContextValue {
  locale: StoreLocale;
  setLocale: (locale: StoreLocale) => void;
  toggleLocale: () => void;
  settings: SiteSettings;
  cart: CartItem[];
  wishlist: string[];
  mounted: boolean;
  cartCount: number;
  wishlistCount: number;
  cartSubtotalTk: number;
  hasInboxItems: boolean;
  isCartOpen: boolean;
  isMobileMenuOpen: boolean;
  quickViewProduct: Product | null;
  setCartOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  addToCart: (input: AddToCartInput) => void;
  updateCartQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LOCALE_STORAGE_KEY = "opp_locale_v1";
const CART_STORAGE_KEY = "opp_cart_v1";
const WISHLIST_STORAGE_KEY = "opp_wishlist_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<StoreLocale>("bn");
  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    try {
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "bn" || savedLocale === "en") {
        setLocaleState(savedLocale);
      }
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setCart(JSON.parse(savedCart) as CartItem[]);
      }
      const savedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        setWishlist(JSON.parse(savedWishlist) as string[]);
      }
    } catch {
      // Ignore storage read errors
    }
    setHydrated(true);

    api
      .getSettings()
      .then((loaded) => setSettings(loaded))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
      document.documentElement.lang = locale;
    } catch {
      // Ignore storage write errors
    }
  }, [locale, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage write errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage write errors
    }
  }, [wishlist, hydrated]);

  const setLocale = useCallback((next: StoreLocale) => {
    setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === "bn" ? "en" : "bn"));
  }, []);

  const openQuickView = useCallback((product: Product) => {
    setQuickViewProduct(product);
  }, []);

  const closeQuickView = useCallback(() => {
    setQuickViewProduct(null);
  }, []);

  const addToCart = useCallback(
    ({ product, colour, size, qty = 1 }: AddToCartInput) => {
      const defaultVariant = product.variants[0];
      const chosenColour = colour || defaultVariant?.colour || "Default";
      const chosenSize = size || defaultVariant?.size || "L";
      const key = `${product.id}__${chosenColour}__${chosenSize}`;
      const primaryImage = product.images.find((img) => img.url)?.url || "";

      setCart((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex >= 0) {
          const next = [...prev];
          next[existingIndex] = {
            ...next[existingIndex],
            qty: next[existingIndex].qty + qty,
          };
          return next;
        }
        return [
          ...prev,
          {
            key,
            product_id: product.id,
            slug: product.slug,
            name_bn: product.name_bn,
            name_en: product.name_en,
            price_tk: product.price_tk,
            colour: chosenColour,
            size: chosenSize,
            qty,
            image_url: primaryImage,
          },
        ];
      });
      setCartOpen(true);
    },
    []
  );

  const updateCartQty = useCallback((key: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter((item) => item.key !== key);
      }
      return prev.map((item) => (item.key === key ? { ...item, qty } : item));
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const cartCount = useMemo(
    () => (hydrated ? cart.reduce((sum, item) => sum + item.qty, 0) : 0),
    [cart, hydrated]
  );

  const wishlistCount = useMemo(
    () => (hydrated ? wishlist.length : 0),
    [wishlist, hydrated]
  );

  const cartSubtotalTk = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + (item.price_tk !== null ? item.price_tk * item.qty : 0),
        0
      ),
    [cart]
  );

  const hasInboxItems = useMemo(
    () => cart.some((item) => item.price_tk === null),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      settings,
      cart,
      wishlist,
      mounted: hydrated,
      cartCount,
      wishlistCount,
      cartSubtotalTk,
      hasInboxItems,
      isCartOpen,
      isMobileMenuOpen,
      quickViewProduct,
      setCartOpen,
      setMobileMenuOpen,
      openQuickView,
      closeQuickView,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
    }),
    [
      locale,
      setLocale,
      toggleLocale,
      settings,
      cart,
      wishlist,
      hydrated,
      cartCount,
      wishlistCount,
      cartSubtotalTk,
      hasInboxItems,
      isCartOpen,
      isMobileMenuOpen,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
