import React from "react";
import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Operations Console — One Point Plus",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OperationsConsolePage() {
  return <AdminShell />;
}
