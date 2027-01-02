"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Truck,
  ZoomIn,
} from "lucide-react";
import type { Product } from "@/types";
import { api } from "@/lib/api";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk, toBanglaDigits } from "@/lib/format";
import { isPanjabiProduct } from "@/lib/panjabi";
import { buildFacebookInboxMessage, getFacebookPageUrl } from "@/lib/facebook";
import { RealPhotoSlot } from "./RealPhotoSlot";
import { ShimmerImage } from "@/components/ui/ShimmerImage";

interface ProductDetailViewProps {
  initialProduct: Product;
}

const DEFAULT_MENS_SIZES = ["S", "M", "L", "XL", "XXL"];

function getLocalizedColorLabel(colour: string, locale: "bn" | "en"): string {
  if (locale !== "bn") return colour;
  const key = colour.trim().toLowerCase();
  if (key === "olive green") return "অলিভ গ্রিন";
  if (key === "royal blue") return "রয়্যাল ব্লু";
  return colour;
}

function findImageIndexForColor(
  images: Array<{ url: string; alt_text: string }>,
  colour: string
): number {
  const c = colour.trim().toLowerCase();
  if (!c) return -1;
  if (c.includes("blue")) {
    const idx = images.findIndex(
      (img) =>
        img.url.toLowerCase().includes("blue") ||
        img.alt_text.toLowerCase().includes("blue")
    );
    if (idx >= 0) return idx;
  }
  if (c.includes("olive") || c.includes("green")) {
    const idx = images.findIndex(
      (img) =>
        img.url.toLowerCase().includes("olive-main") ||
        img.url.toLowerCase().includes("olive") ||
        img.alt_text.toLowerCase().includes("olive")
    );
    if (idx >= 0) return idx;
  }
  return -1;
}

export function ProductDetailView({ initialProduct }: ProductDetailViewProps) {
  const router = useRouter();
  const { locale, settings, addToCart, toggleWishlist, isWishlisted } =
    useStore();

  const [product, setProduct] = useState<Product>(initialProduct);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [copiedInboxMsg, setCopiedInboxMsg] = useState(false);

  const colorOptions = useMemo(() => {
    const seen = new Map<string, string | null>();
    for (const v of product.variants) {
      const colour = (v.colour || "").trim();
      if (!colour) continue;
      if (!seen.has(colour)) {
        seen.set(colour, v.colour_hex ?? null);
      }
    }
    return Array.from(seen.entries()).map(([colour, colour_hex]) => ({
      colour,
      colour_hex,
    }));
  }, [product.variants]);

  const showColorSelector = colorOptions.length > 1;

  const sizeOptions = useMemo(() => {
    const isBaby =
      product.category?.slug === "babys-clothing" ||
      product.category_id === "cat-baby";
    const variantSizes = Array.from(
      new Set(product.variants.map((v) => v.size))
    );
    if (isBaby) {
      return variantSizes.length > 0 ? variantSizes : ["0-6M", "6-12M", "1-2Y"];
    }
    const merged = [...DEFAULT_MENS_SIZES];
    for (const s of variantSizes) {
      if (!merged.includes(s)) merged.push(s);
    }
    return merged;
  }, [product]);

  const [selectedColour, setSelectedColour] = useState<string>(
    colorOptions[0]?.colour ?? ""
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    sizeOptions[0] ?? "L"
  );
  const [qty, setQty] = useState(1);

  useEffect(() => {
    api
      .getProductBySlug(initialProduct.slug)
      .then((fresh) => {
        if (fresh) setProduct(fresh);
      })
      .catch(() => undefined);
  }, [initialProduct.slug]);

  const images = product.images.slice(0, 6);
  const activeImage = images[activeImageIdx] ?? images[0];
  const title = locale === "bn" ? product.name_bn : product.name_en;
  const categoryName = product.category
    ? locale === "bn"
      ? product.category.name_bn
      : product.category.name_en
    : locale === "bn"
      ? "কালেকশন"
      : "Collection";
  const categoryHref = product.category
    ? `/shop/${product.category.slug}`
    : "/shop";
  const wishlisted = isWishlisted(product.id);
  const fbUrl = getFacebookPageUrl(settings.facebook_page_url);

  const handleSelectColor = (colour: string) => {
    setSelectedColour(colour);
    const matchedIdx = findImageIndexForColor(images, colour);
    if (matchedIdx >= 0) {
      setActiveImageIdx(matchedIdx);
      setIsZoomed(false);
    }
  };

  const hasDiscount =
    typeof product.original_price_tk === "number" &&
    product.original_price_tk > 0 &&
    product.price_tk !== null &&
    product.original_price_tk > product.price_tk;

  const handleBuyNow = () => {
    addToCart({
      product,
      colour: showColorSelector ? selectedColour : "",
      size: selectedSize,
      qty,
      imageUrl: activeImage?.url,
    });
    router.push("/checkout");
  };

  const handleCopyInboxOrder = async () => {
    const text = buildFacebookInboxMessage({
      productNameBn: product.name_bn,
      productNameEn: product.name_en,
      priceTk: product.price_tk,
      colour: selectedColour,
      size: selectedSize,
      qty,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedInboxMsg(true);
      window.setTimeout(() => setCopiedInboxMsg(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-3 sm:px-6 py-6 sm:py-10">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="text-[12px] text-[var(--color-text-muted)] mb-6 flex items-center gap-1.5 flex-wrap"
      >
        <Link href="/" className="hover:underline">
          {locale === "bn" ? "হোম" : "Home"}
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={categoryHref} className="hover:underline">
          {categoryName}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[var(--color-text)] font-medium">{title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left 7 cols: 5-6 Same-Garment Angle Strip + Zoomable 3:4 Viewer */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3">
          {/* Thumbnails */}
          <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:w-20 shrink-0 no-scrollbar">
            {images.map((img, idx) => {
              const active = idx === activeImageIdx;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setActiveImageIdx(idx);
                    setIsZoomed(false);
                  }}
                  aria-label={img.alt_text}
                  aria-pressed={active}
                  className={`w-16 sm:w-full aspect-[3/4] shrink-0 overflow-hidden border transition-[border-color] duration-150 ease-out ${
                    active
                      ? "border-[var(--color-pine)] ring-1 ring-[var(--color-pine)]"
                      : "border-[var(--color-border)] opacity-75 hover:opacity-100"
                  }`}
                >
                  <div
                    className="h-full w-full"
                    style={
                      img.zoomScale && img.zoomScale > 1
                        ? { transform: `scale(${img.zoomScale})` }
                        : undefined
                    }
                  >
                    <ShimmerImage
                      src={img.url}
                      alt={img.alt_text}
                      width={80}
                      height={107}
                      containerClassName="h-full w-full"
                      imgClassName={`h-full w-full object-cover ${img.cropPosition ?? "object-top"}`}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Main 3:4 Viewer with Click-to-Zoom */}
          <div className="flex-1 min-w-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsZoomed((z) => !z)}
                aria-label={
                  locale === "bn"
                    ? "ছবি জুম করুন"
                    : "Toggle garment detail zoom"
                }
                aria-pressed={isZoomed}
                className="block w-full text-left overflow-hidden cursor-zoom-in"
              >
                <RealPhotoSlot
                  url={activeImage?.url ?? ""}
                  alt={activeImage?.alt_text ?? title}
                  productName={title}
                  fabric={product.fabric}
                  cropPosition={activeImage?.cropPosition}
                  zoomScale={
                    isZoomed
                      ? Math.max(1.45, (activeImage?.zoomScale ?? 1) * 1.3)
                      : activeImage?.zoomScale
                  }
                  priority
                />
              </button>
              <span className="pointer-events-none absolute bottom-3 right-3 h-8 px-2.5 bg-[var(--color-bg)]/90 border border-[var(--color-border)] inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--color-text)]">
                <ZoomIn className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {isZoomed
                    ? locale === "bn"
                      ? "জুম কমান"
                      : "Reset"
                    : locale === "bn"
                      ? "জুম করে দেখুন"
                      : "Click to Zoom"}
                </span>
              </span>
            </div>
            {activeImage?.alt_text && (
              <p className="mt-2 text-[12px] text-[var(--color-text-muted)]">
                {activeImage.alt_text}
              </p>
            )}
          </div>
        </div>

        {/* Right 5 cols: Details, Fabric Badge, Variants, Add/Buy/Inbox CTAs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 border-b border-[var(--color-border)] pb-5">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href={`/fabric-guide?fabric=${encodeURIComponent(product.fabric)}`}
                className="inline-block px-2.5 py-0.5 bg-[var(--color-ivory)] border border-[var(--color-border)] text-[12px] font-semibold text-[var(--color-pine)] rounded-[2px] hover:border-[var(--color-pine)]"
              >
                {locale === "bn"
                  ? `ফ্যাব্রিক: ${product.fabric}`
                  : `Fabric: ${product.fabric}`}
              </Link>
              <span className="text-[12px] text-[var(--color-text-muted)]">
                {categoryName}
              </span>
            </div>

            <h1 className="text-[24px] sm:text-[28px] font-bold text-[var(--color-text)] leading-snug">
              {title}
            </h1>

            <div className="flex items-baseline gap-2.5 flex-wrap pt-1">
              <span className="text-[24px] font-bold text-[#16221F] tabular-nums">
                {formatPriceTk(product.price_tk, locale)}
              </span>
              {hasDiscount && (
                <span className="line-through decoration-[#574D43]/75 decoration-[1.25px] text-[#574D43] text-xs sm:text-sm tabular-nums font-medium">
                  {formatPriceTk(product.original_price_tk, locale)}
                </span>
              )}
              {typeof product.discount_percent === "number" &&
                product.discount_percent > 0 && (
                  <span className="bg-[#0F4C4B] text-white text-[11px] font-bold px-2 py-0.5 rounded-[2px] tabular-nums">
                    {locale === "bn"
                      ? `${toBanglaDigits(product.discount_percent)}% ছাড়`
                      : `${product.discount_percent}% OFF`}
                  </span>
                )}
            </div>
          </div>

          {/* Color Swatches — only rendered when product has multiple color options */}
          {showColorSelector && (
            <div className="space-y-2" data-color-selector="true">
              <p className="text-[13px] font-semibold text-[var(--color-text-muted)]">
                {locale === "bn" ? "রঙ নির্বাচন করুন:" : "Colour:"}{" "}
                <span className="text-[var(--color-text)]">
                  {getLocalizedColorLabel(selectedColour, locale)}
                </span>
              </p>
              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label={locale === "bn" ? "রঙ বাছাই" : "Select colour"}
              >
                {colorOptions.map((opt) => {
                  const active = selectedColour === opt.colour;
                  const label = getLocalizedColorLabel(opt.colour, locale);
                  return (
                    <button
                      key={opt.colour}
                      type="button"
                      onClick={() => handleSelectColor(opt.colour)}
                      title={label}
                      aria-label={label}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 h-10 px-3.5 rounded-[2px] border text-[13px] font-semibold transition-[border-color,background-color,color] duration-150 ease-out ${
                        active
                          ? "border-[#0F4C4B] bg-[#FFFBF4] text-[#16221F] ring-1 ring-[#0F4C4B]"
                          : "border-[#D8CEBD] bg-[#FFFFFF] text-[#16221F] hover:border-[#0F4C4B]"
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                        style={{
                          backgroundColor:
                            opt.colour_hex || "var(--color-surface)",
                        }}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector */}
          <div className="space-y-2">
            <p className="text-[13px] font-semibold text-[var(--color-text-muted)]">
              {locale === "bn" ? "সাইজ নির্বাচন করুন:" : "Size:"}{" "}
              <span className="text-[var(--color-text)]">{selectedSize}</span>
            </p>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label={locale === "bn" ? "সাইজ বাছাই" : "Select size"}
            >
              {sizeOptions.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={active}
                    className={`h-10 min-w-[48px] px-3.5 text-[13px] font-semibold border rounded-[2px] transition-[background-color,border-color,color] duration-150 ease-out ${
                      active
                        ? "bg-[var(--color-pine)] text-[var(--color-primary-contrast)] border-[var(--color-pine)]"
                        : "bg-[var(--color-bg)] text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-pine)]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Stepper */}
          <div className="space-y-2">
            <p className="text-[13px] font-semibold text-[var(--color-text-muted)]">
              {locale === "bn" ? "পরিমাণ" : "Quantity"}
            </p>
            <div className="inline-flex items-center border border-[var(--color-border)] rounded-[2px]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label={
                  locale === "bn" ? "পরিমাণ কমান" : "Decrease quantity"
                }
                className="h-10 w-10 inline-flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-ivory)]"
              >
                <Minus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <span className="w-12 text-center text-[15px] font-semibold tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label={
                  locale === "bn" ? "পরিমাণ বাড়ান" : "Increase quantity"
                }
                className="h-10 w-10 inline-flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-ivory)]"
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-2.5 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  addToCart({
                    product,
                    colour: showColorSelector ? selectedColour : "",
                    size: selectedSize,
                    qty,
                    imageUrl: activeImage?.url,
                  })
                }
                className="h-12 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[14px] font-semibold rounded-[2px] hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-150 ease-out"
              >
                {locale === "bn" ? "ব্যাগে যোগ করুন" : "Add to Bag"}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="h-12 border border-[var(--color-pine)] bg-[var(--color-bg)] text-[var(--color-pine)] text-[14px] font-semibold rounded-[2px] hover:bg-[var(--color-ivory)] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-out"
              >
                {locale === "bn" ? "এখনই কিনুন" : "Buy Now"}
              </button>
            </div>

            <div className="flex items-stretch gap-2">
              <Link
                href="/messages"
                className="flex-1 h-11 inline-flex items-center justify-center gap-2 border border-[#141414] text-[#141414] text-[13px] font-semibold rounded-[2px] hover:bg-[#141414] hover:text-[#F5F1EA] transition-[background-color,color] duration-150"
              >
                <MessageCircle
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>
                  {locale === "bn"
                    ? "ইন-অ্যাপ মেসেজিংয়ে অর্ডার করুন"
                    : "Order via In-App Messaging"}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleCopyInboxOrder}
                aria-label={
                  locale === "bn"
                    ? "ইনবক্স মেসেজ কপি করুন"
                    : "Copy inbox order message"
                }
                title={
                  locale === "bn"
                    ? "ইনবক্সে পাঠানোর মেসেজ কপি করুন"
                    : "Copy message for Facebook Inbox"
                }
                className="h-11 px-3 border border-[var(--color-border)] rounded-[2px] inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--color-text)] hover:border-[var(--color-pine)]"
              >
                {copiedInboxMsg ? (
                  <Check className="h-4 w-4 text-[var(--color-success)]" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                )}
                <span>{copiedInboxMsg ? (locale === "bn" ? "কপি হয়েছে" : "Copied") : (locale === "bn" ? "মেসেজ কপি" : "Copy")}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={
                  locale === "bn" ? "উইশলিস্টে রাখুন" : "Toggle wishlist"
                }
                aria-pressed={wishlisted}
                className="h-11 w-11 shrink-0 border border-[var(--color-border)] rounded-[2px] inline-flex items-center justify-center hover:border-[var(--color-pine)]"
              >
                <Heart
                  className={`h-5 w-5 ${
                    wishlisted
                      ? "fill-[var(--color-pine)] text-[var(--color-pine)]"
                      : "text-[var(--color-text)]"
                  }`}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Product Description */}
          <div className="border-t border-[var(--color-border)] pt-5 space-y-2">
            <h2 className="text-[15px] font-bold text-[var(--color-text)]">
              {locale === "bn" ? "পণ্যের বিবরণ" : "Product Description"}
            </h2>
            <p className="text-[14px] leading-relaxed text-[var(--color-text-muted)] max-w-[60ch]">
              {locale === "bn"
                ? product.description_bn
                : product.description_en || product.description_bn}
            </p>
          </div>

          {/* COD & Quality Summary Box */}
          <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-4 space-y-2.5 text-[13px]">
            <div className="flex items-center gap-2.5">
              <Truck
                className="h-4 w-4 text-[#0F4C4B] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {isPanjabiProduct(product) ? (
                <span className="font-semibold text-[#0F4C4B]" data-free-panjabi-delivery="true">
                  {locale === "bn"
                    ? "সারা বাংলাদেশে ফ্রি ডেলিভারি (ক্যাশ অন ডেলিভারি)"
                    : "Free Nationwide Delivery (Cash on Delivery)"}
                </span>
              ) : (
                <span>
                  {locale === "bn"
                    ? `ক্যাশ অন ডেলিভারি: ঢাকার ভিতরে ${settings.delivery_inside_dhaka_tk} টাকা · বাইরে ${settings.delivery_outside_dhaka_tk} টাকা`
                    : `Cash on Delivery: ${settings.delivery_inside_dhaka_tk} Tk Inside Dhaka · ${settings.delivery_outside_dhaka_tk} Tk Outside`}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-4 w-4 text-[var(--color-pine)] shrink-0"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>
                {locale === "bn"
                  ? "ডেলিভারির আগে প্রতিটি পিস কোয়ালিটি চেক করা হয়"
                  : "Every piece is quality checked before dispatch"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
