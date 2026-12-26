"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreProvider";
import { formatPriceTk } from "@/lib/format";

interface ProfileWishlistTabProps {
  locale: "bn" | "en";
  products: Product[];
}

export function ProfileWishlistTab({
  locale,
  products,
}: ProfileWishlistTabProps) {
  const { wishlist, toggleWishlist, addToCart, setCartOpen } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleQuickAdd = (product: Product) => {
    const firstVariant = product.variants?.[0];
    addToCart({
      product,
      colour: firstVariant?.colour || "Default",
      size: firstVariant?.size || "L",
      qty: 1,
    });
    setCartOpen(true);
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#D8CEBD] rounded-[2px] p-5 sm:p-6 space-y-4">
      <div className="border-b border-[#D8CEBD] pb-3 flex items-center justify-between">
        <h2 className="text-[16px] font-bold text-[#141414] flex items-center gap-2">
          <Heart className="h-4 w-4 text-[#C8102E]" aria-hidden="true" />
          <span>{locale === "bn" ? "উইশলিস্ট" : "Saved Wishlist"}</span>
        </h2>
        <span className="text-[12px] text-[#574D43] tabular-nums">
          {savedProducts.length} {locale === "bn" ? "টি পণ্য" : "items"}
        </span>
      </div>

      {savedProducts.length === 0 ? (
        <div className="py-12 text-center space-y-3">
          <Heart className="h-8 w-8 text-[#574D43] mx-auto" strokeWidth={1.5} />
          <p className="text-[14px] font-medium text-[#141414]">
            {locale === "bn"
              ? "আপনার উইশলিস্ট এখনো খালি"
              : "Your wishlist is empty"}
          </p>
          <p className="text-[12.5px] text-[#574D43]">
            {locale === "bn"
              ? "পছন্দের পোশাকে হার্ট আইকনে ক্লিক করে এখানে সংরক্ষণ করুন।"
              : "Tap the heart icon on any garment to save it here."}
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center h-9 px-5 bg-[#141414] text-[#F5F1EA] text-[12.5px] font-semibold rounded-[2px] hover:bg-[#C8102E]"
          >
            {locale === "bn" ? "কালেকশন দেখুন" : "Explore Shop"}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {savedProducts.map((product) => {
            const imgUrl = product.images?.[0]?.url;
            return (
              <div key={product.id} className="group space-y-2">
                <div className="relative aspect-[4/5] bg-[#FFF3E6] overflow-hidden rounded-[2px]">
                  <Link href={`/product/${product.slug}`} className="block h-full w-full">
                    {imgUrl && (
                      <img
                        src={imgUrl}
                        alt={locale === "bn" ? product.name_bn : product.name_en}
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    )}
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={
                      locale === "bn" ? "উইশলিস্ট থেকে সরান" : "Remove from wishlist"
                    }
                    className="absolute top-2 right-2 h-8 w-8 rounded-full bg-[#FFFBF4]/90 text-[#C8102E] inline-flex items-center justify-center hover:bg-[#FFFBF4] transition-colors shadow-sm"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-1">
                  <Link
                    href={`/product/${product.slug}`}
                    className="block text-[13px] font-medium text-[#141414] truncate hover:underline"
                  >
                    {locale === "bn" ? product.name_bn : product.name_en}
                  </Link>
                  <p className="text-[13px] font-bold text-[#141414] tabular-nums">
                    {formatPriceTk(product.price_tk, locale)}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(product)}
                    className="w-full h-8 bg-[#141414] text-[#F5F1EA] text-[12px] font-semibold rounded-[2px] hover:bg-[#C8102E] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{locale === "bn" ? "ব্যাগে যোগ করুন" : "Add to Bag"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
