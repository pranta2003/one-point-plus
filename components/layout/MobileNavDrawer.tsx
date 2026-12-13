"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Drawer } from "@heroui/react";
import { ChevronDown, ChevronRight, MessageCircle, X } from "lucide-react";
import { getEnabledNavigation } from "@/config/navigation";
import { useStore } from "@/context/StoreProvider";
import { getFacebookPageUrl } from "@/lib/facebook";

export function MobileNavDrawer() {
  const { settings, isMobileMenuOpen, setMobileMenuOpen } = useStore();
  const [expandedId, setExpandedId] = useState<string | null>("categories");

  const navItems = getEnabledNavigation();
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  const close = () => setMobileMenuOpen(false);

  return (
    <Drawer isOpen={isMobileMenuOpen} onOpenChange={setMobileMenuOpen}>
      <Drawer.Backdrop isDismissable>
        <Drawer.Content
          placement="left"
          className="rounded-none max-w-[320px] w-full bg-[var(--color-bg)] border-r border-[var(--color-border)]"
        >
          <Drawer.Dialog className="p-0 flex flex-col h-full">
            <Drawer.Header className="flex items-center justify-between px-4 py-3 bg-[var(--color-header)] text-[var(--color-header-text)] border-b border-[var(--color-border)]">
              <Drawer.Heading className="font-brand text-[16px] font-bold tracking-[0.04em] text-[var(--color-header-text)]">
                ONE POINT PLUS
              </Drawer.Heading>
              <button
                type="button"
                onClick={close}
                aria-label="মেনু বন্ধ করুন"
                className="inline-flex items-center justify-center h-11 w-11 text-[var(--color-header-text)] hover:opacity-80"
              >
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </Drawer.Header>

            <Drawer.Body className="p-0 overflow-y-auto flex-1">
              <nav aria-label="মোবাইল মেনু">
                <ul className="divide-y divide-[var(--color-border)]">
                  {navItems.map((item) => {
                    const hasSubs = item.subcategories.length > 0;
                    const isExpanded = expandedId === item.id;
                    return (
                      <li key={item.id}>
                        <div className="flex items-center justify-between">
                          <Link
                            href={item.href}
                            onClick={close}
                            className="flex-1 px-4 py-3.5 text-[14px] font-medium text-[var(--color-text)]"
                          >
                            {item.label_en}
                            <span className="block text-[12px] font-normal text-[var(--color-text-muted)]">
                              {item.label_bn}
                            </span>
                          </Link>
                          {hasSubs && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : item.id)
                              }
                              aria-label={`${item.label_en} সাব-ক্যাটাগরি`}
                              aria-expanded={isExpanded}
                              className="inline-flex items-center justify-center h-12 w-12 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                            >
                              {isExpanded ? (
                                <ChevronDown
                                  className="h-4 w-4"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                              ) : (
                                <ChevronRight
                                  className="h-4 w-4"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          )}
                        </div>

                        {hasSubs && isExpanded && (
                          <ul className="bg-[var(--color-surface)] border-t border-[var(--color-border)] divide-y divide-[var(--color-border)]/60">
                            {item.subcategories.map((sub) => (
                              <li key={sub.href + sub.label_en}>
                                <Link
                                  href={sub.href}
                                  onClick={close}
                                  className="block px-6 py-2.5 text-[13px] text-[var(--color-text)] hover:bg-[var(--color-bg)]"
                                >
                                  {sub.label_bn}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="border-t border-[var(--color-border)] px-4 py-4 space-y-2 text-[13px]">
                <Link
                  href="/delivery-cod"
                  onClick={close}
                  className="block py-1.5 text-[var(--color-text)] hover:underline"
                >
                  ক্যাশ অন ডেলিভারি ও ডেলিভারি চার্জ
                </Link>
                <Link
                  href="/about"
                  onClick={close}
                  className="block py-1.5 text-[var(--color-text)] hover:underline"
                >
                  আমাদের সম্পর্কে (About)
                </Link>
                <Link
                  href="/contact"
                  onClick={close}
                  className="block py-1.5 text-[var(--color-text)] hover:underline"
                >
                  অর্ডার হেল্প ও যোগাযোগ
                </Link>
                <Link
                  href="/admin"
                  onClick={close}
                  className="block py-1.5 text-[var(--color-text-muted)] hover:underline"
                >
                  Owner Admin Panel
                </Link>
              </div>
            </Drawer.Body>

            <Drawer.Footer className="p-4 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
              <a
                href={fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[var(--color-fb)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[var(--radius-sm)] hover:opacity-95"
              >
                <MessageCircle
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>অর্ডার করতে ফেসবুক ইনবক্স করুন</span>
              </a>
            </Drawer.Footer>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
