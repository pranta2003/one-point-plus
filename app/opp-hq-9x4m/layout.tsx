import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Operations Console — One Point Plus",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function OperationsConsoleLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      data-isolated-console="true"
      className="min-h-screen bg-[#FFFBF4] text-[#16221F] antialiased"
    >
      {children}
    </div>
  );
}
