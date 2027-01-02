"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
} from "firebase/auth";
import {
  getAnalytics,
  isSupported as isAnalyticsSupported,
  type Analytics,
} from "firebase/analytics";

export const AUTH_REDIRECT_STORAGE_KEY = "opp_auth_redirect";
export const AUTH_REDIRECT_PENDING_KEY = "opp_google_redirect_pending";

function resolveAuthDomain(): string {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname;
    if (hostname && hostname !== "localhost" && hostname !== "127.0.0.1") {
      return window.location.host;
    }
  }
  return process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "";
}

const baseFirebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || undefined,
};

export const isFirebaseConfigured = Boolean(
  baseFirebaseConfig.apiKey &&
    baseFirebaseConfig.authDomain &&
    baseFirebaseConfig.projectId &&
    baseFirebaseConfig.appId
);

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let persistenceReadyPromise: Promise<void> | null = null;
let cachedAnalytics: Analytics | null = null;

function getFirebaseApp(): FirebaseApp {
  if (!isFirebaseConfigured) {
    throw new Error("FIREBASE_NOT_CONFIGURED");
  }
  if (cachedApp) return cachedApp;
  const runtimeConfig = {
    ...baseFirebaseConfig,
    authDomain: resolveAuthDomain() || baseFirebaseConfig.authDomain,
  };
  cachedApp = getApps().length > 0 ? getApp() : initializeApp(runtimeConfig);
  return cachedApp;
}

async function getConfiguredAuth(): Promise<Auth> {
  const app = getFirebaseApp();
  if (!cachedAuth) {
    cachedAuth = getAuth(app);
  }
  if (typeof window !== "undefined" && !persistenceReadyPromise) {
    persistenceReadyPromise = setPersistence(
      cachedAuth,
      browserLocalPersistence
    ).catch(() => undefined);
  }
  if (persistenceReadyPromise) {
    await persistenceReadyPromise;
  }
  return cachedAuth;
}

export interface GoogleSignInResult {
  idToken: string;
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export type GoogleSignInOutcome =
  | ({ redirected: false } & GoogleSignInResult)
  | { redirected: true };

function isSafeRelativeRedirect(raw?: string | null): raw is string {
  return Boolean(
    raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/\\")
  );
}

export function saveAuthRedirectPath(safeRedirect?: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (isSafeRelativeRedirect(safeRedirect)) {
      window.sessionStorage.setItem(AUTH_REDIRECT_STORAGE_KEY, safeRedirect);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function consumeAuthRedirectPath(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(AUTH_REDIRECT_STORAGE_KEY);
    if (raw) {
      window.sessionStorage.removeItem(AUTH_REDIRECT_STORAGE_KEY);
    }
    return isSafeRelativeRedirect(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function markPendingGoogleRedirect(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(AUTH_REDIRECT_PENDING_KEY, "1");
  } catch {
    // Ignore storage errors
  }
}

export function hasPendingGoogleRedirect(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(AUTH_REDIRECT_PENDING_KEY) === "1";
  } catch {
    return false;
  }
}

export function clearPendingGoogleRedirect(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(AUTH_REDIRECT_PENDING_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function isMobileBrowser(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  const ua = navigator.userAgent || "";
  if (
    /Android|iPhone|iPad|iPod|IEMobile|Opera Mini|Mobile|FBAN|FBAV|Instagram/i.test(
      ua
    )
  ) {
    return true;
  }
  try {
    if (window.matchMedia?.("(pointer: coarse)").matches) {
      return true;
    }
  } catch {
    // Ignore matchMedia errors
  }
  return false;
}

function shouldFallbackToRedirect(err: unknown): boolean {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code || "")
      : "";
  const msg = err instanceof Error ? err.message : String(err || "");

  if (
    code === "auth/popup-blocked" ||
    code === "auth/operation-not-supported-in-this-environment" ||
    code === "auth/internal-error"
  ) {
    return true;
  }

  return /window\.open|is not a function|popup|cross-origin|blocked/i.test(msg);
}

export async function signInWithGoogle(
  safeRedirect?: string | null
): Promise<GoogleSignInOutcome> {
  if (!isFirebaseConfigured) {
    throw new Error("FIREBASE_NOT_CONFIGURED");
  }

  if (safeRedirect) {
    saveAuthRedirectPath(safeRedirect);
  }

  const auth = await getConfiguredAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const canUsePopup =
    typeof window !== "undefined" &&
    typeof window.open === "function" &&
    !isMobileBrowser();

  if (!canUsePopup) {
    markPendingGoogleRedirect();
    await signInWithRedirect(auth, provider);
    return { redirected: true };
  }

  try {
    const credential = await signInWithPopup(auth, provider);
    const idToken = await credential.user.getIdToken(true);
    clearPendingGoogleRedirect();
    return {
      redirected: false,
      idToken,
      uid: credential.user.uid,
      email: credential.user.email,
      displayName: credential.user.displayName,
      photoURL: credential.user.photoURL,
    };
  } catch (err) {
    if (shouldFallbackToRedirect(err)) {
      if (safeRedirect) {
        saveAuthRedirectPath(safeRedirect);
      }
      markPendingGoogleRedirect();
      await signInWithRedirect(auth, provider);
      return { redirected: true };
    }
    throw err;
  }
}

export async function completeGoogleRedirectSignIn(options?: {
  allowCurrentUserFallback?: boolean;
}): Promise<GoogleSignInResult | null> {
  if (typeof window === "undefined" || !isFirebaseConfigured) {
    return null;
  }

  const auth = await getConfiguredAuth();
  const result = await getRedirectResult(auth);

  if (result && result.user) {
    const idToken = await result.user.getIdToken(true);
    return {
      idToken,
      uid: result.user.uid,
      email: result.user.email,
      displayName: result.user.displayName,
      photoURL: result.user.photoURL,
    };
  }

  if (options?.allowCurrentUserFallback) {
    if (typeof auth.authStateReady === "function") {
      await auth.authStateReady();
    }
    const currentUser = auth.currentUser;
    if (currentUser) {
      const idToken = await currentUser.getIdToken(true);
      return {
        idToken,
        uid: currentUser.uid,
        email: currentUser.email,
        displayName: currentUser.displayName,
        photoURL: currentUser.photoURL,
      };
    }
  }

  return null;
}

export async function signOutFirebaseIfConfigured(): Promise<void> {
  if (typeof window === "undefined" || !isFirebaseConfigured) return;
  try {
    const auth = await getConfiguredAuth();
    if (auth.currentUser) {
      await signOut(auth);
    }
  } catch {
    // Ignore Firebase sign-out errors
  }
}

export function getFriendlyAuthErrorMessage(
  err: unknown,
  locale: "bn" | "en"
): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code || "")
      : "";
  const status =
    typeof err === "object" && err !== null && "status" in err
      ? Number((err as { status?: unknown }).status)
      : undefined;
  const msg = err instanceof Error ? err.message : "";

  if (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request"
  ) {
    return locale === "bn"
      ? "Google লগইন বাতিল করা হয়েছে। চাইলে আবার চেষ্টা করুন।"
      : "Google Sign-In was cancelled. Please try again whenever you are ready.";
  }

  if (code === "auth/network-request-failed" || /timeout|network/i.test(msg)) {
    return locale === "bn"
      ? "সার্ভারের সাথে সংযোগে বিলম্ব হচ্ছে। অনুগ্রহ করে একটু পর আবার চেষ্টা করুন।"
      : "Connection to the server timed out. Please try again in a moment.";
  }

  if (code === "auth/account-exists-with-different-credential") {
    return locale === "bn"
      ? "এই ইমেইল দিয়ে ইতিমধ্যে অন্য উপায়ে অ্যাকাউন্ট রয়েছে। ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।"
      : "An account already exists with this email. Please sign in with your email and password.";
  }

  if (code === "auth/too-many-requests" || status === 429) {
    return locale === "bn"
      ? "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
      : "Too many sign-in attempts. Please wait a moment and try again.";
  }

  if (code === "auth/unauthorized-domain") {
    return locale === "bn"
      ? "এই ডোমেইনে Google লগইন অনুমোদিত নয়। অনুগ্রহ করে মোবাইল বা ইমেইল দিয়ে লগইন করুন।"
      : "Google Sign-In is not authorized for this domain yet. Please sign in with email or mobile.";
  }

  if (msg === "FIREBASE_NOT_CONFIGURED" || status === 503) {
    return locale === "bn"
      ? "এই মুহূর্তে Google লগইন চালু নেই। অনুগ্রহ করে মোবাইল বা ইমেইল দিয়ে লগইন করুন।"
      : "Google Sign-In is temporarily unavailable. Please sign in with your mobile or email.";
  }

  if (status === 401) {
    return locale === "bn"
      ? "Google টোকেন যাচাই করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
      : "Could not verify your Google session. Please try signing in again.";
  }

  return locale === "bn"
    ? "Google দিয়ে লগইন সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা মোবাইল/ইমেইল দিয়ে লগইন করুন।"
    : "We could not complete Google Sign-In. Please try again or sign in with your email or mobile number.";
}

function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const rawLocal = window.localStorage.getItem("opp_consent");
    if (rawLocal) {
      const parsed = JSON.parse(rawLocal) as { analytics?: boolean };
      return parsed.analytics === true;
    }
    const cookieMatch = document.cookie
      .split("; ")
      .find((row) => row.startsWith("opp_consent="));
    if (cookieMatch) {
      const decoded = decodeURIComponent(cookieMatch.split("=")[1] || "");
      const parsed = JSON.parse(decoded) as { analytics?: boolean };
      return parsed.analytics === true;
    }
  } catch {
    return false;
  }
  return false;
}

export async function initFirebaseAnalyticsIfConsented(): Promise<Analytics | null> {
  if (typeof window === "undefined") return null;
  if (!isFirebaseConfigured || !baseFirebaseConfig.measurementId) return null;
  if (!hasAnalyticsConsent()) return null;
  if (cachedAnalytics) return cachedAnalytics;

  try {
    const supported = await isAnalyticsSupported();
    if (!supported) return null;
    const app = getFirebaseApp();
    cachedAnalytics = getAnalytics(app);
    return cachedAnalytics;
  } catch {
    return null;
  }
}
