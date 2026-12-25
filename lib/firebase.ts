"use client";

import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getAnalytics, isSupported as isAnalyticsSupported, type Analytics } from "firebase/analytics";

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
    throw new Error(
      "Firebase is not configured yet. Please add NEXT_PUBLIC_FIREBASE_* environment variables."
    );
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

export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  if (!isFirebaseConfigured) {
    throw new Error(
      "Google Sign-In is not configured yet. Please set NEXT_PUBLIC_FIREBASE_* environment variables."
    );
  }
  const app = getFirebaseApp();
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const credential = await signInWithPopup(auth, provider);
  const idToken = await credential.user.getIdToken();

  return {
    idToken,
    uid: credential.user.uid,
    email: credential.user.email,
    displayName: credential.user.displayName,
    photoURL: credential.user.photoURL,
  };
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
