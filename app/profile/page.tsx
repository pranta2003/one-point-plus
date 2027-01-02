"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShoppingBag,
  User as UserIcon,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import {
  consumeAuthRedirectPath,
  getFriendlyAuthErrorMessage,
} from "@/lib/firebase";
import { ProfileShell } from "@/components/profile/ProfileShell";

function getSafeRedirect(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return null;
  }
  return raw;
}

function GoogleGlyph() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.05 21.22 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.02 14.03a7.18 7.18 0 0 1 0-4.06V6.83H1.01a12 12 0 0 0 0 10.34l4.01-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.79 0 3.4.62 4.67 1.82l3.5-3.5C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.78 1.01 6.83l4.01 3.14c.98-2.95 3.73-5.22 6.98-5.22Z"
      />
    </svg>
  );
}

function ProfilePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    user,
    authToken,
    mounted,
    googleRedirectLoading,
    googleAuthError,
    clearGoogleAuthError,
    login,
    loginWithGoogle,
    register,
    locale,
  } = useStore();

  const safeRedirect = getSafeRedirect(searchParams.get("redirect"));
  const isCheckoutRedirect = Boolean(
    safeRedirect && safeRedirect.startsWith("/checkout")
  );

  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [signupForm, setSignupForm] = useState({
    full_name: "",
    identifier: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (mounted && user && authToken) {
      const target = safeRedirect || consumeAuthRedirectPath();
      if (target) {
        router.replace(target);
      }
    }
  }, [mounted, user, authToken, safeRedirect, router]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-20 text-center">
        <p className="text-[14px] text-[var(--color-text-muted)]">
          {locale === "bn" ? "লোড হচ্ছে..." : "Loading..."}
        </p>
      </div>
    );
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!identifier.trim()) {
      setErrorMsg(
        locale === "bn"
          ? "অনুগ্রহ করে মোবাইল নম্বর অথবা ইমেইল দিন।"
          : "Please enter your email or mobile number."
      );
      return;
    }
    setLoading(true);
    try {
      await login(identifier.trim(), password);
      setSuccessMsg(
        locale === "bn" ? "সফলভাবে লগইন হয়েছে!" : "Signed in successfully!"
      );
      if (safeRedirect) {
        router.replace(safeRedirect);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setErrorMsg(
        msg ||
          (locale === "bn"
            ? "লগইন ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
            : "Sign in failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const fullName = signupForm.full_name.trim();
    const idVal = signupForm.identifier.trim();
    if (!fullName || !idVal) {
      setErrorMsg(
        locale === "bn"
          ? "অনুগ্রহ করে পূর্ণ নাম এবং মোবাইল বা ইমেইল দিন।"
          : "Please enter your full name and email or mobile number."
      );
      return;
    }
    const isEmail = idVal.includes("@");
    setLoading(true);
    try {
      await register({
        full_name: fullName,
        mobile: isEmail ? "" : idVal,
        email: isEmail ? idVal : undefined,
        password: signupForm.password || undefined,
      });
      setSuccessMsg(
        locale === "bn"
          ? "অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে!"
          : "Account created successfully!"
      );
      if (safeRedirect) {
        router.replace(safeRedirect);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setErrorMsg(
        msg ||
          (locale === "bn"
            ? "অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।"
            : "Could not create account. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg("");
    clearGoogleAuthError();
    setSuccessMsg("");
    setGoogleLoading(true);
    try {
      const result = await loginWithGoogle(safeRedirect);
      if (result.redirected) {
        // Browser is navigating to Google OAuth redirect; keep calm status without errors
        return;
      }
      const target = consumeAuthRedirectPath() || safeRedirect;
      setSuccessMsg(
        locale === "bn"
          ? "Google দিয়ে সফলভাবে লগইন হয়েছে!"
          : "Signed in with Google!"
      );
      if (target) {
        router.replace(target);
      }
    } catch (err: unknown) {
      setErrorMsg(getFriendlyAuthErrorMessage(err, locale));
    } finally {
      setGoogleLoading(false);
    }
  };

  const displayedError = errorMsg || googleAuthError;

  const inputClass =
    "w-full h-11 bg-[#FFFFFF] border border-[#D8CEBD] rounded-xl text-[14px] text-[#16221F] placeholder:text-[#737373] transition-colors focus:outline-none focus:border-[#16221F] focus:ring-2 focus:ring-[#16221F]/10";

  if (!user && googleRedirectLoading) {
    return (
      <div
        data-google-redirect-loading="true"
        className="mx-auto max-w-[520px] px-4 py-20"
      >
        <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-2xl p-8 text-center space-y-4 shadow-[0_8px_28px_rgba(22,34,31,0.06)]">
          <Loader2
            className="h-8 w-8 animate-spin text-[#0F4C4B] mx-auto"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <h1 className="text-[19px] font-bold text-[#16221F]">
            {locale === "bn"
              ? "Google অ্যাকাউন্ট যাচাই হচ্ছে..."
              : "Completing Google sign-in..."}
          </h1>
          <p className="text-[13.5px] text-[#574D43]">
            {locale === "bn"
              ? "অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন, আপনার প্রোফাইল তৈরি হচ্ছে।"
              : "Please wait a moment while we verify your Google account."}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[1000px] px-4 sm:px-6 py-10 sm:py-16">
        <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-3xl overflow-hidden shadow-[0_12px_40px_rgba(22,34,31,0.08)] grid grid-cols-1 md:grid-cols-12 min-h-[560px]">
          {/* Left Panel (Desktop Only): Editorial Menswear Photo */}
          <div
            data-auth-photo-panel="true"
            className="hidden md:flex md:col-span-5 relative bg-[#16221F] overflow-hidden flex-col justify-between p-8 text-[#F5F1EA]"
          >
            <img
              src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80"
              alt="One Point Plus Editorial Menswear"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#16221F]/80 via-[#16221F]/15 to-transparent"
            />
            <div className="relative z-10 flex items-center gap-2.5">
              <img
                src="/images/brand/opp-mark-light.png"
                alt="1P+"
                width={44}
                height={34}
                className="h-9 w-auto object-contain"
              />
              <span className="font-display text-[17px] font-bold tracking-[0.06em] uppercase text-[#F5F1EA]">
                One Point Plus
              </span>
            </div>

            <div className="relative z-10">
              <h2 className="text-[24px] font-bold leading-snug tracking-tight text-[#F5F1EA]">
                {locale === "bn"
                  ? "পরিচ্ছন্ন ও আভিজাত্য"
                  : "Tailored Everyday Style"}
              </h2>
            </div>
          </div>

          {/* Right Panel: Sign In First -> Create Account Swap */}
          <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-[var(--opp-bg)]">
            <div className="max-w-[380px] w-full mx-auto space-y-6">
              {isCheckoutRedirect && (
                <div
                  data-checkout-auth-banner="true"
                  className="p-3.5 bg-[#FFF5EA] border border-[#0F4C4B]/35 text-[#16221F] rounded-xl text-[13px] font-medium flex items-center gap-2.5"
                >
                  <ShoppingBag className="h-4 w-4 text-[#0F4C4B] shrink-0" />
                  <span>
                    {locale === "bn"
                      ? "চেকআউট সম্পন্ন করতে অনুগ্রহ করে আগে লগইন করুন"
                      : "Please sign in to proceed to checkout"}
                  </span>
                </div>
              )}

              {displayedError && (
                <div
                  role="alert"
                  className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-[13px] flex items-center gap-2"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{displayedError}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-[13px] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                {authMode === "signin" ? (
                  <motion.div
                    key="signin"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-5"
                  >
                    <div className="space-y-1">
                      <h1 className="text-[26px] font-bold tracking-tight text-[#16221F]">
                        {locale === "bn" ? "লগইন" : "Sign In"}
                      </h1>
                      <p className="text-[13px] text-[#525252]">
                        {locale === "bn"
                          ? "আপনার অর্ডার এবং প্রোফাইল দেখতে লগইন করুন।"
                          : "Access your saved details and order history."}
                      </p>
                    </div>

                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="signin-identifier"
                          className="block text-[12.5px] font-semibold text-[#16221F]"
                        >
                          {locale === "bn" ? "ইমেইল বা মোবাইল নম্বর" : "Email or BD Mobile"}
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#737373]" />
                          <input
                            id="signin-identifier"
                            type="text"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder={
                              locale === "bn"
                                ? "01712345678 অথবা ইমেইল"
                                : "01712345678 or you@example.com"
                            }
                            required
                            className={`${inputClass} pl-10 pr-4`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="signin-password"
                          className="block text-[12.5px] font-semibold text-[#16221F]"
                        >
                          {locale === "bn" ? "পাসওয়ার্ড" : "Password"}
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#737373]" />
                          <input
                            id="signin-password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className={`${inputClass} pl-10 pr-10`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword
                                ? locale === "bn"
                                  ? "পাসওয়ার্ড লুকান"
                                  : "Hide password"
                                : locale === "bn"
                                  ? "পাসওয়ার্ড দেখুন"
                                  : "Show password"
                            }
                            className="absolute right-3 top-3 text-[#737373] hover:text-[#16221F]"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading || googleLoading}
                        className="w-full h-11 bg-[#16221F] text-[#F5F1EA] font-semibold rounded-xl text-[14px] hover:bg-[#242424] active:scale-[0.99] transition-all disabled:opacity-50"
                      >
                        {loading
                          ? locale === "bn"
                            ? "অপেক্ষা করুন..."
                            : "Signing in..."
                          : locale === "bn"
                            ? "লগইন করুন"
                            : "Sign In"}
                      </button>
                    </form>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-[#E5E0D8]" />
                      <span className="mx-3 text-[12px] font-medium text-[#737373]">
                        {locale === "bn" ? "অথবা" : "or"}
                      </span>
                      <div className="flex-grow border-t border-[#E5E0D8]" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={loading || googleLoading}
                      className="w-full h-11 bg-[var(--opp-surface-elevated)] border border-[var(--opp-border)] text-[var(--opp-ink)] font-semibold rounded-[2px] text-[14px] flex items-center justify-center gap-2.5 hover:bg-[var(--opp-surface)] active:scale-[0.99] transition-all disabled:opacity-50"
                    >
                      <GoogleGlyph />
                      <span>
                        {googleLoading
                          ? locale === "bn"
                            ? "সংযোগ হচ্ছে..."
                            : "Connecting..."
                          : locale === "bn"
                            ? "Google দিয়ে চালিয়ে যান"
                            : "Continue with Google"}
                      </span>
                    </button>

                    <p className="text-center text-[13px] text-[#525252] pt-1">
                      {locale === "bn" ? "অ্যাকাউন্ট নেই?" : "Don't have an account?"}{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("signup");
                          setErrorMsg("");
                          setSuccessMsg("");
                        }}
                        className="font-semibold text-[#16221F] underline underline-offset-4 hover:text-[#0F4C4B]"
                      >
                        {locale === "bn" ? "নতুন অ্যাকাউন্ট খুলুন" : "Create account"}
                      </button>
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="signup"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-5"
                  >
                    <div className="space-y-1">
                      <h1 className="text-[26px] font-bold tracking-tight text-[#16221F]">
                        {locale === "bn" ? "নতুন অ্যাকাউন্ট" : "Create Account"}
                      </h1>
                      <p className="text-[13px] text-[#525252]">
                        {locale === "bn"
                          ? "দ্রুত চেকআউট ও অর্ডার ট্র্যাকিংয়ের জন্য অ্যাকাউন্ট খুলুন।"
                          : "Join One Point Plus for faster checkout and order updates."}
                      </p>
                    </div>

                    <form onSubmit={handleSignupSubmit} className="space-y-3.5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="signup-name"
                          className="block text-[12.5px] font-semibold text-[#16221F]"
                        >
                          {locale === "bn" ? "পূর্ণ নাম" : "Full Name"}
                        </label>
                        <div className="relative">
                          <UserIcon className="absolute left-3.5 top-3 h-4 w-4 text-[#737373]" />
                          <input
                            id="signup-name"
                            type="text"
                            value={signupForm.full_name}
                            onChange={(e) =>
                              setSignupForm({ ...signupForm, full_name: e.target.value })
                            }
                            placeholder={
                              locale === "bn" ? "আপনার পূর্ণ নাম" : "Your full name"
                            }
                            required
                            className={`${inputClass} pl-10 pr-4`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="signup-identifier"
                          className="block text-[12.5px] font-semibold text-[#16221F]"
                        >
                          {locale === "bn" ? "ইমেইল বা মোবাইল নম্বর" : "Email or BD Mobile"}
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#737373]" />
                          <input
                            id="signup-identifier"
                            type="text"
                            value={signupForm.identifier}
                            onChange={(e) =>
                              setSignupForm({ ...signupForm, identifier: e.target.value })
                            }
                            placeholder={
                              locale === "bn"
                                ? "01712345678 অথবা ইমেইল"
                                : "01712345678 or you@example.com"
                            }
                            required
                            className={`${inputClass} pl-10 pr-4`}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="signup-password"
                          className="block text-[12.5px] font-semibold text-[#16221F]"
                        >
                          {locale === "bn" ? "পাসওয়ার্ড" : "Password"}
                        </label>
                        <div className="relative">
                          <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#737373]" />
                          <input
                            id="signup-password"
                            type={showPassword ? "text" : "password"}
                            value={signupForm.password}
                            onChange={(e) =>
                              setSignupForm({ ...signupForm, password: e.target.value })
                            }
                            placeholder={
                              locale === "bn" ? "কমপক্ষে ৬ অক্ষর" : "At least 6 characters"
                            }
                            className={`${inputClass} pl-10 pr-10`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword
                                ? locale === "bn"
                                  ? "পাসওয়ার্ড লুকান"
                                  : "Hide password"
                                : locale === "bn"
                                  ? "পাসওয়ার্ড দেখুন"
                                  : "Show password"
                            }
                            className="absolute right-3 top-3 text-[#737373] hover:text-[#16221F]"
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading || googleLoading}
                        className="w-full h-11 bg-[#16221F] text-[#F5F1EA] font-semibold rounded-xl text-[14px] hover:bg-[#242424] active:scale-[0.99] transition-all disabled:opacity-50"
                      >
                        {loading
                          ? locale === "bn"
                            ? "তৈরি হচ্ছে..."
                            : "Creating account..."
                          : locale === "bn"
                            ? "অ্যাকাউন্ট তৈরি করুন"
                            : "Create Account"}
                      </button>
                    </form>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-[#E5E0D8]" />
                      <span className="mx-3 text-[12px] font-medium text-[#737373]">
                        {locale === "bn" ? "অথবা" : "or"}
                      </span>
                      <div className="flex-grow border-t border-[#E5E0D8]" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={loading || googleLoading}
                      className="w-full h-11 bg-[var(--opp-surface-elevated)] border border-[var(--opp-border)] text-[var(--opp-ink)] font-semibold rounded-[2px] text-[14px] flex items-center justify-center gap-2.5 hover:bg-[var(--opp-surface)] active:scale-[0.99] transition-all disabled:opacity-50"
                    >
                      <GoogleGlyph />
                      <span>
                        {googleLoading
                          ? locale === "bn"
                            ? "সংযোগ হচ্ছে..."
                            : "Connecting..."
                          : locale === "bn"
                            ? "Google দিয়ে চালিয়ে যান"
                            : "Continue with Google"}
                      </span>
                    </button>

                    <p className="text-center text-[13px] text-[#525252] pt-1">
                      {locale === "bn" ? "ইতিমধ্যে অ্যাকাউন্ট আছে?" : "Already have an account?"}{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("signin");
                          setErrorMsg("");
                          setSuccessMsg("");
                        }}
                        className="font-semibold text-[#16221F] underline underline-offset-4 hover:text-[#0F4C4B]"
                      >
                        {locale === "bn" ? "লগইন করুন" : "Sign in"}
                      </button>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Logged In: Modular Daraz/FB/IG Profile Shell */
  return <ProfileShell user={user} />;
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[960px] px-4 py-20 text-center">
          <p className="text-[14px] text-[var(--color-text-muted)]">
            লোড হচ্ছে...
          </p>
        </div>
      }
    >
      <ProfilePageContent />
    </Suspense>
  );
}
