"use client";

import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2 } from "lucide-react";
import type { Post, CreatePostPayload } from "@/types";
import { api } from "@/lib/api";
import { PostModal } from "./PostModal";

interface AdminPostsTabProps {
  adminKey?: string;
  onRefreshStats?: () => void;
}

export function AdminPostsTab({ adminKey, onRefreshStats }: AdminPostsTabProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const list = await api.getPosts();
      setPosts(list);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleSave = async (payload: CreatePostPayload, id?: string) => {
    if (id) {
      await api.updatePost(id, payload, adminKey);
    } else {
      await api.createPost(payload, adminKey);
    }
    await fetchPosts();
    onRefreshStats?.();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("আপনি কি নিশ্চিত এই পোস্টটি মুছে ফেলতে চান?")) return;
    try {
      await api.deletePost(id, adminKey);
      await fetchPosts();
      onRefreshStats?.();
    } catch (err: any) {
      alert(err?.message || "মুছে ফেলতে সমস্যা হয়েছে");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-bold text-[var(--color-text)]">
            ফ্যাব্রিক গাইড ও পোস্ট ম্যানেজমেন্ট (Fabric Guide & Posts)
          </h2>
          <p className="text-[13px] text-[var(--color-text-muted)]">
            মোট {posts.length}টি পোস্ট প্রকাশিত হয়েছে
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingPost(null);
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 h-10 px-4 bg-[var(--color-pine)] text-[var(--color-primary-contrast)] text-[13px] font-semibold rounded-[var(--radius-sm)] hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          <span>নতুন পোস্ট তৈরি করুন</span>
        </button>
      </div>

      <div className="border border-[var(--color-border)] rounded-[var(--radius-sm)] overflow-x-auto bg-[var(--color-bg)]">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-ivory)] text-[var(--color-text)]">
              <th className="p-3 font-semibold">শিরোনাম (বাংলা)</th>
              <th className="p-3 font-semibold">টাইপ</th>
              <th className="p-3 font-semibold">ফ্যাব্রিক ট্যাগ</th>
              <th className="p-3 font-semibold">প্রকাশের তারিখ</th>
              <th className="p-3 font-semibold text-right">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[var(--color-text-muted)]">
                  লোড হচ্ছে...
                </td>
              </tr>
            ) : posts.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[var(--color-text-muted)]">
                  কোনো পোস্ট পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              posts.map((p) => (
                <tr key={p.id} className="hover:bg-[var(--color-surface)]/50">
                  <td className="p-3">
                    <p className="font-semibold text-[var(--color-text)]">{p.title_bn}</p>
                    <p className="text-[12px] text-[var(--color-text-muted)] font-brand">/{p.slug}</p>
                  </td>
                  <td className="p-3">
                    <span className="uppercase text-[11px] font-bold px-2 py-0.5 bg-[var(--color-surface)] border border-[var(--color-border)] rounded">
                      {p.type}
                    </span>
                  </td>
                  <td className="p-3 font-medium">{p.fabric_tag || ":"}</td>
                  <td className="p-3 text-[12px] text-[var(--color-text-muted)]">
                    {new Date(p.published_at).toLocaleDateString("bn-BD")}
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPost(p);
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
              ))
            )}
          </tbody>
        </table>
      </div>

      <PostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        post={editingPost}
      />
    </div>
  );
}
