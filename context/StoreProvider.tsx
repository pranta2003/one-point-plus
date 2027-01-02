"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { CartItem, Product, SiteSettings } from "@/types";
import { SEED_SETTINGS } from "@/lib/mock-data";
import { api, type UserProfile } from "@/lib/api";
import {
  clearPendingGoogleRedirect,
  completeGoogleRedirectSignIn,
  consumeAuthRedirectPath,
  getFriendlyAuthErrorMessage,
  hasPendingGoogleRedirect,
  initFirebaseAnalyticsIfConsented,
  signInWithGoogle,
  signOutFirebaseIfConfigured,
  type GoogleSignInResult,
} from "@/lib/firebase";

let singletonRedirectResultPromise: Promise<GoogleSignInResult | null> | null = null;
let singletonRedirectHandled = false;

export type StoreLocale = "bn" | "en";

interface AddToCartInput {
  product: Product;
  colour?: string;
  size?: string;
  qty?: number;
  imageUrl?: string;
}

interface StoreContextValue {
  locale: StoreLocale;
  setLocale: (locale: StoreLocale) => void;
  toggleLocale: () => void;
  settings: SiteSettings;
  cart: CartItem[];
  cartSessionId: string;
  wishlist: string[];
  mounted: boolean;
  user: UserProfile | null;
  authToken: string | null;
  googleRedirectLoading: boolean;
  googleAuthError: string | null;
  clearGoogleAuthError: () => void;
  login: (identifier: string, password?: string) => Promise<void>;
  loginWithGoogle: (safeRedirect?: string | null) => Promise<{ redirected: boolean }>;
  register: (payload: {
    full_name: string;
    mobile: string;
    email?: string;
    password?: string;
    address?: string;
    district?: string;
  }) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile> & { password?: string }) => Promise<void>;
  logout: () => void;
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
  resetCartSession: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LOCALE_STORAGE_KEY = "opp_locale_v1";
const CART_STORAGE_KEY = "opp_cart_v1";
const CART_SESSION_STORAGE_KEY = "opp_cart_session";
const WISHLIST_STORAGE_KEY = "opp_wishlist_v1";
const USER_STORAGE_KEY = "opp_user_v1";
const TOKEN_STORAGE_KEY = "opp_token_v1";

function createCartSessionId(): string {
  return `opp-cart-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<StoreLocale>("bn");
  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartSessionId, setCartSessionId] = useState<string>("");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [googleRedirectLoading, setGoogleRedirectLoading] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const hasCartInteractedRef = React.useRef(false);

  const clearGoogleAuthError = useCallback(() => {
    setGoogleAuthError(null);
  }, []);

  useEffect(() => {
    let initialLocale: StoreLocale = "bn";
    let initialToken: string | null = null;
    let initialCart: CartItem[] = [];
    let initialSessionId = "";

    try {
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "bn" || savedLocale === "en") {
        initialLocale = savedLocale;
        setLocaleState(savedLocale);
      }
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        initialCart = JSON.parse(savedCart) as CartItem[];
        setCart(initialCart);
      }
      let savedSession = window.localStorage.getItem(CART_SESSION_STORAGE_KEY);
      if (!savedSession) {
        savedSession = createCartSessionId();
        window.localStorage.setItem(CART_SESSION_STORAGE_KEY, savedSession);
      }
      initialSessionId = savedSession;
      setCartSessionId(savedSession);
      const savedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        setWishlist(JSON.parse(savedWishlist) as string[]);
      }
      const savedUser = window.localStorage.getItem(USER_STORAGE_KEY);
      if (savedUser) {
        setUser(JSON.parse(savedUser) as UserProfile);
      }
      const savedToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
      if (savedToken) {
        initialToken = savedToken;
        setAuthToken(savedToken);
      }
    } catch {
      // Ignore storage read errors
    }
    setHydrated(true);

    // Single-consumer Firebase redirect resolution (Strict Mode safe)
    if (!singletonRedirectHandled) {
      const pendingRedirect = hasPendingGoogleRedirect();
      if (pendingRedirect && !initialToken) {
        setGoogleRedirectLoading(true);
      }

      if (!singletonRedirectResultPromise) {
        singletonRedirectResultPromise = completeGoogleRedirectSignIn({
          allowCurrentUserFallback: !initialToken,
        });
      }

      let active = true;
      singletonRedirectResultPromise
        .then(async (fbResult) => {
          if (!active) return;
          if (!fbResult) {
            if (pendingRedirect) {
              clearPendingGoogleRedirect();
            }
            singletonRedirectHandled = true;
            return;
          }

          setGoogleRedirectLoading(true);
          setGoogleAuthError(null);
          try {
            const res = await api.firebaseAuth(fbResult.idToken, {
              full_name: fbResult.displayName,
              email: fbResult.email,
            });
            if (!active) return;
            singletonRedirectHandled = true;
            clearPendingGoogleRedirect();
            setUser(res.user);
            setAuthToken(res.token);
            try {
              window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
              window.localStorage.setItem(TOKEN_STORAGE_KEY, res.token);
            } catch {
              // ignore storage write errors
            }

            if (initialCart.length > 0 && initialSessionId) {
              api.syncCart(
                {
                  session_id: initialSessionId,
                  items: initialCart.map((item) => ({
                    product_id: item.product_id,
                    size: item.size,
                    colour: item.colour,
                    qty: item.qty,
                  })),
                  customer_name: res.user.full_name || null,
                  customer_contact: res.user.mobile || res.user.email || null,
                },
                res.token
              );
            }

            const target = consumeAuthRedirectPath();
            if (target) {
              router.replace(target);
            }
          } catch (exchangeErr: unknown) {
            if (!active) return;
            singletonRedirectHandled = true;
            clearPendingGoogleRedirect();
            const status =
              typeof exchangeErr === "object" &&
              exchangeErr !== null &&
              "status" in exchangeErr
                ? Number((exchangeErr as { status?: unknown }).status)
                : undefined;
            console.error("[auth] Failed to complete Google profile sync", {
              status: status ?? "network",
              message:
                exchangeErr instanceof Error
                  ? exchangeErr.message
                  : String(exchangeErr),
            });
            setGoogleAuthError(
              getFriendlyAuthErrorMessage(exchangeErr, initialLocale)
            );
          }
        })
        .catch((redirectErr: unknown) => {
          if (!active) return;
          singletonRedirectHandled = true;
          clearPendingGoogleRedirect();
          console.error("[auth] Firebase getRedirectResult failed", {
            code:
              typeof redirectErr === "object" &&
              redirectErr !== null &&
              "code" in redirectErr
                ? String((redirectErr as { code?: unknown }).code)
                : "unknown",
            message:
              redirectErr instanceof Error
                ? redirectErr.message
                : String(redirectErr),
          });
          setGoogleAuthError(
            getFriendlyAuthErrorMessage(redirectErr, initialLocale)
          );
        })
        .finally(() => {
          if (active) {
            setGoogleRedirectLoading(false);
          }
        });

      return () => {
        active = false;
      };
    }
  }, [router]);

  useEffect(() => {
    api
      .getPublicSettings()
      .then((pub) => {
        if (!pub) return;
        setSettings((prev) => ({
          ...prev,
          delivery_inside_dhaka_tk:
            pub.delivery_inside_dhaka ?? prev.delivery_inside_dhaka_tk,
          delivery_outside_dhaka_tk:
            pub.delivery_outside_dhaka ?? prev.delivery_outside_dhaka_tk,
          cod_enabled: pub.cod_enabled ?? prev.cod_enabled ?? true,
          announcement_en: pub.announcement_en || prev.announcement_en,
          announcement_bn: pub.announcement_bn || prev.announcement_bn,
          announcement_bar_bn: pub.announcement_bn || prev.announcement_bar_bn,
          contact_phone: pub.support_phone ?? prev.contact_phone,
          support_phone: pub.support_phone ?? prev.support_phone,
          support_email: pub.support_email ?? prev.support_email,
        }));
      })
      .catch(() => undefined);

    initFirebaseAnalyticsIfConsented().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = locale;
    if (locale !== "en") return;

    const applyEnglishTitle = () => {
      const path = window.location.pathname;
      const enTitles: Record<string, string> = {
        "/": "One Point Plus | Men's & Baby Clothing - Cash on Delivery Bangladesh",
        "/shop": "Shop | One Point Plus",
        "/checkout": "Checkout | One Point Plus",
        "/contact": "Contact & Order Help | One Point Plus",
        "/messages": "Customer Messages | One Point Plus",
        "/profile": "Profile & Orders | One Point Plus",
        "/admin": "Owner Admin Console | One Point Plus",
        "/about": "About Us | One Point Plus",
        "/delivery-cod": "Delivery & Cash on Delivery | One Point Plus",
        "/fabric-guide": "Fabric Guide | One Point Plus",
      };
      const target = enTitles[path]
        ? enTitles[path]
        : /[\u0980-\u09FF]/.test(document.title)
          ? `${(path.split("/").filter(Boolean).pop() || "Store")
              .split("-")
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(" ")} | One Point Plus`
          : null;
      if (target && document.title !== target) {
        document.title = target;
      }
    };

    applyEnglishTitle();
    const titleEl = document.querySelector("title");
    const observer = titleEl
      ? new MutationObserver(() => applyEnglishTitle())
      : null;
    if (titleEl && observer) {
      observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }
    window.addEventListener("popstate", applyEnglishTitle);
    const timer = window.setTimeout(applyEnglishTitle, 100);
    return () => {
      observer?.disconnect();
      window.removeEventListener("popstate", applyEnglishTitle);
      window.clearTimeout(timer);
    };
  }, [locale, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (user) {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [user, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (authToken) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, authToken);
      } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [authToken, hydrated]);

  const login = useCallback(async (identifier: string, password?: string) => {
    const res = await api.login({ identifier, password });
    setUser(res.user);
    setAuthToken(res.token);
  }, []);

  const loginWithGoogle = useCallback(async (safeRedirect?: string | null) => {
    setGoogleAuthError(null);
    const fbResult = await signInWithGoogle(safeRedirect);
    if (fbResult.redirected) {
      return { redirected: true };
    }
    const res = await api.firebaseAuth(fbResult.idToken, {
      full_name: fbResult.displayName,
      email: fbResult.email,
    });
    setUser(res.user);
    setAuthToken(res.token);
    return { redirected: false };
  }, []);

  const register = useCallback(
    async (payload: {
      full_name: string;
      mobile: string;
      email?: string;
      password?: string;
      address?: string;
      district?: string;
    }) => {
      const res = await api.register(payload);
      setUser(res.user);
      setAuthToken(res.token);
    },
    []
  );

  const updateProfile = useCallback(
    async (patch: Partial<UserProfile> & { password?: string }) => {
      const updated = await api.updateMe(patch, authToken || undefined);
      setUser(updated);
    },
    [authToken]
  );

  const logout = useCallback(() => {
    setUser(null);
    setAuthToken(null);
    setGoogleAuthError(null);
    clearPendingGoogleRedirect();
    signOutFirebaseIfConfigured().catch(() => undefined);
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY);
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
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
    if (!hydrated || !cartSessionId) return;
    if (cart.length === 0 && !hasCartInteractedRef.current) return;

    const timer = window.setTimeout(() => {
      hasCartInteractedRef.current = true;
      api.syncCart(
        {
          session_id: cartSessionId,
          items: cart.map((item) => ({
            product_id: item.product_id,
            size: item.size,
            colour: item.colour,
            qty: item.qty,
          })),
          customer_name: user?.full_name || null,
          customer_contact: user?.mobile || user?.email || null,
        },
        authToken
      );
    }, 800);

    return () => window.clearTimeout(timer);
  }, [cart, hydrated, cartSessionId, user, authToken]);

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
    ({ product, colour, size, qty = 1, imageUrl }: AddToCartInput) => {
      hasCartInteractedRef.current = true;
      const defaultVariant = product.variants[0];
      const chosenColour =
        colour !== undefined ? colour : defaultVariant?.colour || "";
      const chosenSize = size || defaultVariant?.size || "L";
      const key = `${product.id}__${chosenColour}__${chosenSize}`;
      const primaryImage =
        imageUrl || product.images.find((img) => img.url)?.url || "";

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
    hasCartInteractedRef.current = true;
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter((item) => item.key !== key);
      }
      return prev.map((item) => (item.key === key ? { ...item, qty } : item));
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    hasCartInteractedRef.current = true;
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    hasCartInteractedRef.current = false;
    setCart([]);
  }, []);

  const resetCartSession = useCallback(() => {
    const nextId = createCartSessionId();
    setCartSessionId(nextId);
    hasCartInteractedRef.current = false;
    try {
      window.localStorage.setItem(CART_SESSION_STORAGE_KEY, nextId);
    } catch {
      // ignore
    }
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
      cartSessionId,
      wishlist,
      mounted: hydrated,
      user,
      authToken,
      googleRedirectLoading,
      googleAuthError,
      clearGoogleAuthError,
      login,
      loginWithGoogle,
      register,
      updateProfile,
      logout,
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
      resetCartSession,
      toggleWishlist,
      isWishlisted,
    }),
    [
      locale,
      setLocale,
      toggleLocale,
      settings,
      cart,
      cartSessionId,
      wishlist,
      hydrated,
      user,
      authToken,
      googleRedirectLoading,
      googleAuthError,
      clearGoogleAuthError,
      login,
      loginWithGoogle,
      register,
      updateProfile,
      logout,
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
      resetCartSession,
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
