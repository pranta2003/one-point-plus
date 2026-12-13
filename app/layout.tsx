import type { Metadata } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreProvider";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "One Point Plus | মেনস ও বেবি ক্লথিং - ক্যাশ অন ডেলিভারি বাংলাদেশ",
    template: "%s | One Point Plus",
  },
  description:
    "One Point Plus বাংলাদেশের অনলাইন ক্লথিং ব্র্যান্ড। পোলো টি-শার্ট (৬৫০ টাকা), ক্যাজুয়াল টি-শার্ট (৬০০ টাকা), উইন্টার হুডি (৯৫০ টাকা), ফরমাল শার্ট ও বেবি ক্লথিং। সারা দেশে ক্যাশ অন ডেলিভারি।",
  openGraph: {
    type: "website",
    locale: "bn_BD",
    siteName: "One Point Plus",
    title: "One Point Plus | ভালো মানের পোশাক, সঠিক দামে, নিশ্চিন্তে কেনাকাটা",
    description:
      "সারা দেশে ক্যাশ অন ডেলিভারি: ঢাকার ভিতরে ৮০ টাকা, ঢাকার বাইরে ১২০ টাকা।",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      suppressHydrationWarning
      className={`${hindSiliguri.variable} ${inter.variable} h-full`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-canvas text-ink antialiased"
      >
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
