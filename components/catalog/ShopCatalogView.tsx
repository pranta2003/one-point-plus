"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Heart, RotateCcw } from "lucide-react";
import type { Product } from "@/types";
import { api } from "@/lib/api";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "@/lib/mock-data";
import { useStore } from "@/context/StoreProvider";
import { ProductGrid } from "./ProductGrid";

interface ShopCatalogViewProps {
  initialCategorySlug?: string;
}

const FABRIC_OPTIONS = [
  "all",
  "Fleece",
  "Wool",
  "Pique",
  "Cotton",
  "Linen",
  "Silk",
] as const;

export function ShopCatalogView({
  initialCategorySlug = "all",
}: ShopCatalogViewProps) {
  const searchParams = useSearchParams();
  const { locale, wishlist } = useStore();

  const urlQuery = searchParams.get("q") ?? "";
  const urlCategory = searchParams.get("category") ?? "";
  const urlFabric = searchParams.get("fabric") ?? "all";
  const urlWishlist = searchParams.get("wishlist") === "1";
  const urlOffers = searchParams.get("filter") === "offers";
  const urlSort = searchParams.get("sort") ?? "newest";

  const resolvedInitialCategory =
    initialCategorySlug !== "all"
      ? initialCategorySlug
      : urlCategory || "all";

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [categorySlug, setCategorySlug] = useState<string>(resolvedInitialCategory);
  const [fabric, setFabric] = useState<string>(urlFabric);
  const [colour, setColour] = useState<string>("all");
  const [priceMode, setPriceMode] = useState<"all" | "fixed" | "inbox">("all");
  const [sortBy, setSortBy] = useState<string>(urlSort);
  const [wishlistOnly, setWishlistOnly] = useState<boolean>(urlWishlist);
  const [offersOnly, setOffersOnly] = useState<boolean>(urlOffers);
  const [searchText, setSearchText] = useState<string>(urlQuery);

  useEffect(() => {
    setCategorySlug(
      initialCategorySlug !== "all"
        ? initialCategorySlug
        : urlCategory || "all"
    );
  }, [initialCategorySlug, urlCategory]);

  useEffect(() => {
    setFabric(urlFabric);
  }, [urlFabric]);

  useEffect(() => {
    setSearchText(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    setWishlistOnly(urlWishlist);
  }, [urlWishlist]);

  useEffect(() => {
    setOffersOnly(urlOffers);
  }, [urlOffers]);

  useEffect(() => {
    setSortBy(urlSort);
  }, [urlSort]);

  useEffect(() => {
    let active = true;
    api
      .getProducts()
      .then((res) => {
        if (active && res.items.length > 0) {
          setProducts(res.items);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const availableColours = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      for (const v of p.variants) {
        if (v.colour && v.colour.trim().length > 0) {
          set.add(v.colour);
        }
      }
    }
    return Array.from(set).sort();
  }, [products]);

  const activeCategory = useMemo(
    () => SEED_CATEGORIES.find((c) => c.slug === categorySlug),
    [categorySlug]
  );

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => p.is_active);

    if (categorySlug && categorySlug !== "all") {
      if (categorySlug === "men") {
        list = list.filter((p) => {
          const cat =
            p.category ?? SEED_CATEGORIES.find((c) => c.id === p.category_id);
          return cat?.slug !== "babys-clothing";
        });
      } else {
        list = list.filter((p) => {
          const cat =
            p.category ?? SEED_CATEGORIES.find((c) => c.id === p.category_id);
          return cat?.slug === categorySlug;
        });
      }
    }

    if (fabric !== "all") {
      list = list.filter(
        (p) => p.fabric.toLowerCase() === fabric.toLowerCase()
      );
    }

    if (colour !== "all") {
      list = list.filter((p) =>
        p.variants.some((v) => v.colour.toLowerCase() === colour.toLowerCase())
      );
    }

    if (priceMode === "fixed") {
      list = list.filter((p) => p.price_tk !== null);
    } else if (priceMode === "inbox") {
      list = list.filter((p) => p.price_tk === null);
    }

    if (wishlistOnly) {
      list = list.filter((p) => wishlist.includes(p.id));
    }

    if (offersOnly) {
      list = list.filter(
        (p) =>
          (typeof p.discount_percent === "number" && p.discount_percent > 0) ||
          (typeof p.original_price_tk === "number" &&
            p.price_tk !== null &&
            p.original_price_tk > p.price_tk)
      );
    }

    if (searchText.trim().length > 0) {
      const q = searchText.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name_bn.toLowerCase().includes(q) ||
          p.name_en.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.description_bn.toLowerCase().includes(q)
      );
    }

    if (sortBy === "price_asc") {
      list = [...list].sort(
        (a, b) => (a.price_tk ?? 999999) - (b.price_tk ?? 999999)
      );
    } else if (sortBy === "price_desc") {
      list = [...list].sort((a, b) => (b.price_tk ?? -1) - (a.price_tk ?? -1));
    } else {
      list = [...list].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }

    return list;
  }, [
    products,
    categorySlug,
    fabric,
    colour,
    priceMode,
    wishlistOnly,
    offersOnly,
    wishlist,
    searchText,
    sortBy,
  ]);

  const resetFilters = () => {
    setCategorySlug(initialCategorySlug);
    setFabric("all");
    setColour("all");
    setPriceMode("all");
    setSortBy("newest");
    setWishlistOnly(false);
    setOffersOnly(false);
    setSearchText("");
  };

  const hasActiveFilters =
    fabric !== "all" ||
    colour !== "all" ||
    priceMode !== "all" ||
    wishlistOnly ||
    offersOnly ||
    searchText.trim().length > 0 ||
    (initialCategorySlug === "all" && categorySlug !== "all");

  const pageHeading = activeCategory
    ? locale === "bn"
      ? activeCategory.name_bn
      : activeCategory.name_en
    : categorySlug === "men"
      ? locale === "bn"
        ? "ছেলেদের কালেকশন"
        : "Men's Collection"
      : offersOnly
        ? locale === "bn"
          ? "বিশেষ অফার কালেকশন"
          : "Special Offers"
        : locale === "bn"
          ? "সব পোশাক কালেকশন"
          : "All Clothing Collection";

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Breadcrumb & Page Heading */}
      <div className="border-b border-[var(--color-border)] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="text-[12px] text-[var(--color-text-muted)] mb-1 flex items-center gap-1.5"
          >
            <Link href="/" className="hover:underline">
              {locale === "bn" ? "হোম" : "Home"}
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/shop" className="hover:underline">
              {locale === "bn" ? "শপ" : "Shop"}
            </Link>
            {activeCategory && (
              <>
                <span aria-hidden="true">/</span>
                <span className="text-[var(--color-text)] font-medium">
                  {locale === "bn"
                    ? activeCategory.name_bn
                    : activeCategory.name_en}
                </span>
              </>
            )}
          </nav>

          <h1 className="text-[24px] sm:text-[30px] font-bold text-[var(--color-text)]">
            {pageHeading}
          </h1>
        </div>

        <p className="text-[13px] font-medium text-[var(--color-text-muted)] tabular-nums">
          {locale === "bn"
            ? `${filteredProducts.length}টি পণ্য দেখানো হচ্ছে`
            : `Showing ${filteredProducts.length} items`}
        </p>
      </div>

      {/* Unified Page-Level Filter Control Bar */}
      <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div>
          <label
            htmlFor="filter-category"
            className="block text-[12px] font-semibold text-[var(--color-text)] mb-1"
          >
            {locale === "bn" ? "ক্যাটাগরি" : "Category"}
          </label>
          <select
            id="filter-category"
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="h-10 w-full px-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[16px] text-[var(--color-text)]"
          >
            <option value="all">
              {locale === "bn" ? "সব ক্যাটাগরি" : "All Categories"}
            </option>
            <option value="men">
              {locale === "bn" ? "সব ছেলেদের পোশাক" : "All Men's Clothing"}
            </option>
            {SEED_CATEGORIES.map((c) => (
              <option key={c.id} value={c.slug}>
                {locale === "bn" ? c.name_bn : c.name_en}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-fabric"
            className="block text-[12px] font-semibold text-[var(--color-text)] mb-1"
          >
            {locale === "bn" ? "ফ্যাব্রিক" : "Fabric"}
          </label>
          <select
            id="filter-fabric"
            value={fabric}
            onChange={(e) => setFabric(e.target.value)}
            className="h-10 w-full px-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[16px] text-[var(--color-text)]"
          >
            {FABRIC_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "all"
                  ? locale === "bn"
                    ? "সব ফ্যাব্রিক"
                    : "All Fabrics"
                  : opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-color"
            className="block text-[12px] font-semibold text-[var(--color-text)] mb-1"
          >
            {locale === "bn" ? "রঙ" : "Colour"}
          </label>
          <select
            id="filter-color"
            value={colour}
            onChange={(e) => setColour(e.target.value)}
            className="h-10 w-full px-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[16px] text-[var(--color-text)]"
          >
            <option value="all">
              {locale === "bn" ? "সব রঙ" : "All Colours"}
            </option>
            {availableColours.map((col) => (
              <option key={col} value={col}>
                {col}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-price"
            className="block text-[12px] font-semibold text-[var(--color-text)] mb-1"
          >
            {locale === "bn" ? "দাম" : "Price"}
          </label>
          <select
            id="filter-price"
            value={priceMode}
            onChange={(e) =>
              setPriceMode(e.target.value as "all" | "fixed" | "inbox")
            }
            className="h-10 w-full px-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[16px] text-[var(--color-text)]"
          >
            <option value="all">
              {locale === "bn" ? "সব দাম" : "All Prices"}
            </option>
            <option value="fixed">
              {locale === "bn" ? "নির্ধারিত দাম" : "Fixed Price (Tk)"}
            </option>
            <option value="inbox">
              {locale === "bn" ? "ইনবক্সে দাম জানুন" : "Price by Inbox"}
            </option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-sort"
            className="block text-[12px] font-semibold text-[var(--color-text)] mb-1"
          >
            {locale === "bn" ? "সাজান" : "Sort"}
          </label>
          <select
            id="filter-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-10 w-full px-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[16px] text-[var(--color-text)]"
          >
            <option value="newest">
              {locale === "bn" ? "নতুন আগে" : "Newest"}
            </option>
            <option value="price_asc">
              {locale === "bn" ? "কম থেকে বেশি দাম" : "Price: Low to High"}
            </option>
            <option value="price_desc">
              {locale === "bn" ? "বেশি থেকে কম দাম" : "Price: High to Low"}
            </option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWishlistOnly((prev) => !prev)}
            aria-pressed={wishlistOnly}
            className={`h-10 flex-1 px-3 border rounded-[var(--radius-sm)] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-[background-color,border-color,color] duration-150 ease-out ${
              wishlistOnly
                ? "bg-[var(--color-primary)] text-[var(--color-primary-contrast)] border-[var(--color-primary)]"
                : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-border-strong)]"
            }`}
          >
            <Heart className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>{locale === "bn" ? "পছন্দ" : "Saved"}</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              aria-label={locale === "bn" ? "ফিল্টার রিসেট" : "Reset filters"}
              className="h-10 w-10 shrink-0 border border-[var(--color-border)] bg-[var(--color-bg)] rounded-[var(--radius-sm)] inline-flex items-center justify-center text-[var(--color-text)] hover:border-[var(--color-border-strong)]"
            >
              <RotateCcw
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      <ProductGrid
        products={filteredProducts}
        onResetFilters={resetFilters}
        priorityCount={4}
        loading={catalogLoading}
      />
    </div>
  );
}
