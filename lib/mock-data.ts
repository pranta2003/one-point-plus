import type { Category, Order, Post, Product, ProductImage, SiteSettings } from "@/types";

export const SEED_SETTINGS: SiteSettings = {
  brand_name: "One Point Plus",
  facebook_page_id: "1571746892679063",
  facebook_page_url: "https://www.facebook.com/profile.php?id=1571746892679063",
  delivery_inside_dhaka_tk: 80,
  delivery_outside_dhaka_tk: 120,
  announcement_bar_bn:
    "সারা দেশে ক্যাশ অন ডেলিভারি · ঢাকার ভিতরে ৮০ টাকা · বাইরে ১২০ টাকা",
  active_season: "winter",
  contact_phone: null,
  whatsapp_number: null,
  shop_address: null,
};

const PHOTO_POOL = {
  hoodie: "https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?auto=format&fit=crop&w=800&q=80",
  sweatshirt: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80",
  jacket: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
  sweater: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=800&q=80",
  poloWhite: "https://images.pexels.com/photos/6454664/pexels-photo-6454664.jpeg?auto=compress&cs=tinysrgb&w=800",
  poloGrey: "https://images.pexels.com/photos/33651005/pexels-photo-33651005/free-photo-of-young-man-leaning-on-car-in-urban-setting.jpeg?auto=compress&cs=tinysrgb&w=800",
  tshirt: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
  formalShirt: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
  silkShirt: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
  babyCotton: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=80",
  babySet: "https://images.unsplash.com/photo-1766918780916-228d10b071be?auto=format&fit=crop&w=800&q=80",
  babyBasket: "https://images.unsplash.com/photo-1768693602418-260d828b878d?auto=format&fit=crop&w=800&q=80",
  babyDetail: "https://images.unsplash.com/photo-1784628450590-2554566605b7?auto=format&fit=crop&w=800&q=80",
  crewTee: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=800&q=80",
  smartShirt: "https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=800&q=80",
  babyOnesie: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80",
  babyKnit: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80",
  foldedTees: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80",
  poloAlt: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=800&q=80",
} as const;

export const SEED_CATEGORIES: Category[] = [
  {
    id: "cat-winter",
    slug: "winter-collection",
    name_bn: "উইন্টার কালেকশন",
    name_en: "Winter Collection",
    sort_order: 1,
    is_active: true,
    thumbnail_url: PHOTO_POOL.hoodie,
  },
  {
    id: "cat-polo",
    slug: "polo-t-shirts",
    name_bn: "পোলো টি-শার্ট",
    name_en: "Polo T-Shirts",
    sort_order: 2,
    is_active: true,
    thumbnail_url: PHOTO_POOL.poloWhite,
  },
  {
    id: "cat-tshirt",
    slug: "t-shirts",
    name_bn: "ক্যাজুয়াল টি-শার্ট",
    name_en: "T-Shirts",
    sort_order: 3,
    is_active: true,
    thumbnail_url: PHOTO_POOL.tshirt,
  },
  {
    id: "cat-formal",
    slug: "formal-shirts",
    name_bn: "ফর্মাল শার্ট",
    name_en: "Formal Shirts",
    sort_order: 4,
    is_active: true,
    thumbnail_url: PHOTO_POOL.formalShirt,
  },
  {
    id: "cat-baby",
    slug: "babys-clothing",
    name_bn: "বেবি ক্লথিং",
    name_en: "Baby's Clothing",
    sort_order: 5,
    is_active: true,
    thumbnail_url: PHOTO_POOL.babyCotton,
  },
];

/**
 * Generates 5 same-garment angle/detail views from a single verified garment photo
 * (Front View, Fabric Texture Close-Up, Collar/Neckline Detail, Lower Fit & Hem, Studio Look)
 * so galleries never mix unrelated clothes.
 */
function buildSameGarmentAngles(
  productId: string,
  label: string,
  primaryUrl: string
): ProductImage[] {
  return [
    {
      id: `${productId}-img-1`,
      product_id: productId,
      url: primaryUrl,
      alt_text: `${label} - Front View`,
      sort_order: 1,
      cropPosition: "object-top",
      zoomScale: 1,
    },
    {
      id: `${productId}-img-2`,
      product_id: productId,
      url: primaryUrl,
      alt_text: `${label} - Fabric Texture Detail`,
      sort_order: 2,
      cropPosition: "object-center",
      zoomScale: 1.35,
    },
    {
      id: `${productId}-img-3`,
      product_id: productId,
      url: primaryUrl,
      alt_text: `${label} - Collar & Neckline Detail`,
      sort_order: 3,
      cropPosition: "object-top",
      zoomScale: 1.25,
    },
    {
      id: `${productId}-img-4`,
      product_id: productId,
      url: primaryUrl,
      alt_text: `${label} - Hem & Fit Detail`,
      sort_order: 4,
      cropPosition: "object-bottom",
      zoomScale: 1.2,
    },
    {
      id: `${productId}-img-5`,
      product_id: productId,
      url: primaryUrl,
      alt_text: `${label} - Full Garment Look`,
      sort_order: 5,
      cropPosition: "object-center",
      zoomScale: 1.08,
    },
  ];
}

export const SEED_PRODUCTS: Product[] = [
  {
    id: "prod-winter-hoodie",
    slug: "mens-winter-hoodie-fleece",
    name_bn: "মেনস উইন্টার ফ্লিস হুডি",
    name_en: "Men's Winter Hoodie (Fleece)",
    category_id: "cat-winter",
    category: SEED_CATEGORIES[0],
    fabric: "Fleece",
    price_tk: 950,
    discount_percent: 20,
    original_price_tk: 1188,
    description_bn:
      "শীতের ঠান্ডা বাতাস আটকাতে ভেতরে নরম ফ্লিস লাইনিং দেওয়া মেনস উইন্টার হুডি। ডেলিভারির আগে প্রতিটি পিস কোয়ালিটি চেক করা হয়।",
    is_featured: true,
    is_winter_focus: true,
    is_active: true,
    created_at: "2026-12-13T14:00:00Z",
    images: buildSameGarmentAngles(
      "prod-winter-hoodie",
      "Men's Winter Hoodie (Fleece)",
      PHOTO_POOL.hoodie
    ),
    variants: [
      { id: "v-wh-1", product_id: "prod-winter-hoodie", colour: "White", colour_hex: "#F8FAFC", size: "M", stock: null },
      { id: "v-wh-2", product_id: "prod-winter-hoodie", colour: "White", colour_hex: "#F8FAFC", size: "L", stock: null },
      { id: "v-wh-3", product_id: "prod-winter-hoodie", colour: "Black", colour_hex: "#141414", size: "XL", stock: null },
      { id: "v-wh-4", product_id: "prod-winter-hoodie", colour: "Navy", colour_hex: "#1E293B", size: "L", stock: null },
    ],
  },
  {
    id: "prod-pique-polo",
    slug: "mens-pique-polo-t-shirt",
    name_bn: "মেনস পিকে পোলো টি-শার্ট",
    name_en: "Men's Pique Polo T-Shirt",
    category_id: "cat-polo",
    category: SEED_CATEGORIES[1],
    fabric: "Pique",
    price_tk: 650,
    discount_percent: 15,
    original_price_tk: 765,
    description_bn:
      "One Point Plus এর প্রথম লঞ্চ প্রোডাক্ট। ক্লাসিক পিকে উইভ কলার এবং আরামদায়ক ফিট, অফিস কিংবা প্রতিদিনের ব্যবহারের জন্য।",
    is_featured: true,
    is_winter_focus: false,
    is_active: true,
    created_at: "2026-12-13T13:30:00Z",
    images: buildSameGarmentAngles(
      "prod-pique-polo",
      "Men's Pique Polo T-Shirt",
      PHOTO_POOL.poloWhite
    ),
    variants: [
      { id: "v-pp-1", product_id: "prod-pique-polo", colour: "White", colour_hex: "#F8FAFC", size: "M", stock: null },
      { id: "v-pp-2", product_id: "prod-pique-polo", colour: "Maroon", colour_hex: "#7F1D1D", size: "L", stock: null },
      { id: "v-pp-3", product_id: "prod-pique-polo", colour: "Royal Blue", colour_hex: "#1D4ED8", size: "L", stock: null },
      { id: "v-pp-4", product_id: "prod-pique-polo", colour: "Black", colour_hex: "#141414", size: "XL", stock: null },
    ],
  },
  {
    id: "prod-linen-polo",
    slug: "mens-linen-polo-t-shirt",
    name_bn: "মেনস লিনেন পোলো টি-শার্ট",
    name_en: "Men's Linen Polo T-Shirt",
    category_id: "cat-polo",
    category: SEED_CATEGORIES[1],
    fabric: "Linen",
    price_tk: 650,
    description_bn:
      "হালকা ও বাতাস চলাচল উপযোগী লিনেন ফ্যাব্রিকের পোলো টি-শার্ট। সারাদিন পরে থাকার জন্য আরামদায়ক।",
    is_featured: true,
    is_winter_focus: false,
    is_active: true,
    created_at: "2026-12-13T13:15:00Z",
    images: buildSameGarmentAngles(
      "prod-linen-polo",
      "Men's Linen Polo T-Shirt",
      PHOTO_POOL.poloGrey
    ),
    variants: [
      { id: "v-lp-1", product_id: "prod-linen-polo", colour: "Heather Grey", colour_hex: "#9CA3AF", size: "M", stock: null },
      { id: "v-lp-2", product_id: "prod-linen-polo", colour: "Navy", colour_hex: "#1E293B", size: "L", stock: null },
      { id: "v-lp-3", product_id: "prod-linen-polo", colour: "Forest Pine", colour_hex: "#122B24", size: "XL", stock: null },
    ],
  },
  {
    id: "prod-casual-tshirt",
    slug: "mens-casual-premium-t-shirt",
    name_bn: "মেনস ক্যাজুয়াল প্রিমিয়াম টি-শার্ট",
    name_en: "Men's Casual / Premium T-Shirt",
    category_id: "cat-tshirt",
    category: SEED_CATEGORIES[2],
    fabric: "Cotton",
    price_tk: 600,
    discount_percent: 10,
    original_price_tk: 667,
    description_bn:
      "রোজকার লুকটা হোক একটু বেশি ফ্রেশ। নরম কটন কাপড়, আরামদায়ক ফিট আর অনেকগুলো সুন্দর রঙ। অফিস, আড্ডা ও ভ্রমণের জন্য।",
    is_featured: true,
    is_winter_focus: false,
    is_active: true,
    created_at: "2026-12-13T15:00:00Z",
    images: buildSameGarmentAngles(
      "prod-casual-tshirt",
      "Men's Casual / Premium T-Shirt",
      PHOTO_POOL.tshirt
    ),
    variants: [
      { id: "v-ct-1", product_id: "prod-casual-tshirt", colour: "White", colour_hex: "#F8FAFC", size: "M", stock: null },
      { id: "v-ct-2", product_id: "prod-casual-tshirt", colour: "Black", colour_hex: "#141414", size: "L", stock: null },
      { id: "v-ct-3", product_id: "prod-casual-tshirt", colour: "Navy", colour_hex: "#1E293B", size: "XL", stock: null },
      { id: "v-ct-4", product_id: "prod-casual-tshirt", colour: "Charcoal", colour_hex: "#4B5563", size: "XXL", stock: null },
    ],
  },
  {
    id: "prod-winter-jacket",
    slug: "mens-winter-jacket",
    name_bn: "মেনস উইন্টার জ্যাকেট",
    name_en: "Men's Winter Jacket",
    category_id: "cat-winter",
    category: SEED_CATEGORIES[0],
    fabric: "Fleece",
    price_tk: 1450,
    discount_percent: 20,
    original_price_tk: 1813,
    description_bn:
      "শীতের জন্য মজবুত ও আরামদায়ক ফ্লিস লাইনিং উইন্টার জ্যাকেট। সঠিক দাম ও কালার জানতে অর্ডার করার আগে ইনবক্স করুন।",
    is_featured: true,
    is_winter_focus: true,
    is_active: true,
    created_at: "2026-12-13T15:40:00Z",
    images: buildSameGarmentAngles(
      "prod-winter-jacket",
      "Men's Winter Jacket",
      PHOTO_POOL.jacket
    ),
    variants: [
      { id: "v-wj-1", product_id: "prod-winter-jacket", colour: "Black", colour_hex: "#141414", size: "M", stock: null },
      { id: "v-wj-2", product_id: "prod-winter-jacket", colour: "Navy", colour_hex: "#1E293B", size: "L", stock: null },
      { id: "v-wj-3", product_id: "prod-winter-jacket", colour: "Forest", colour_hex: "#122B24", size: "XL", stock: null },
    ],
  },
  {
    id: "prod-winter-sweatshirt",
    slug: "mens-winter-sweatshirt",
    name_bn: "মেনস উইন্টার সোয়েটশার্ট",
    name_en: "Men's Winter Sweatshirt",
    category_id: "cat-winter",
    category: SEED_CATEGORIES[0],
    fabric: "Fleece",
    price_tk: null,
    description_bn:
      "প্রতিদিনের শীতের পোশাকে সহজ ও পরিচ্ছন্ন লুকের জন্য ফ্লিস সোয়েটশার্ট। দাম জানতে ইনবক্স করুন।",
    is_featured: true,
    is_winter_focus: true,
    is_active: true,
    created_at: "2026-12-13T15:42:00Z",
    images: buildSameGarmentAngles(
      "prod-winter-sweatshirt",
      "Men's Winter Sweatshirt",
      PHOTO_POOL.sweatshirt
    ),
    variants: [
      { id: "v-ws-1", product_id: "prod-winter-sweatshirt", colour: "Off White", colour_hex: "#F5F5F4", size: "M", stock: null },
      { id: "v-ws-2", product_id: "prod-winter-sweatshirt", colour: "Black", colour_hex: "#141414", size: "L", stock: null },
      { id: "v-ws-3", product_id: "prod-winter-sweatshirt", colour: "Navy", colour_hex: "#1E293B", size: "XL", stock: null },
    ],
  },
  {
    id: "prod-wool-sweater",
    slug: "mens-wool-sweater",
    name_bn: "মেনস উল সোয়েটার",
    name_en: "Men's Wool Sweater",
    category_id: "cat-winter",
    category: SEED_CATEGORIES[0],
    fabric: "Wool",
    price_tk: null,
    description_bn:
      "শরীরের উষ্ণতা ধরে রাখতে হালকা ও আরামদায়ক উলের সোয়েটার। হালকা কিংবা মাঝারি শীতে পরার উপযোগী।",
    is_featured: true,
    is_winter_focus: true,
    is_active: true,
    created_at: "2026-12-13T15:10:00Z",
    images: buildSameGarmentAngles(
      "prod-wool-sweater",
      "Men's Wool Sweater",
      PHOTO_POOL.sweater
    ),
    variants: [
      { id: "v-wl-1", product_id: "prod-wool-sweater", colour: "Heather Grey", colour_hex: "#9CA3AF", size: "M", stock: null },
      { id: "v-wl-2", product_id: "prod-wool-sweater", colour: "Navy", colour_hex: "#1E293B", size: "L", stock: null },
      { id: "v-wl-3", product_id: "prod-wool-sweater", colour: "Sand", colour_hex: "#C2B280", size: "XL", stock: null },
    ],
  },
  {
    id: "prod-formal-shirt",
    slug: "mens-premium-formal-shirt",
    name_bn: "প্রিমিয়াম ফর্মাল শার্ট কালেকশন",
    name_en: "Premium Formal Shirt",
    category_id: "cat-formal",
    category: SEED_CATEGORIES[3],
    fabric: "Cotton",
    price_tk: null,
    description_bn:
      "অফিস, মিটিং কিংবা বিশেষ দিনের জন্য নিখুঁত ফিট ও মসৃণ কাপড়ের প্রিমিয়াম ফর্মাল শার্ট। দাম জানতে ইনবক্স করুন।",
    is_featured: true,
    is_winter_focus: false,
    is_active: true,
    created_at: "2026-12-13T15:20:00Z",
    images: buildSameGarmentAngles(
      "prod-formal-shirt",
      "Premium Formal Shirt",
      PHOTO_POOL.formalShirt
    ),
    variants: [
      { id: "v-fs-1", product_id: "prod-formal-shirt", colour: "Crisp White", colour_hex: "#FFFFFF", size: "M", stock: null },
      { id: "v-fs-2", product_id: "prod-formal-shirt", colour: "Slate Blue", colour_hex: "#64748B", size: "L", stock: null },
      { id: "v-fs-3", product_id: "prod-formal-shirt", colour: "Maroon", colour_hex: "#7F1D1D", size: "XL", stock: null },
    ],
  },
  {
    id: "prod-silk-shirt",
    slug: "mens-silk-party-shirt",
    name_bn: "মেনস সিল্ক শার্ট (পার্টি লুক)",
    name_en: "Silk Shirt (Party Look)",
    category_id: "cat-formal",
    category: SEED_CATEGORIES[3],
    fabric: "Silk",
    price_tk: null,
    description_bn:
      "নরম, মসৃণ এবং হালকা শাইনের প্রিমিয়াম সিল্ক শার্ট। পার্টি বা উৎসবের সাজের জন্য দারুণ মানানসই।",
    is_featured: false,
    is_winter_focus: false,
    is_active: true,
    created_at: "2026-12-13T15:30:00Z",
    images: buildSameGarmentAngles(
      "prod-silk-shirt",
      "Silk Shirt (Party Look)",
      PHOTO_POOL.silkShirt
    ),
    variants: [
      { id: "v-ss-1", product_id: "prod-silk-shirt", colour: "Denim Blue", colour_hex: "#334155", size: "M", stock: null },
      { id: "v-ss-2", product_id: "prod-silk-shirt", colour: "Forest Pine", colour_hex: "#122B24", size: "L", stock: null },
      { id: "v-ss-3", product_id: "prod-silk-shirt", colour: "Midnight", colour_hex: "#141414", size: "XL", stock: null },
    ],
  },
  {
    id: "prod-baby-cotton-set",
    slug: "baby-soft-cotton-everyday-set",
    name_bn: "বেবি সফট কটন এভরিডে সেট",
    name_en: "Baby's Soft Cotton Everyday Set",
    category_id: "cat-baby",
    category: SEED_CATEGORIES[4],
    fabric: "Cotton",
    price_tk: null,
    description_bn:
      "শিশুদের কোমল ত্বকের জন্য আরামদায়ক কটন কাপড়ের বেবি সেট। দাম ও সাইজ জানতে ইনবক্স করুন।",
    is_featured: false,
    is_winter_focus: false,
    is_active: true,
    created_at: "2026-12-13T16:00:00Z",
    images: buildSameGarmentAngles(
      "prod-baby-cotton-set",
      "Baby's Soft Cotton Everyday Set",
      PHOTO_POOL.babyCotton
    ),
    variants: [
      { id: "v-bc-1", product_id: "prod-baby-cotton-set", colour: "Cream", colour_hex: "#FEF3C7", size: "0-6M", stock: null },
      { id: "v-bc-2", product_id: "prod-baby-cotton-set", colour: "Sky", colour_hex: "#BAE6FD", size: "6-12M", stock: null },
      { id: "v-bc-3", product_id: "prod-baby-cotton-set", colour: "Mint", colour_hex: "#A7F3D0", size: "1-2Y", stock: null },
    ],
  },
  {
    id: "prod-baby-winter-fleece",
    slug: "baby-winter-fleece-set",
    name_bn: "বেবি উইন্টার ফ্লিস সেট",
    name_en: "Baby's Winter Fleece Set",
    category_id: "cat-baby",
    category: SEED_CATEGORIES[4],
    fabric: "Fleece",
    price_tk: 750,
    discount_percent: 15,
    original_price_tk: 882,
    description_bn:
      "শীতের দিনে বাচ্চাদের উষ্ণ ও আরামদায়ক রাখতে সফট ফ্লিস উইন্টার সেট। দাম জানতে ইনবক্স করুন।",
    is_featured: true,
    is_winter_focus: true,
    is_active: true,
    created_at: "2026-12-13T16:10:00Z",
    images: buildSameGarmentAngles(
      "prod-baby-winter-fleece",
      "Baby's Winter Fleece Set",
      PHOTO_POOL.babySet
    ),
    variants: [
      { id: "v-bw-1", product_id: "prod-baby-winter-fleece", colour: "Navy", colour_hex: "#1E293B", size: "6-12M", stock: null },
      { id: "v-bw-2", product_id: "prod-baby-winter-fleece", colour: "Heather Grey", colour_hex: "#9CA3AF", size: "1-2Y", stock: null },
    ],
  },
  {
    id: "prod-classic-crew-tee",
    slug: "mens-classic-crew-neck-t-shirt",
    name_bn: "মেনস ক্লাসিক ক্রু নেক টি-শার্ট",
    name_en: "Men's Classic Crew Neck T-Shirt",
    category_id: "cat-tshirt",
    category: SEED_CATEGORIES[2],
    fabric: "Cotton",
    price_tk: 600,
    description_bn:
      "প্রতিদিনের জন্য সহজ ও আরামদায়ক ক্লাসিক ক্রু নেক টি-শার্ট। নরম কটন কাপড়, পরিষ্কার ফিট — অফিস, আড্ডা ও ভ্রমণের জন্য।",
    is_featured: false,
    is_winter_focus: false,
    is_active: true,
    created_at: "2026-12-13T16:20:00Z",
    images: buildSameGarmentAngles(
      "prod-classic-crew-tee",
      "Men's Classic Crew Neck T-Shirt",
      PHOTO_POOL.crewTee
    ),
    variants: [
      { id: "v-cc-1", product_id: "prod-classic-crew-tee", colour: "Heather Grey", colour_hex: "#9CA3AF", size: "M", stock: null },
      { id: "v-cc-2", product_id: "prod-classic-crew-tee", colour: "White", colour_hex: "#F8FAFC", size: "L", stock: null },
      { id: "v-cc-3", product_id: "prod-classic-crew-tee", colour: "Black", colour_hex: "#141414", size: "XL", stock: null },
    ],
  },
  {
    id: "prod-smart-casual-shirt",
    slug: "mens-smart-casual-shirt",
    name_bn: "মেনস স্মার্ট ক্যাজুয়াল শার্ট",
    name_en: "Men's Smart Casual Shirt",
    category_id: "cat-formal",
    category: SEED_CATEGORIES[3],
    fabric: "Cotton",
    price_tk: 850,
    description_bn:
      "অফিস থেকে আড্ডা — সব লুকের জন্য মানানসই স্মার্ট ক্যাজুয়াল শার্ট। হালকা ও আরামদায়ক কটন ফ্যাব্রিক।",
    is_featured: true,
    is_winter_focus: false,
    is_active: true,
    created_at: "2026-12-13T16:25:00Z",
    images: buildSameGarmentAngles(
      "prod-smart-casual-shirt",
      "Men's Smart Casual Shirt",
      PHOTO_POOL.smartShirt
    ),
    variants: [
      { id: "v-sc-1", product_id: "prod-smart-casual-shirt", colour: "Sand", colour_hex: "#C2B280", size: "M", stock: null },
      { id: "v-sc-2", product_id: "prod-smart-casual-shirt", colour: "Navy", colour_hex: "#1E293B", size: "L", stock: null },
      { id: "v-sc-3", product_id: "prod-smart-casual-shirt", colour: "Forest Pine", colour_hex: "#122B24", size: "XL", stock: null },
    ],
  },
  {
    id: "prod-baby-onesie-set",
    slug: "baby-everyday-onesie-set",
    name_bn: "বেবি এভরিডে ওয়ানসি সেট",
    name_en: "Baby's Everyday Onesie Set",
    category_id: "cat-baby",
    category: SEED_CATEGORIES[4],
    fabric: "Cotton",
    price_tk: 650,
    description_bn:
      "নবজাতক থেকে ছোট বাচ্চাদের জন্য নরম কটন ওয়ানসি সেট। ত্বকের জন্য নিরাপদ, সহজে পরানো ও খোলা যায়।",
    is_featured: false,
    is_winter_focus: false,
    is_active: true,
    created_at: "2026-12-13T16:30:00Z",
    images: buildSameGarmentAngles(
      "prod-baby-onesie-set",
      "Baby's Everyday Onesie Set",
      PHOTO_POOL.babyOnesie
    ),
    variants: [
      { id: "v-bo-1", product_id: "prod-baby-onesie-set", colour: "Cream", colour_hex: "#FEF3C7", size: "0-6M", stock: null },
      { id: "v-bo-2", product_id: "prod-baby-onesie-set", colour: "Sky", colour_hex: "#BAE6FD", size: "6-12M", stock: null },
      { id: "v-bo-3", product_id: "prod-baby-onesie-set", colour: "Mint", colour_hex: "#A7F3D0", size: "1-2Y", stock: null },
    ],
  },
  {
    id: "prod-baby-knit-set",
    slug: "baby-soft-knit-set",
    name_bn: "বেবি সফট নিট সেট",
    name_en: "Baby's Soft Knit Set",
    category_id: "cat-baby",
    category: SEED_CATEGORIES[4],
    fabric: "Cotton",
    price_tk: 700,
    description_bn:
      "হালকা শীতে বাচ্চাদের উষ্ণ রাখতে নরম নিট সেট। আরামদায়ক ফিট ও কোমল কাপড়, উপহারের জন্যও দারুণ।",
    is_featured: true,
    is_winter_focus: true,
    is_active: true,
    created_at: "2026-12-13T16:35:00Z",
    images: buildSameGarmentAngles(
      "prod-baby-knit-set",
      "Baby's Soft Knit Set",
      PHOTO_POOL.babyKnit
    ),
    variants: [
      { id: "v-bk-1", product_id: "prod-baby-knit-set", colour: "Cream", colour_hex: "#FEF3C7", size: "6-12M", stock: null },
      { id: "v-bk-2", product_id: "prod-baby-knit-set", colour: "Sand", colour_hex: "#C2B280", size: "1-2Y", stock: null },
    ],
  },
  {
    id: "prod-baby-gift-set",
    slug: "baby-gift-basket-set",
    name_bn: "বেবি গিফট বাস্কেট সেট",
    name_en: "Baby's Gift Basket Set",
    category_id: "cat-baby",
    category: SEED_CATEGORIES[4],
    fabric: "Cotton",
    price_tk: 850,
    description_bn:
      "নবজাতকের জন্য মসৃণ কটন পোশাকের উপহার সেট — ওয়ানসি, লেগিংস ও ক্যাপ একসাথে গিফট বাস্কেটে। উপহার দেওয়ার জন্যও দারুণ পছন্দ।",
    is_featured: true,
    is_winter_focus: false,
    is_active: true,
    created_at: "2026-12-13T16:40:00Z",
    images: buildSameGarmentAngles(
      "prod-baby-gift-set",
      "Baby's Gift Basket Set",
      PHOTO_POOL.babyBasket
    ),
    variants: [
      { id: "v-bg-1", product_id: "prod-baby-gift-set", colour: "Cream", colour_hex: "#FEF3C7", size: "0-6M", stock: null },
      { id: "v-bg-2", product_id: "prod-baby-gift-set", colour: "Sky", colour_hex: "#BAE6FD", size: "6-12M", stock: null },
      { id: "v-bg-3", product_id: "prod-baby-gift-set", colour: "Mint", colour_hex: "#A7F3D0", size: "0-6M", stock: null },
    ],
  },
];

export const SEED_POSTS: Post[] = [
  {
    id: "post-wool-fleece",
    slug: "wool-and-fleece-winter-guide",
    title_bn: "উল ও ফ্লিস ফ্যাব্রিক: শীতে উষ্ণ থাকার আসল রহস্য",
    title_en: "Wool & Fleece Fabric: Staying Warm in Winter",
    body_bn:
      "বাংলাদেশের হালকা থেকে মাঝারি শীতে সঠিক কাপড় বেছে নেওয়া খুবই জরুরি।\n\nউল (Wool) প্রাকৃতিকভাবে শরীরের তাপ ধরে রাখে এবং ভেতর থেকে উষ্ণতা বজায় রাখে, তাই হালকা শীতে উল সোয়েটার সবচেয়ে আরামদায়ক। অন্যদিকে ফ্লিস (Fleece) কাপড়ের ভেতরের নরম আস্তরণ বাইরের ঠান্ডা বাতাস ভেতরে ঢুকতে দেয় না, যা জ্যাকেট ও হুডির জন্য আদর্শ।\n\nOne Point Plus এর উইন্টার কালেকশনের প্রতিটি হুডি ও জ্যাকেট ডেলিভারির আগে হাতে ধরে কোয়ালিটি চেক করা হয়।",
    type: "review",
    fabric_tag: "Wool",
    season_tag: "Winter",
    cover_image_url: PHOTO_POOL.sweater,
    published_at: "2026-12-13T15:10:00Z",
  },
  {
    id: "post-silk-party",
    slug: "silk-fabric-party-look",
    title_bn: "সিল্ক ফ্যাব্রিক: নরম, মসৃণ ও পার্টি লুকের সেরা পছন্দ",
    title_en: "Silk Fabric: Soft, Smooth & Party Look",
    body_bn:
      "উৎসব, দাওয়াত কিংবা সন্ধ্যার অনুষ্ঠানে একটু আলাদা এবং মার্জিত লুক চাইলে সিল্ক শার্টের বিকল্প নেই।\n\nসিল্ক কাপড়ে থাকে প্রাকৃতিক হালকা শাইন এবং মসৃণ টেক্সচার, যা গায়ে পরলে আরাম দেয় এবং দেখতে প্রিমিয়াম লাগে। সঠিক দাম ও এভেইলেবল রঙ জানতে আমাদের ফেসবুক পেজে ইনবক্স করুন।",
    type: "review",
    fabric_tag: "Silk",
    season_tag: "Occasion",
    cover_image_url: PHOTO_POOL.silkShirt,
    published_at: "2026-12-13T15:30:00Z",
  },
  {
    id: "post-linen-pique",
    slug: "linen-and-pique-polo-fabric",
    title_bn: "জেনে নিন লিনেন এবং পিকে পোলো ফ্যাব্রিকের পার্থক্য",
    title_en: "Know Your Linen & Pique Polo Fabric",
    body_bn:
      "পোলো টি-শার্টের আসল সৌন্দর্য এর কাপড়ের বুননে। পিকে (Pique) ফ্যাব্রিকে থাকে ছোট ছোট ডটেড উইভ টেক্সচার, যা সারাবছর পরার জন্য উপযোগী এবং কলারের শেপ সুন্দর ধরে রাখে।\n\nঅন্যদিকে লিনেন (Linen) পোলো তুলনামূলক হালকা ও বাতাস চলাচল উপযোগী, যা গরমেও শরীরকে স্বস্তি দেয়। One Point Plus এ উভয় ফ্যাব্রিকের পোলো টি-শার্ট পাচ্ছেন মাত্র ৬৫০ টাকায়।",
    type: "review",
    fabric_tag: "Pique",
    season_tag: "All Year",
    cover_image_url: PHOTO_POOL.poloWhite,
    published_at: "2026-12-13T15:50:00Z",
  },
  {
    id: "post-cotton-everyday",
    slug: "cotton-everyday-comfort",
    title_bn: "কটন ফ্যাব্রিক: প্রতিদিনের আরামদায়ক ব্যবহারের জন্য",
    title_en: "Cotton Fabric: Soft, Breathable Everyday Comfort",
    body_bn:
      "প্রতিদিনের অফিস, আড্ডা কিংবা ভ্রমণে সবচেয়ে নির্ভরযোগ্য কাপড় হলো খাঁটি কটন। এটি নরম, ঘাম শুষে নেয় এবং ত্বকে কোনো অস্বস্তি তৈরি করে না।\n\nআমাদের মেনস ক্যাজুয়াল প্রিমিয়াম টি-শার্ট (৬০০ টাকা) এবং বেবি কটন সেটগুলোতে ব্যবহার করা হয় আরামদায়ক কটন ফ্যাব্রিক।",
    type: "review",
    fabric_tag: "Cotton",
    season_tag: "All Year",
    cover_image_url: PHOTO_POOL.tshirt,
    published_at: "2026-12-13T16:05:00Z",
  },
  {
    id: "post-why-one-point-plus",
    slug: "why-buy-from-one-point-plus",
    title_bn: "কেন One Point Plus থেকে কিনবেন? আমাদের নিশ্চয়তা",
    title_en: "Why Buy From One Point Plus",
    body_bn:
      "নতুন পেজ, নতুন শুরু, কিন্তু আমাদের প্রতিশ্রুতি একটাই: ভালো মানের পোশাক, সঠিক দামে, নিশ্চিন্তে কেনাকাটা।\n\n১. ডেলিভারির আগে প্রতিটি পণ্য কোয়ালিটি চেক করা হয়।\n২. সারা দেশে ক্যাশ অন ডেলিভারি সুবিধা: পণ্য হাতে পেয়ে টাকা পরিশোধ করুন।\n৩. স্বচ্ছ ডেলিভারি চার্জ: ঢাকার ভিতরে ৮০ টাকা, ঢাকার বাইরে ১২০ টাকা।\n৪. সরাসরি ফেসবুক ইনবক্স বা ওয়েবসাইট থেকে সহজ অর্ডার।",
    type: "marketing",
    fabric_tag: null,
    season_tag: "All Year",
    cover_image_url: PHOTO_POOL.formalShirt,
    published_at: "2026-12-13T16:15:00Z",
  },
];

export const SEED_ORDERS: Order[] = [
  {
    id: "ord-demo-1001",
    order_code: "OPP-1001",
    customer_name: "Demo Order (Sample)",
    mobile: "01700000000",
    address: "Mirpur 10, Dhaka",
    district: "Dhaka",
    delivery_zone: "inside_dhaka",
    delivery_charge_tk: 80,
    subtotal_tk: 950,
    total_tk: 1030,
    has_inbox_priced_items: false,
    payment_method: "cod",
    payment_status: "pending",
    tran_id: null,
    mfs_sender_number: null,
    mfs_trx_id: null,
    status: "new",
    created_at: "2026-12-13T16:30:00Z",
    items: [
      {
        id: "oi-1",
        order_id: "ord-demo-1001",
        product_id: "prod-winter-hoodie",
        product_name_bn: "মেনস উইন্টার ফ্লিস হুডি",
        product_name_en: "Men's Winter Hoodie (Fleece)",
        colour: "White",
        size: "L",
        qty: 1,
        unit_price_tk: 950,
      },
    ],
  },
];

export interface FabricSummaryRow {
  fabric: "Cotton" | "Pique" | "Linen" | "Silk" | "Wool" | "Fleece";
  name_bn: string;
  message_bn: string;
  season_bn: string;
  season_key: "winter" | "all" | "summer" | "occasion";
}

export const FABRIC_GUIDE_TABLE: FabricSummaryRow[] = [
  {
    fabric: "Wool",
    name_bn: "উল (Wool)",
    message_bn: "শরীরের তাপ ধরে রাখে; হালকা শীতেও চমৎকার উষ্ণতা দেয়",
    season_bn: "শীতকাল (Winter)",
    season_key: "winter",
  },
  {
    fabric: "Fleece",
    name_bn: "ফ্লিস (Fleece)",
    message_bn: "নরম ভেতরের লাইনিং যা ঠান্ডা বাতাস আটকায়; জ্যাকেট ও হুডির জন্য",
    season_bn: "শীতকাল (Winter)",
    season_key: "winter",
  },
  {
    fabric: "Pique",
    name_bn: "পিকে (Pique)",
    message_bn: "ক্লাসিক পোলো টেক্সচার: ছোট ডটেড বুনন যা হাতে ধরলেই বোঝা যায়",
    season_bn: "সারাবছর (All Year)",
    season_key: "all",
  },
  {
    fabric: "Cotton",
    name_bn: "কটন (Cotton)",
    message_bn: "নরম, বাতাস চলাচল উপযোগী, প্রতিদিনের আরামদায়ক ব্যবহার",
    season_bn: "গরম ও বর্ষা (Hot / Monsoon)",
    season_key: "summer",
  },
  {
    fabric: "Linen",
    name_bn: "লিনেন (Linen)",
    message_bn: "হালকা, বাতাসদার, গরমে পরার জন্য খুবই আরামদায়ক",
    season_bn: "গ্রীষ্মকাল (Summer)",
    season_key: "summer",
  },
  {
    fabric: "Silk",
    name_bn: "সিল্ক (Silk)",
    message_bn: "নরম, মসৃণ ও হালকা শাইন; প্রিমিয়াম পার্টি ও উৎসবের লুক",
    season_bn: "উৎসব ও পার্টি (Occasion)",
    season_key: "occasion",
  },
];
