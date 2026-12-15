"use client";

import React, { useState, useEffect } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import type { Product, FabricType, CreateProductPayload } from "@/types";
import { SEED_CATEGORIES } from "@/lib/mock-data";

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: CreateProductPayload, id?: string) => Promise<void>;
  product?: Product | null;
}

const FABRIC_LIST: FabricType[] = [
  "Cotton",
  "Pique",
  "Linen",
  "Silk",
  "Wool",
  "Fleece",
  "Blend",
];

export function ProductModal({
  isOpen,
  onClose,
  onSave,
  product,
}: ProductModalProps) {
  const [slug, setSlug] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [categoryId, setCategoryId] = useState(SEED_CATEGORIES[0]?.id || "");
  const [fabric, setFabric] = useState<FabricType>("Cotton");
  const [isInboxPriced, setIsInboxPriced] = useState(false);
  const [priceTk, setPriceTk] = useState<string>("650");
  const [descriptionBn, setDescriptionBn] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isWinterFocus, setIsWinterFocus] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const [images, setImages] = useState<
    Array<{ url: string; alt_text: string; sort_order: number }>
  >([
    {
      url: "https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?auto=format&fit=crop&w=800&q=80",
      alt_text: "Front View",
      sort_order: 1,
    },
  ]);

  const [variants, setVariants] = useState<
    Array<{ colour: string; colour_hex?: string; size: string; stock: number | null }>
  >([
    { colour: "White", colour_hex: "#F8FAFC", size: "M", stock: null },
    { colour: "Black", colour_hex: "#141414", size: "L", stock: null },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setSlug(product.slug);
      setNameBn(product.name_bn);
      setNameEn(product.name_en);
      setCategoryId(product.category_id);
      setFabric(product.fabric);
      setIsInboxPriced(product.price_tk === null);
      setPriceTk(product.price_tk !== null ? String(product.price_tk) : "650");
      setDescriptionBn(product.description_bn);
      setIsFeatured(product.is_featured);
      setIsWinterFocus(product.is_winter_focus);
      setIsActive(product.is_active);
      setImages(
        product.images.map((img) => ({
          url: img.url,
          alt_text: img.alt_text,
          sort_order: img.sort_order,
        }))
      );
      setVariants(
        product.variants.map((v) => ({
          colour: v.colour,
          colour_hex: v.colour_hex ?? undefined,
          size: v.size,
          stock: v.stock,
        }))
      );
    } else {
      setSlug("");
      setNameBn("");
      setNameEn("");
      setCategoryId(SEED_CATEGORIES[0]?.id || "");
      setFabric("Cotton");
      setIsInboxPriced(false);
      setPriceTk("650");
      setDescriptionBn("");
      setIsFeatured(true);
      setIsWinterFocus(false);
      setIsActive(true);
      setImages([
        {
          url: "https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?auto=format&fit=crop&w=800&q=80",
          alt_text: "Front View",
          sort_order: 1,
        },
      ]);
      setVariants([
        { colour: "White", colour_hex: "#F8FAFC", size: "M", stock: null },
        { colour: "Black", colour_hex: "#141414", size: "L", stock: null },
      ]);
    }
    setError(null);
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!slug.trim() || !nameBn.trim() || !nameEn.trim()) {
      setError("দয়া করে প্রয়োজনীয় ফিল্ডগুলো পূরণ করুন (Slug, Bangla & English Name)");
      return;
    }

    try {
      setLoading(true);
      const payload: CreateProductPayload = {
        slug: slug.trim(),
        name_bn: nameBn.trim(),
        name_en: nameEn.trim(),
        category_id: categoryId,
        fabric,
        price_tk: isInboxPriced ? null : Number(priceTk) || 0,
        description_bn: descriptionBn.trim(),
        is_featured: isFeatured,
        is_winter_focus: isWinterFocus,
        is_active: isActive,
        images,
        variants,
      };
      await onSave(payload, product?.id);
      onClose();
    } catch (err: any) {
      setError(err?.message || "সংরক্ষণ করতে সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <h2 className="text-[18px] font-bold text-[var(--color-text)]">
            {product ? "পণ্য এডিট করুন (Edit Product)" : "নতুন পণ্য যোগ করুন (Add Product)"}
          </h2>
          <button
            type="button"
            onClick={onClose} aria-label="Close dialog"
            className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-[var(--radius-sm)] text-[13px]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
                Slug (URL Friendly ID) *
              </label>
              <input aria-label="e.g. mens-winter-hoodie"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="e.g. mens-winter-hoodie"
                required
                className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
                Category *
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
              >
                {SEED_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_bn} ({c.name_en})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
                Bangla Name (বাংলা নাম) *
              </label>
              <input aria-label="মেনস উইন্টার হুডি"
                type="text"
                value={nameBn}
                onChange={(e) => setNameBn(e.target.value)}
                placeholder="মেনস উইন্টার হুডি"
                required
                className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
                English Name *
              </label>
              <input aria-label="Men's Winter Hoodie"
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="Men's Winter Hoodie"
                required
                className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
                Fabric Type *
              </label>
              <select
                value={fabric}
                onChange={(e) => setFabric(e.target.value as FabricType)}
                className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
              >
                {FABRIC_LIST.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[12px] font-semibold text-[var(--color-text)]">
                  Price (Tk / ইনবক্সে দাম জানুন)
                </label>
                <label className="flex items-center gap-1.5 text-[12px] text-[var(--color-text-muted)] cursor-pointer">
                  <input aria-label="Input field"
                    type="checkbox"
                    checked={isInboxPriced}
                    onChange={(e) => setIsInboxPriced(e.target.checked)}
                    className="rounded border-[var(--color-border)]" />
                  <span>ইনবক্সে দাম জানুন (Price by Inbox)</span>
                </label>
              </div>
              <input aria-label="650"
                type="number"
                value={priceTk}
                onChange={(e) => setPriceTk(e.target.value)}
                disabled={isInboxPriced}
                placeholder="650"
                className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px] disabled:opacity-50" />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Description (বাংলা বিবরণ)
            </label>
            <textarea
              rows={3}
              value={descriptionBn}
              onChange={(e) => setDescriptionBn(e.target.value)}
              placeholder="পণ্যের বিস্তারিত বিবরণ..."
              className="w-full p-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="flex items-center gap-2 text-[13px] font-medium text-[var(--color-text)] cursor-pointer">
              <input aria-label="Input field"
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="rounded border-[var(--color-border)]" />
              <span>Featured Product</span>
            </label>

            <label className="flex items-center gap-2 text-[13px] font-medium text-[var(--color-text)] cursor-pointer">
              <input aria-label="Input field"
                type="checkbox"
                checked={isWinterFocus}
                onChange={(e) => setIsWinterFocus(e.target.checked)}
                className="rounded border-[var(--color-border)]" />
              <span>Winter Focus (শীতকালীন কালেকশন)</span>
            </label>

            <label className="flex items-center gap-2 text-[13px] font-medium text-[var(--color-text)] cursor-pointer">
              <input aria-label="Input field"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-[var(--color-border)]" />
              <span>Active (সক্রিয়)</span>
            </label>
          </div>

          {/* Images Section */}
          <div className="border-t border-[var(--color-border)] pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-[var(--color-text)]">
                Product Images (ছবি URLs - ৫ থেকে ৬টি)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setImages([
                    ...images,
                    {
                      url: "https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?auto=format&fit=crop&w=800&q=80",
                      alt_text: `Detail View ${images.length + 1}`,
                      sort_order: images.length + 1,
                    },
                  ])
                }
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--color-pine)] hover:underline"
              >
                <Plus className="h-4 w-4" /> Add Image URL
              </button>
            </div>
            {images.map((img, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input aria-label="Image URL"
                  type="text"
                  value={img.url}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx].url = e.target.value;
                    setImages(next);
                  }}
                  placeholder="Image URL"
                  className="flex-1 h-9 px-2.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px]" />
                <input aria-label="Alt text"
                  type="text"
                  value={img.alt_text}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx].alt_text = e.target.value;
                    setImages(next);
                  }}
                  placeholder="Alt text"
                  className="w-40 h-9 px-2.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px]" />
                <button
                  type="button"
                  onClick={() => setImages(images.filter((_, i) => i !== idx))}
                  disabled={images.length <= 1}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Variants Section */}
          <div className="border-t border-[var(--color-border)] pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-bold text-[var(--color-text)]">
                Variants (রঙ ও সাইজ)
              </h3>
              <button
                type="button"
                onClick={() =>
                  setVariants([
                    ...variants,
                    { colour: "Navy", colour_hex: "#1E293B", size: "L", stock: null },
                  ])
                }
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--color-pine)] hover:underline"
              >
                <Plus className="h-4 w-4" /> Add Variant
              </button>
            </div>
            {variants.map((v, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input aria-label="Colour (e.g. White)"
                  type="text"
                  value={v.colour}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].colour = e.target.value;
                    setVariants(next);
                  }}
                  placeholder="Colour (e.g. White)"
                  className="flex-1 h-9 px-2.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px]" />
                <input aria-label="Hex (#FFFFFF)"
                  type="text"
                  value={v.colour_hex ?? ""}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].colour_hex = e.target.value;
                    setVariants(next);
                  }}
                  placeholder="Hex (#FFFFFF)"
                  className="w-28 h-9 px-2.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px]" />
                <input aria-label="Size (M/L/XL)"
                  type="text"
                  value={v.size}
                  onChange={(e) => {
                    const next = [...variants];
                    next[idx].size = e.target.value;
                    setVariants(next);
                  }}
                  placeholder="Size (M/L/XL)"
                  className="w-28 h-9 px-2.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px]" />
                <button
                  type="button"
                  onClick={() => setVariants(variants.filter((_, i) => i !== idx))}
                  disabled={variants.length <= 1}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
            <button
              type="button"
              onClick={onClose} aria-label="Close dialog"
              className="h-10 px-4 border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px] font-semibold text-[var(--color-text)] hover:bg-[var(--color-surface)]"
            >
              বাতিল (Cancel)
            </button>
            <button
              type="submit"
              disabled={loading}
              className="h-10 px-6 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] rounded-[var(--radius-sm)] text-[13px] font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন (Save Product)"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
