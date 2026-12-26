"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Edit2,
  Eye,
  EyeOff,
  Layers,
  Minus,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { adminApi } from "@/lib/adminApi";
import type { AdminProduct, AdminProductVariant } from "@/types/admin";
import type { Category, FabricType } from "@/types";
import { useStore } from "@/context/StoreProvider";

interface AdminProductsTabProps {
  onRefreshStats?: () => void;
}

const FABRICS: FabricType[] = [
  "Cotton",
  "Pique",
  "Linen",
  "Silk",
  "Wool",
  "Fleece",
  "Blend",
];

export function AdminProductsTab({ onRefreshStats }: AdminProductsTabProps) {
  const { locale } = useStore();
  const isEn = locale === "en";

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("");

  // Product Form Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [slug, setSlug] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [fabric, setFabric] = useState<FabricType>("Cotton");
  const [askPrice, setAskPrice] = useState(false);
  const [priceTk, setPriceTk] = useState("650");
  const [originalPriceTk, setOriginalPriceTk] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descBn, setDescBn] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isWinter, setIsWinter] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [images, setImages] = useState<Array<{ url: string; alt_text: string }>>([
    { url: "", alt_text: "" },
  ]);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  // Variant Stock Drawer
  const [stockProduct, setStockProduct] = useState<AdminProduct | null>(null);
  const [newSize, setNewSize] = useState("M");
  const [newSku, setNewSku] = useState("");
  const [newStockQty, setNewStockQty] = useState("20");
  const [newLowThreshold, setNewLowThreshold] = useState("5");
  const [savingVariantId, setSavingVariantId] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .getCategories()
      .then((cats) => {
        setCategories(cats);
        if (cats[0] && !categoryId) setCategoryId(cats[0].id);
      })
      .catch(() => undefined);
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.getProducts({
        q: search.trim() || undefined,
        category: categoryFilter || undefined,
        is_active: activeFilter || undefined,
        page,
        limit: 20,
      });
      setProducts(res.items);
      setTotal(res.total);
      setTotalPages(Math.max(1, res.total_pages));
      if (stockProduct) {
        const refreshed = res.items.find((p) => p.id === stockProduct.id);
        if (refreshed) setStockProduct(refreshed);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to load products."
            : "পণ্য লোড করতে সমস্যা হয়েছে।"
      );
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, activeFilter, page, isEn, stockProduct?.id]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreateModal = () => {
    setEditing(null);
    setSlug("");
    setNameEn("");
    setNameBn("");
    setCategoryId(categories[0]?.id || "");
    setFabric("Cotton");
    setAskPrice(false);
    setPriceTk("650");
    setOriginalPriceTk("");
    setDiscountPercent("");
    setDescEn("");
    setDescBn("");
    setIsFeatured(false);
    setIsWinter(false);
    setIsActive(true);
    setImages([{ url: "", alt_text: "" }]);
    setModalOpen(true);
  };

  const openEditModal = (p: AdminProduct) => {
    setEditing(p);
    setSlug(p.slug);
    setNameEn(p.name_en);
    setNameBn(p.name_bn);
    setCategoryId(p.category_id);
    setFabric((p.fabric as FabricType) || "Cotton");
    setAskPrice(p.price_tk === null);
    setPriceTk(p.price_tk !== null ? String(p.price_tk) : "650");
    setOriginalPriceTk(p.original_price_tk ? String(p.original_price_tk) : "");
    setDiscountPercent(p.discount_percent ? String(p.discount_percent) : "");
    setDescEn(p.description_en || "");
    setDescBn(p.description_bn || "");
    setIsFeatured(Boolean(p.is_featured));
    setIsWinter(Boolean(p.is_winter ?? p.is_winter_focus));
    setIsActive(Boolean(p.is_active));
    setImages(
      p.images.length > 0
        ? p.images.map((i) => ({ url: i.url, alt_text: i.alt_text || "" }))
        : [{ url: "", alt_text: "" }]
    );
    setModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    setError(null);
    try {
      const cleanImages = images
        .filter((i) => i.url.trim().length > 0)
        .map((i, idx) => ({
          url: i.url.trim(),
          alt_text: i.alt_text.trim() || nameEn.trim(),
          sort_order: idx + 1,
        }));

      const payload: Record<string, unknown> = {
        slug:
          slug.trim() ||
          nameEn
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        name_en: nameEn.trim(),
        name_bn: nameBn.trim() || nameEn.trim(),
        category_id: categoryId,
        fabric,
        price_tk: askPrice ? null : Math.max(0, Math.round(Number(priceTk) || 0)),
        original_price_tk: originalPriceTk.trim()
          ? Math.round(Number(originalPriceTk))
          : null,
        discount_percent: discountPercent.trim()
          ? Math.round(Number(discountPercent))
          : null,
        description_en: descEn.trim() || null,
        description_bn: descBn.trim() || descEn.trim() || nameEn.trim(),
        is_featured: isFeatured,
        is_winter: isWinter,
        is_active: isActive,
        ...(editing ? {} : { images: cleanImages }),
      };

      if (editing) {
        await adminApi.updateProduct(editing.id, payload);
        setNotice(isEn ? "Product updated." : "পণ্য আপডেট হয়েছে।");
      } else {
        await adminApi.createProduct(payload);
        setNotice(isEn ? "Product created." : "নতুন পণ্য যোগ হয়েছে।");
      }
      setModalOpen(false);
      await loadProducts();
      onRefreshStats?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? "Failed to save product."
            : "পণ্য সংরক্ষণ ব্যর্থ হয়েছে।"
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleActive = async (p: AdminProduct) => {
    try {
      await adminApi.updateProduct(p.id, { is_active: !p.is_active });
      await loadProducts();
      onRefreshStats?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const handleDelete = async (p: AdminProduct) => {
    const confirmed = window.confirm(
      isEn
        ? `Delete "${p.name_en}"? Products with existing orders will be soft-deactivated.`
        : `"${p.name_bn}" মুছে ফেলবেন? অর্ডার থাকলে এটি নিষ্ক্রিয় করা হবে।`
    );
    if (!confirmed) return;
    try {
      const res = await adminApi.deleteProduct(p.id);
      setNotice(
        res.soft_deactivated
          ? isEn
            ? "Product has order history and was soft-deactivated."
            : "অর্ডার থাকায় পণ্যটি নিষ্ক্রিয় করা হয়েছে।"
          : isEn
            ? "Product deleted."
            : "পণ্য মুছে ফেলা হয়েছে।"
      );
      await loadProducts();
      onRefreshStats?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete product.");
    }
  };

  const handleImageUpload = async (idx: number, file: File) => {
    setUploadingIdx(idx);
    try {
      const res = await adminApi.uploadImage(file);
      setImages((prev) =>
        prev.map((item, i) => (i === idx ? { ...item, url: res.url } : item))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploadingIdx(null);
    }
  };

  const handleAdjustStock = async (variant: AdminProductVariant, delta: number) => {
    const nextQty = Math.max(0, variant.stock_qty + delta);
    setSavingVariantId(variant.id);
    try {
      await adminApi.updateVariant(variant.id, { stock_qty: nextQty });
      await loadProducts();
      onRefreshStats?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update stock.");
    } finally {
      setSavingVariantId(null);
    }
  };

  const handleSaveVariantFields = async (
    variant: AdminProductVariant,
    sku: string | null,
    threshold: number
  ) => {
    setSavingVariantId(variant.id);
    try {
      await adminApi.updateVariant(variant.id, {
        sku: sku || null,
        low_stock_threshold: Math.max(0, threshold),
      });
      await loadProducts();
      onRefreshStats?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update variant.");
    } finally {
      setSavingVariantId(null);
    }
  };

  const handleAddVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockProduct || !newSize.trim()) return;
    setSavingVariantId("new");
    try {
      await adminApi.upsertVariant(stockProduct.id, {
        size: newSize.trim(),
        sku: newSku.trim() || null,
        stock_qty: Math.max(0, Math.round(Number(newStockQty) || 0)),
        low_stock_threshold: Math.max(0, Math.round(Number(newLowThreshold) || 5)),
      });
      setNewSku("");
      await loadProducts();
      onRefreshStats?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add size variant.");
    } finally {
      setSavingVariantId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold text-[#1E2421]">
            {isEn ? "Products & Inventory" : "পণ্য ও ইনভেন্টরি"}
          </h2>
          <p className="text-[12px] text-[#555C56] tabular-nums">
            {total} {isEn ? "products in catalog" : "টি পণ্য"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadProducts}
            className="inline-flex items-center gap-1.5 h-9 px-3 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[12px] font-semibold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{isEn ? "Refresh" : "রিফ্রেশ"}</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#16221F] hover:bg-[#23342E] text-[#FAF7F2] rounded-[2px] text-[12px] font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{isEn ? "Add Product" : "নতুন পণ্য"}</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] p-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="relative">
          <Search className="h-4 w-4 text-[#555C56] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder={isEn ? "Search name or slug..." : "নাম বা স্লাগ দিয়ে খুঁজুন..."}
            className="w-full h-9 pl-9 pr-3 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[13px]"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setPage(1);
            setCategoryFilter(e.target.value);
          }}
          className="h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[12px]"
        >
          <option value="">{isEn ? "All Categories" : "সব ক্যাটাগরি"}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {isEn ? c.name_en : c.name_bn}
            </option>
          ))}
        </select>
        <select
          value={activeFilter}
          onChange={(e) => {
            setPage(1);
            setActiveFilter(e.target.value);
          }}
          className="h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] text-[12px]"
        >
          <option value="">{isEn ? "All Status" : "সব অবস্থা"}</option>
          <option value="true">{isEn ? "Active Only" : "শুধু সক্রিয়"}</option>
          <option value="false">{isEn ? "Inactive Only" : "শুধু নিষ্ক্রিয়"}</option>
        </select>
      </div>

      {notice && (
        <div className="p-3 bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] text-[12px] font-medium flex items-center justify-between">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-[#555C56]">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-3 bg-[#8B3A2B]/10 border border-[#8B3A2B]/40 text-[#8B3A2B] rounded-[2px] text-[12px]">
          {error}
        </div>
      )}

      {/* Table */}
      <div
        className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] overflow-x-auto"
        data-lenis-prevent
      >
        <table className="w-full text-left text-[12px] min-w-[760px]">
          <thead className="bg-[#F3EFE6] border-b border-[#DFD8CA] text-[#555C56] uppercase text-[11px] tracking-wider">
            <tr>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "Product" : "পণ্য"}</th>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "Category" : "ক্যাটাগরি"}</th>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "Price" : "দাম"}</th>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "Stock SKUs" : "স্টক"}</th>
              <th className="py-2.5 px-3 font-semibold">{isEn ? "Status" : "অবস্থা"}</th>
              <th className="py-2.5 px-3 font-semibold text-right">{isEn ? "Actions" : "অ্যাকশন"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DFD8CA]">
            {loading && products.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#555C56]">
                  {isEn ? "Loading products..." : "পণ্য লোড হচ্ছে..."}
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#555C56]">
                  {isEn ? "No products found." : "কোনো পণ্য পাওয়া যায়নি।"}
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const pvList = p.product_variants || [];
                const totalStock = pvList.reduce((sum, v) => sum + v.stock_qty, 0);
                const hasLowStock = pvList.some(
                  (v) => v.stock_qty <= v.low_stock_threshold
                );
                return (
                  <tr key={p.id} className="hover:bg-[#FAF7F2]">
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-[#1E2421]">
                        {isEn ? p.name_en : p.name_bn}
                      </p>
                      <p className="text-[11px] text-[#555C56]">
                        {p.slug} · {p.fabric}
                      </p>
                    </td>
                    <td className="py-2.5 px-3 text-[#555C56]">
                      {p.category
                        ? isEn
                          ? p.category.name_en
                          : p.category.name_bn
                        : "—"}
                    </td>
                    <td className="py-2.5 px-3 font-semibold tabular-nums">
                      {p.price_tk !== null
                        ? `৳${p.price_tk.toLocaleString()}`
                        : isEn
                          ? "Ask Price"
                          : "আলোচনা সাপেক্ষ"}
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => setStockProduct(p)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F3EFE6] hover:border-[#16221F] border border-[#DFD8CA] rounded-[2px] text-[11px] font-semibold tabular-nums"
                      >
                        <Layers className="h-3 w-3" />
                        <span>
                          {pvList.length} {isEn ? "sizes" : "সাইজ"} ({totalStock})
                        </span>
                        {hasLowStock && (
                          <AlertTriangle className="h-3 w-3 text-[#8B3A2B]" />
                        )}
                      </button>
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase rounded-[2px] border ${
                          p.is_active
                            ? "bg-[#16221F] border-[#16221F] text-[#FAF7F2]"
                            : "bg-[#F3EFE6] border-[#DFD8CA] text-[#555C56]"
                        }`}
                      >
                        {p.is_active ? (
                          <>
                            <Eye className="h-3 w-3" />
                            <span>{isEn ? "Active" : "সক্রিয়"}</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" />
                            <span>{isEn ? "Hidden" : "লুকানো"}</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          aria-label={isEn ? "Edit product" : "সম্পাদনা"}
                          className="h-8 w-8 inline-flex items-center justify-center border border-[#DFD8CA] hover:border-[#16221F] rounded-[2px] bg-[#FFFDF9]"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          aria-label={isEn ? "Delete product" : "মুছে ফেলুন"}
                          className="h-8 w-8 inline-flex items-center justify-center border border-[#DFD8CA] hover:border-[#8B3A2B] text-[#8B3A2B] rounded-[2px] bg-[#FFFDF9]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-[12px]">
          <span className="text-[#555C56] tabular-nums">
            {isEn ? `Page ${page} of ${totalPages}` : `পৃষ্ঠা ${page} / ${totalPages}`}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-8 px-3 bg-[#FFFDF9] border border-[#DFD8CA] disabled:opacity-50 rounded-[2px] font-semibold"
            >
              {isEn ? "Previous" : "পূর্ববর্তী"}
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-3 bg-[#FFFDF9] border border-[#DFD8CA] disabled:opacity-50 rounded-[2px] font-semibold"
            >
              {isEn ? "Next" : "পরবর্তী"}
            </button>
          </div>
        </div>
      )}

      {/* Variant Stock Editor Drawer */}
      {stockProduct && (
        <div className="fixed inset-0 z-[80] flex justify-end">
          <div
            className="fixed inset-0 bg-[#16221F]/55"
            onClick={() => setStockProduct(null)}
          />
          <div
            className="relative z-10 w-full max-w-[540px] bg-[#FAF7F2] h-full overflow-y-auto border-l border-[#DFD8CA] p-5 space-y-5"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between border-b border-[#DFD8CA] pb-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#555C56]">
                  {isEn ? "Per-Size Variant Stock" : "সাইজ অনুযায়ী স্টক"}
                </p>
                <h3 className="text-[16px] font-bold text-[#1E2421]">
                  {isEn ? stockProduct.name_en : stockProduct.name_bn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setStockProduct(null)}
                className="h-8 w-8 flex items-center justify-center border border-[#DFD8CA] rounded-[2px] bg-[#FFFDF9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              {(stockProduct.product_variants || []).length === 0 ? (
                <p className="text-[12px] text-[#555C56]">
                  {isEn
                    ? "No tracked size variants yet. Add one below."
                    : "কোনো সাইজ ভ্যারিয়েন্ট নেই। নিচে যোগ করুন।"}
                </p>
              ) : (
                (stockProduct.product_variants || []).map((v) => {
                  const isLow = v.stock_qty <= v.low_stock_threshold;
                  return (
                    <div
                      key={v.id}
                      className="bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-[#16221F] text-[#FAF7F2] text-[11px] font-bold rounded-[2px]">
                            {v.size}
                          </span>
                          {isLow && (
                            <span className="px-2 py-0.5 bg-[#8B3A2B]/15 text-[#8B3A2B] text-[10px] font-bold uppercase rounded-[2px]">
                              {isEn ? "Low Stock" : "কম স্টক"}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={savingVariantId === v.id || v.stock_qty <= 0}
                            onClick={() => handleAdjustStock(v, -1)}
                            className="h-7 w-7 flex items-center justify-center border border-[#DFD8CA] rounded-[2px] bg-[#FAF7F2] disabled:opacity-40"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-10 text-center font-bold text-[14px] tabular-nums">
                            {v.stock_qty}
                          </span>
                          <button
                            type="button"
                            disabled={savingVariantId === v.id}
                            onClick={() => handleAdjustStock(v, 1)}
                            className="h-7 w-7 flex items-center justify-center border border-[#DFD8CA] rounded-[2px] bg-[#FAF7F2] disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <div>
                          <label className="block text-[#555C56] font-semibold mb-0.5">
                            SKU
                          </label>
                          <input
                            type="text"
                            defaultValue={v.sku || ""}
                            onBlur={(e) => {
                              if (e.target.value !== (v.sku || "")) {
                                handleSaveVariantFields(
                                  v,
                                  e.target.value,
                                  v.low_stock_threshold
                                );
                              }
                            }}
                            className="w-full h-8 px-2 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
                          />
                        </div>
                        <div>
                          <label className="block text-[#555C56] font-semibold mb-0.5">
                            {isEn ? "Low-Stock Threshold" : "কম স্টক সীমা"}
                          </label>
                          <input
                            type="number"
                            min={0}
                            defaultValue={v.low_stock_threshold}
                            onBlur={(e) => {
                              const val = Number(e.target.value);
                              if (!Number.isNaN(val) && val !== v.low_stock_threshold) {
                                handleSaveVariantFields(v, v.sku, val);
                              }
                            }}
                            className="w-full h-8 px-2 bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px]"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleAddVariant}
              className="bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] p-4 space-y-3"
            >
              <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#1E2421]">
                {isEn ? "Add / Update Size Variant" : "নতুন সাইজ যোগ করুন"}
              </h4>
              <div className="grid grid-cols-2 gap-2.5 text-[12px]">
                <input
                  type="text"
                  value={newSize}
                  onChange={(e) => setNewSize(e.target.value)}
                  placeholder={isEn ? "Size (e.g. XL)" : "সাইজ (যেমন XL)"}
                  required
                  className="h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                />
                <input
                  type="text"
                  value={newSku}
                  onChange={(e) => setNewSku(e.target.value)}
                  placeholder="SKU (optional)"
                  className="h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                />
                <input
                  type="number"
                  min={0}
                  value={newStockQty}
                  onChange={(e) => setNewStockQty(e.target.value)}
                  placeholder={isEn ? "Stock Qty" : "স্টক সংখ্যা"}
                  className="h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                />
                <input
                  type="number"
                  min={0}
                  value={newLowThreshold}
                  onChange={(e) => setNewLowThreshold(e.target.value)}
                  placeholder={isEn ? "Alert Threshold" : "সতর্কতা সীমা"}
                  className="h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                />
              </div>
              <button
                type="submit"
                disabled={savingVariantId === "new"}
                className="h-9 px-4 bg-[#16221F] text-[#FAF7F2] text-[12px] font-semibold rounded-[2px]"
              >
                {isEn ? "Save Size Variant" : "সাইজ সংরক্ষণ করুন"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#16221F]/60"
            onClick={() => setModalOpen(false)}
          />
          <div
            className="relative z-10 w-full max-w-[680px] max-h-[90vh] overflow-y-auto bg-[#FAF7F2] border border-[#DFD8CA] rounded-[2px] p-5 sm:p-6 space-y-4"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between border-b border-[#DFD8CA] pb-3">
              <h3 className="text-[16px] font-bold text-[#1E2421]">
                {editing
                  ? isEn
                    ? "Edit Product"
                    : "পণ্য সম্পাদনা"
                  : isEn
                    ? "Create New Product"
                    : "নতুন পণ্য তৈরি"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-8 w-8 flex items-center justify-center border border-[#DFD8CA] rounded-[2px] bg-[#FFFDF9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-[12px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#555C56] mb-1">
                    {isEn ? "Title (English) *" : "নাম (ইংরেজি) *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="w-full h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#555C56] mb-1">
                    {isEn ? "Title (Bangla) *" : "নাম (বাংলা) *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={nameBn}
                    onChange={(e) => setNameBn(e.target.value)}
                    className="w-full h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#555C56] mb-1">
                    Slug
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="auto-generated"
                    className="w-full h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#555C56] mb-1">
                    {isEn ? "Category *" : "ক্যাটাগরি *"}
                  </label>
                  <select
                    required
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isEn ? c.name_en : c.name_bn}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#555C56] mb-1">
                    {isEn ? "Fabric *" : "ফ্যাব্রিক *"}
                  </label>
                  <select
                    value={fabric}
                    onChange={(e) => setFabric(e.target.value as FabricType)}
                    className="w-full h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                  >
                    {FABRICS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                <label className="flex items-center gap-2 h-9 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={askPrice}
                    onChange={(e) => setAskPrice(e.target.checked)}
                  />
                  <span className="font-semibold">
                    {isEn ? "Ask Price" : "আলোচনা সাপেক্ষ"}
                  </span>
                </label>
                <div>
                  <label className="block font-semibold text-[#555C56] mb-1">
                    {isEn ? "Price (Tk)" : "দাম (টাকা)"}
                  </label>
                  <input
                    type="number"
                    disabled={askPrice}
                    value={priceTk}
                    onChange={(e) => setPriceTk(e.target.value)}
                    className="w-full h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#555C56] mb-1">
                    {isEn ? "Original Price" : "আগের দাম"}
                  </label>
                  <input
                    type="number"
                    disabled={askPrice}
                    value={originalPriceTk}
                    onChange={(e) => setOriginalPriceTk(e.target.value)}
                    className="w-full h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#555C56] mb-1">
                    {isEn ? "Discount %" : "ডিসকাউন্ট %"}
                  </label>
                  <input
                    type="number"
                    disabled={askPrice}
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    className="w-full h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#555C56] mb-1">
                    {isEn ? "Description (English)" : "বিবরণ (ইংরেজি)"}
                  </label>
                  <textarea
                    rows={3}
                    value={descEn}
                    onChange={(e) => setDescEn(e.target.value)}
                    className="w-full p-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#555C56] mb-1">
                    {isEn ? "Description (Bangla) *" : "বিবরণ (বাংলা) *"}
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={descBn}
                    onChange={(e) => setDescBn(e.target.value)}
                    className="w-full p-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                  />
                  <span>{isEn ? "Active in Store" : "স্টোরে সক্রিয়"}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  <span>{isEn ? "Featured" : "ফিচার্ড"}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isWinter}
                    onChange={(e) => setIsWinter(e.target.checked)}
                  />
                  <span>{isEn ? "Winter Focus" : "শীতকালীন"}</span>
                </label>
              </div>

              {!editing && (
                <div className="space-y-2 border-t border-[#DFD8CA] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1E2421]">
                      {isEn ? "Gallery Images" : "পণ্যের ছবি"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => [...prev, { url: "", alt_text: "" }])
                      }
                      className="text-[11px] font-semibold text-[#16221F] hover:underline"
                    >
                      + {isEn ? "Add Image" : "ছবি যোগ করুন"}
                    </button>
                  </div>
                  {images.map((img, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="url"
                        value={img.url}
                        onChange={(e) =>
                          setImages((prev) =>
                            prev.map((it, i) =>
                              i === idx ? { ...it, url: e.target.value } : it
                            )
                          )
                        }
                        placeholder="https://..."
                        className="flex-1 h-9 px-2.5 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px]"
                      />
                      <label className="h-9 px-2.5 inline-flex items-center gap-1 bg-[#F3EFE6] border border-[#DFD8CA] rounded-[2px] cursor-pointer text-[11px] font-semibold">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadingIdx === idx ? "..." : isEn ? "Upload" : "আপলোড"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleImageUpload(idx, f);
                          }}
                        />
                      </label>
                      {images.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="h-9 w-9 flex items-center justify-center border border-[#DFD8CA] rounded-[2px] text-[#8B3A2B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-[#DFD8CA]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 px-4 bg-[#FFFDF9] border border-[#DFD8CA] rounded-[2px] font-semibold"
                >
                  {isEn ? "Cancel" : "বাতিল"}
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="h-9 px-5 bg-[#16221F] text-[#FAF7F2] rounded-[2px] font-semibold disabled:opacity-60"
                >
                  {savingProduct
                    ? isEn
                      ? "Saving..."
                      : "সংরক্ষণ হচ্ছে..."
                    : isEn
                      ? "Save Product"
                      : "পণ্য সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
