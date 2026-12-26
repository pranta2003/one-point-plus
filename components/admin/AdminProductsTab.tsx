"use client";

import React, { useState, useEffect } from "react";
import { Plus, Search, Edit2, Trash2 } from "lucide-react";
import type { Product, CreateProductPayload } from "@/types";
import { api } from "@/lib/api";
import { useStore } from "@/context/StoreProvider";
import { SEED_CATEGORIES } from "@/lib/mock-data";
import { ProductModal } from "./ProductModal";

interface AdminProductsTabProps {
  adminKey?: string;
  onRefreshStats?: () => void;
}

export function AdminProductsTab({ adminKey, onRefreshStats }: AdminProductsTabProps) {
  const { locale } = useStore();
  const isEn = locale === "en";
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.getProducts({ include_inactive: true } as any);
      setProducts(res.items);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSave = async (payload: CreateProductPayload, id?: string) => {
    if (id) {
      await api.updateProduct(id, payload, adminKey);
    } else {
      await api.createProduct(payload, adminKey);
    }
    await fetchProducts();
    onRefreshStats?.();
  };

  const handleDelete = async (id: string) => {
    if (!confirm(isEn ? "Are you sure you want to delete this product?" : "আপনি কি নিশ্চিত এই পণ্যটি মুছে ফেলতে চান?")) return;
    try {
      await api.deleteProduct(id, adminKey);
      await fetchProducts();
      onRefreshStats?.();
    } catch (err: any) {
      alert(err?.message || (isEn ? "Failed to delete product" : "মুছে ফেলতে সমস্যা হয়েছে"));
    }
  };

  const filtered = products.filter((p) => {
    if (categoryFilter !== "all") {
      const cat = p.category ?? SEED_CATEGORIES.find((c) => c.id === p.category_id);
      if (cat?.slug !== categoryFilter) return false;
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        p.name_bn.toLowerCase().includes(q) ||
        p.name_en.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-bold text-[var(--color-text)]">
            {isEn ? "Products Catalog" : "পণ্য ব্যবস্থাপনা (Products Catalog)"}
          </h2>
          <p className="text-[13px] text-[var(--color-text-muted)]">
            {isEn ? `Total ${products.length} products listed` : `মোট ${products.length}টি পণ্য তালিকাভুক্ত আছে`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 h-10 px-4 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          <span>{isEn ? "Add New Product" : "নতুন পণ্য যোগ করুন"}</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="bg-[var(--color-ivory)] border border-[var(--color-border)] p-4 flex flex-col sm:flex-row gap-3 items-center justify-between rounded-[var(--radius-sm)]">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-3 h-4 w-4 text-[var(--color-text-muted)]" />
          <input aria-label={isEn ? "Search by name or fabric..." : "নাম বা ফ্যাব্রিক দিয়ে খুঁজুন..."}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isEn ? "Search by name or fabric..." : "নাম বা ফ্যাব্রিক দিয়ে খুঁজুন..."}
            className="w-full h-10 pl-9 pr-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px]" />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full sm:w-auto h-10 px-3 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px]"
        >
          <option value="all">{isEn ? "All Categories" : "সব ক্যাটাগরি"}</option>
          {SEED_CATEGORIES.map((c) => (
            <option key={c.id} value={c.slug}>
              {isEn ? c.name_en : c.name_bn}
            </option>
          ))}
        </select>
      </div>

      {/* Products Table */}
      <div className="border border-[var(--color-border)] rounded-[var(--radius-sm)] overflow-x-auto bg-[var(--color-bg)]">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-ivory)] text-[var(--color-text)]">
              <th className="p-3 font-semibold">{isEn ? "Image" : "ছবি"}</th>
              <th className="p-3 font-semibold">{isEn ? "Product Name" : "পণ্যের নাম (বাংলা / ইংরেজি)"}</th>
              <th className="p-3 font-semibold">{isEn ? "Fabric" : "ফ্যাব্রিক"}</th>
              <th className="p-3 font-semibold">{isEn ? "Price (Tk)" : "দাম (Tk)"}</th>
              <th className="p-3 font-semibold">{isEn ? "Status" : "স্ট্যাটাস"}</th>
              <th className="p-3 font-semibold text-right">{isEn ? "Actions" : "অ্যাকশন"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[var(--color-text-muted)]">
                  {isEn ? "Loading..." : "লোড হচ্ছে..."}
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[var(--color-text-muted)]">
                  {isEn ? "No products found." : "কোনো পণ্য পাওয়া যায়নি।"}
                </td>
              </tr>
            ) : (
              filtered.map((p) => {
                const primaryImg = p.images[0]?.url || "";
                return (
                  <tr key={p.id} className="hover:bg-[var(--color-surface)]/50">
                    <td className="p-3">
                      <div className="w-10 h-12 bg-[var(--color-surface)] border border-[var(--color-border)] overflow-hidden">
                        {primaryImg ? (
                          <img width={40} height={48}
                            src={primaryImg}
                            alt={p.name_en}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : null}
                      </div>
                    </td>
                    <td className="p-3">
                      <p className="font-medium text-[var(--color-text)]">{isEn ? p.name_en : p.name_bn}</p>
                      <p className="text-[11px] text-[var(--color-text-muted)] font-brand">{isEn ? p.slug : p.name_en}</p>
                    </td>
                    <td className="p-3 font-medium">{p.fabric}</td>
                    <td className="p-3 font-medium tabular-nums">
                      {p.price_tk !== null
                        ? `${p.price_tk} ${isEn ? "Tk" : "টাকা"}`
                        : isEn
                          ? "Ask Price"
                          : "ইনবক্সে দাম জানুন"}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                            p.is_active
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {p.is_active ? "Active" : "Inactive"}
                        </span>
                        {p.is_featured && (
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-800">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setIsModalOpen(true);
                        }}
                        className="p-1.5 text-[var(--color-text)] hover:bg-[var(--color-border)]/50 rounded"
                        title="Edit"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        product={editingProduct}
      />
    </div>
  );
}
