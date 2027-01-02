"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";
import {
  getAnalytics,
  isSupported as isAnalyticsSupported,
  type Analytics,
} from "firebase/analytics";

export const AUTH_REDIRECT_STORAGE_KEY = "opp_auth_redirect";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || undefined,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let cachedApp: FirebaseApp | null = null;
let cachedAnalytics: Analytics | null = null;

function getFirebaseApp(): FirebaseApp {
  if (!isFirebaseConfigured) {
    throw new Error("FIREBASE_NOT_CONFIGURED");
  }
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  return cachedApp;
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

export function isMobileBrowser(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  const ua = navigator.userAgent || "";
  if (/Android|iPhone|iPad|iPod|IEMobile|Opera Mini|Mobile|FBAN|FBAV|Instagram/i.test(ua)) {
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

  const app = getFirebaseApp();
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const canUsePopup =
    typeof window !== "undefined" &&
    typeof window.open === "function" &&
    !isMobileBrowser();

  if (!canUsePopup) {
    await signInWithRedirect(auth, provider);
    return { redirected: true };
  }

  try {
    const credential = await signInWithPopup(auth, provider);
    const idToken = await credential.user.getIdToken();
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
      await signInWithRedirect(auth, provider);
      return { redirected: true };
    }
    throw err;
  }
}

export async function completeGoogleRedirectSignIn(): Promise<GoogleSignInResult | null> {
  if (typeof window === "undefined" || !isFirebaseConfigured) {
    return null;
  }
  const app = getFirebaseApp();
  const auth = getAuth(app);
  const result = await getRedirectResult(auth);
  if (!result || !result.user) {
    return null;
  }
  const idToken = await result.user.getIdToken();
  return {
    idToken,
    uid: result.user.uid,
    email: result.user.email,
    displayName: result.user.displayName,
    photoURL: result.user.photoURL,
  };
}

export function getFriendlyAuthErrorMessage(
  err: unknown,
  locale: "bn" | "en"
): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code?: unknown }).code || "")
      : "";
  const msg = err instanceof Error ? err.message : "";

  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return locale === "bn"
      ? "Google লগইন বাতিল করা হয়েছে। চাইলে আবার চেষ্টা করুন।"
      : "Google Sign-In was cancelled. Please try again whenever you are ready.";
  }

  if (code === "auth/network-request-failed") {
    return locale === "bn"
      ? "ইন্টারনেট সংযোগে সমস্যা হচ্ছে। অনুগ্রহ করে সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।"
      : "Network connection issue. Please check your internet and try again.";
  }

  if (code === "auth/account-exists-with-different-credential") {
    return locale === "bn"
      ? "এই ইমেইল দিয়ে ইতিমধ্যে অন্য উপায়ে অ্যাকাউন্ট রয়েছে। ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন।"
      : "An account already exists with this email. Please sign in with your email and password.";
  }

  if (code === "auth/too-many-requests") {
    return locale === "bn"
      ? "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
      : "Too many sign-in attempts. Please wait a moment and try again.";
  }

  if (msg === "FIREBASE_NOT_CONFIGURED") {
    return locale === "bn"
      ? "এই মুহূর্তে Google লগইন চালু নেই। অনুগ্রহ করে মোবাইল বা ইমেইল দিয়ে লগইন করুন।"
      : "Google Sign-In is temporarily unavailable. Please sign in with your mobile or email.";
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
  if (!isFirebaseConfigured || !firebaseConfig.measurementId) return null;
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
