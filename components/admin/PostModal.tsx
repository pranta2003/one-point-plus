"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import type { Post, PostType, FabricType, CreatePostPayload } from "@/types";

interface PostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: CreatePostPayload, id?: string) => Promise<void>;
  post?: Post | null;
}

const POST_TYPES: PostType[] = ["selling", "review", "marketing"];
const FABRIC_LIST: FabricType[] = ["Cotton", "Pique", "Linen", "Silk", "Wool", "Fleece", "Blend"];

export function PostModal({
  isOpen,
  onClose,
  onSave,
  post,
}: PostModalProps) {
  const [slug, setSlug] = useState("");
  const [titleBn, setTitleBn] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [type, setType] = useState<PostType>("review");
  const [fabricTag, setFabricTag] = useState<FabricType | "">("Cotton");
  const [seasonTag, setSeasonTag] = useState("Winter");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [bodyBn, setBodyBn] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (post) {
      setSlug(post.slug);
      setTitleBn(post.title_bn);
      setTitleEn(post.title_en ?? "");
      setType(post.type);
      setFabricTag(post.fabric_tag ?? "");
      setSeasonTag(post.season_tag ?? "All Year");
      setCoverImageUrl(post.cover_image_url ?? "");
      setBodyBn(post.body_bn);
    } else {
      setSlug("");
      setTitleBn("");
      setTitleEn("");
      setType("review");
      setFabricTag("Cotton");
      setSeasonTag("Winter");
      setCoverImageUrl("https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80");
      setBodyBn("");
    }
    setError(null);
  }, [post, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!slug.trim() || !titleBn.trim() || !bodyBn.trim()) {
      setError("দয়া করে Slug, Bangla Title এবং Body পূরণ করুন");
      return;
    }

    try {
      setLoading(true);
      const payload: CreatePostPayload = {
        slug: slug.trim(),
        title_bn: titleBn.trim(),
        title_en: titleEn.trim() || undefined,
        body_bn: bodyBn.trim(),
        type,
        fabric_tag: fabricTag || null,
        season_tag: seasonTag.trim() || null,
        cover_image_url: coverImageUrl.trim() || null,
        published_at: post?.published_at || new Date().toISOString(),
      };
      await onSave(payload, post?.id);
      onClose();
    } catch (err: any) {
      setError(err?.message || "পোস্ট সংরক্ষণ করতে সমস্যা হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-[var(--radius-sm)] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <h2 className="text-[18px] font-bold text-[var(--color-text)]">
            {post ? "ফ্যাব্রিক গাইড পোস্ট এডিট করুন" : "নতুন পোস্ট তৈরি করুন (Create Post)"}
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
                Slug *
              </label>
              <input aria-label="wool-and-fleece-winter-guide"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="wool-and-fleece-winter-guide"
                required
                className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
                Post Type *
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as PostType)}
                className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
              >
                {POST_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Bangla Title (বাংলা শিরোনাম) *
            </label>
            <input aria-label="উল ও ফ্লিস ফ্যাব্রিক: শীতে উষ্ণ থাকার আসল রহস্য"
              type="text"
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              placeholder="উল ও ফ্লিস ফ্যাব্রিক: শীতে উষ্ণ থাকার আসল রহস্য"
              required
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              English Title (ঐচ্ছিক)
            </label>
            <input aria-label="Wool & Fleece Fabric Guide"
              type="text"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="Wool & Fleece Fabric Guide"
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
                Fabric Tag
              </label>
              <select
                value={fabricTag}
                onChange={(e) => setFabricTag(e.target.value as FabricType | "")}
                className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
              >
                <option value="">None</option>
                {FABRIC_LIST.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
                Season Tag
              </label>
              <input aria-label="Winter / All Year"
                type="text"
                value={seasonTag}
                onChange={(e) => setSeasonTag(e.target.value)}
                placeholder="Winter / All Year"
                className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Cover Image URL
            </label>
            <input aria-label="https://..."
              type="text"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-10 px-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]" />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--color-text)] mb-1">
              Body Content (বাংলা বিবরণ) *
            </label>
            <textarea
              rows={6}
              value={bodyBn}
              onChange={(e) => setBodyBn(e.target.value)}
              placeholder="পোস্টের সম্পূর্ণ লেখা এখানে লিখুন..."
              required
              className="w-full p-3 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[14px]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
            <button
              type="button"
              onClick={onClose} aria-label="Close dialog"
              className="h-10 px-4 border border-[var(--color-border)] rounded-[var(--radius-sm)] text-[13px] font-semibold text-[var(--color-text)] hover:bg-[var(--color-surface)]"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={loading}
              className="h-10 px-6 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] rounded-[var(--radius-sm)] text-[13px] font-semibold hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "সংরক্ষণ হচ্ছে..." : "পোস্ট সংরক্ষণ করুন"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
