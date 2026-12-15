export interface NavSubcategory {
  label_en: string;
  label_bn: string;
  href: string;
}

export interface MegaMenuCircleItem {
  id: string;
  label_en: string;
  label_bn: string;
  href: string;
  thumbnail_url: string | null;
  price_hint_tk?: number | null;
}

export interface NavCategoryItem {
  id: string;
  slug: string;
  label_en: string;
  label_bn: string;
  href: string;
  enabled: boolean;
  subcategories: NavSubcategory[];
  picks_for_you: MegaMenuCircleItem[];
  shop_by_style: MegaMenuCircleItem[];
}

const THUMBS = {
  hoodie: "https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?auto=format&fit=crop&w=300&q=80",
  sweatshirt: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=300&q=80",
  jacket: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=300&q=80",
  sweater: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=300&q=80",
  poloDark: "https://images.pexels.com/photos/6454664/pexels-photo-6454664.jpeg?auto=compress&cs=tinysrgb&w=300",
  poloLight: "https://images.pexels.com/photos/33651005/pexels-photo-33651005/free-photo-of-young-man-leaning-on-car-in-urban-setting.jpeg?auto=compress&cs=tinysrgb&w=300",
  tshirt: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=300&q=80",
  formal: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=300&q=80",
  silk: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=300&q=80",
  folded: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=300&q=80",
  babyCotton: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=300&q=80",
  babyWinter: "https://images.unsplash.com/photo-1766918780916-228d10b071be?auto=format&fit=crop&w=300&q=80",
  crewTee: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=300&q=80",
  smartShirt: "https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=300&q=80",
  foldedTees: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=300&q=80",
  poloAlt: "https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=300&q=80",
  portrait: "https://images.unsplash.com/photo-1552374196-c4e7ffc6e126?auto=format&fit=crop&w=300&q=80",
  babyFlatlay: "https://images.unsplash.com/photo-1544126592-807ade215a0b?auto=format&fit=crop&w=300&q=80",
  babyHanging: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=300&q=80",
  babyOnesie: "https://images.unsplash.com/photo-1491013516836-7db643ee125a?auto=format&fit=crop&w=300&q=80",
  babyKnit: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=300&q=80",
} as const;

export const STORE_NAVIGATION: NavCategoryItem[] = [
  {
    id: "categories",
    slug: "categories",
    label_en: "Categories",
    label_bn: "ক্যাটাগরি",
    href: "/shop",
    enabled: true,
    subcategories: [
      { label_en: "Winter Collection", label_bn: "উইন্টার কালেকশন", href: "/shop/winter-collection" },
      { label_en: "Polo T-Shirts", label_bn: "পোলো টি-শার্ট", href: "/shop/polo-t-shirts" },
      { label_en: "Casual T-Shirts", label_bn: "ক্যাজুয়াল টি-শার্ট", href: "/shop/t-shirts" },
      { label_en: "Formal Shirts", label_bn: "ফর্মাল শার্ট", href: "/shop/formal-shirts" },
      { label_en: "Baby's Clothing", label_bn: "বেবি কালেকশন", href: "/shop/babys-clothing" },
      { label_en: "Fabric Guide", label_bn: "ফ্যাব্রিক গাইড", href: "/fabric-guide" },
    ],
    picks_for_you: [
      { id: "pick-polo", label_en: "Men's Polo Shirts", label_bn: "পোলো টি-শার্ট", href: "/shop/polo-t-shirts", thumbnail_url: THUMBS.poloDark, price_hint_tk: 650 },
      { id: "pick-hoodie", label_en: "Winter Hoodies", label_bn: "উইন্টার হুডি", href: "/shop/winter-collection", thumbnail_url: THUMBS.hoodie, price_hint_tk: 950 },
      { id: "pick-tee", label_en: "Casual T-Shirts", label_bn: "টি-শার্ট", href: "/shop/t-shirts", thumbnail_url: THUMBS.tshirt, price_hint_tk: 600 },
      { id: "pick-formal", label_en: "Formal Shirts", label_bn: "ফর্মাল শার্ট", href: "/shop/formal-shirts", thumbnail_url: THUMBS.formal, price_hint_tk: null },
      { id: "pick-baby", label_en: "Baby's Clothing", label_bn: "বেবি কালেকশন", href: "/shop/babys-clothing", thumbnail_url: THUMBS.babyCotton, price_hint_tk: null },
      { id: "pick-silk", label_en: "Silk Party Shirts", label_bn: "সিল্ক শার্ট", href: "/shop/formal-shirts", thumbnail_url: THUMBS.silk, price_hint_tk: null },
    ],
    shop_by_style: [
      { id: "style-fleece", label_en: "Fleece Winter", label_bn: "ফ্লিস উইন্টার", href: "/shop/winter-collection?fabric=Fleece", thumbnail_url: THUMBS.sweatshirt },
      { id: "style-wool", label_en: "Wool Knitwear", label_bn: "উল সোয়েটার", href: "/shop/winter-collection?fabric=Wool", thumbnail_url: THUMBS.sweater },
      { id: "style-pique", label_en: "Pique Weave", label_bn: "পিকে পোলো", href: "/shop/polo-t-shirts?fabric=Pique", thumbnail_url: THUMBS.poloDark },
      { id: "style-cotton", label_en: "Soft Cotton", label_bn: "সফট কটন", href: "/shop/t-shirts?fabric=Cotton", thumbnail_url: THUMBS.poloLight },
      { id: "style-linen", label_en: "Breathable Linen", label_bn: "লিনেন পোলো", href: "/shop/polo-t-shirts?fabric=Linen", thumbnail_url: THUMBS.folded },
      { id: "style-silk", label_en: "Party Silk", label_bn: "পার্টি সিল্ক", href: "/shop/formal-shirts?fabric=Silk", thumbnail_url: THUMBS.silk },
    ],
  },
  {
    id: "new-in",
    slug: "new-in",
    label_en: "New In",
    label_bn: "নতুন কালেকশন",
    href: "/shop?sort=newest",
    enabled: true,
    subcategories: [
      { label_en: "December Winter Drop", label_bn: "ডিসেম্বর উইন্টার ড্রপ", href: "/shop/winter-collection" },
      { label_en: "Launch Polo Range", label_bn: "নতুন পোলো রেঞ্জ", href: "/shop/polo-t-shirts" },
      { label_en: "Baby Winter Arrivals", label_bn: "বেবি উইন্টার কালেকশন", href: "/shop/babys-clothing" },
      { label_en: "All New Arrivals", label_bn: "সব নতুন কালেকশন", href: "/shop?sort=newest" },
    ],
    picks_for_you: [
      { id: "new-hoodie", label_en: "Winter Hoodie 950 Tk", label_bn: "উইন্টার হুডি", href: "/products/mens-winter-hoodie-fleece", thumbnail_url: THUMBS.hoodie, price_hint_tk: 950 },
      { id: "new-polo", label_en: "Pique Polo 650 Tk", label_bn: "পিকে পোলো", href: "/products/mens-pique-polo-t-shirt", thumbnail_url: THUMBS.poloDark, price_hint_tk: 650 },
      { id: "new-tee", label_en: "Casual Tee 600 Tk", label_bn: "ক্যাজুয়াল টি-শার্ট", href: "/products/mens-casual-premium-t-shirt", thumbnail_url: THUMBS.tshirt, price_hint_tk: 600 },
      { id: "new-linen", label_en: "Linen Polo 650 Tk", label_bn: "লিনেন পোলো", href: "/products/mens-linen-polo-t-shirt", thumbnail_url: THUMBS.poloLight, price_hint_tk: 650 },
      { id: "new-baby-winter", label_en: "Baby Winter Fleece", label_bn: "বেবি উইন্টার ফ্লিস", href: "/products/baby-winter-fleece-set", thumbnail_url: THUMBS.babyWinter },
      { id: "new-wool", label_en: "Wool Sweater", label_bn: "উল সোয়েটার", href: "/products/mens-wool-sweater", thumbnail_url: THUMBS.sweater },
    ],
    shop_by_style: [
      { id: "new-jacket", label_en: "Winter Jackets", label_bn: "উইন্টার জ্যাকেট", href: "/shop/winter-collection", thumbnail_url: THUMBS.jacket },
      { id: "new-sweat", label_en: "Sweatshirts", label_bn: "সোয়েটশার্ট", href: "/shop/winter-collection", thumbnail_url: THUMBS.sweatshirt },
      { id: "new-sweater", label_en: "Wool Sweaters", label_bn: "উল সোয়েটার", href: "/shop/winter-collection", thumbnail_url: THUMBS.sweater },
      { id: "new-everyday-tees", label_en: "Everyday Tees", label_bn: "প্রতিদিনের টি-শার্ট", href: "/shop/t-shirts", thumbnail_url: THUMBS.foldedTees },
      { id: "new-baby-style", label_en: "Baby Winter Warmth", label_bn: "বেবি উইন্টার সেট", href: "/shop/babys-clothing", thumbnail_url: THUMBS.babyFlatlay },
      { id: "new-party-silk", label_en: "Party Silk", label_bn: "পার্টি সিল্ক", href: "/shop/formal-shirts?fabric=Silk", thumbnail_url: THUMBS.silk },
    ],
  },
  {
    id: "mens-clothing",
    slug: "mens-clothing",
    label_en: "Men's Clothing",
    label_bn: "ছেলেদের পোশাক",
    href: "/shop",
    enabled: true,
    subcategories: [
      { label_en: "Polo T-Shirts (650 Tk)", label_bn: "পোলো টি-শার্ট (৬৫০ টাকা)", href: "/shop/polo-t-shirts" },
      { label_en: "Casual T-Shirts (600 Tk)", label_bn: "ক্যাজুয়াল টি-শার্ট (৬০০ টাকা)", href: "/shop/t-shirts" },
      { label_en: "Winter Hoodies (950 Tk)", label_bn: "উইন্টার হুডি (৯৫০ টাকা)", href: "/shop/winter-collection" },
      { label_en: "Formal & Silk Shirts", label_bn: "ফর্মাল ও সিল্ক শার্ট", href: "/shop/formal-shirts" },
      { label_en: "Jackets & Sweaters", label_bn: "জ্যাকেট ও সোয়েটার", href: "/shop/winter-collection" },
    ],
    picks_for_you: [
      { id: "men-polo", label_en: "Men's Polo T-Shirts", label_bn: "পোলো টি-শার্ট", href: "/shop/polo-t-shirts", thumbnail_url: THUMBS.poloDark, price_hint_tk: 650 },
      { id: "men-tee", label_en: "Premium T-Shirts", label_bn: "প্রিমিয়াম টি-শার্ট", href: "/shop/t-shirts", thumbnail_url: THUMBS.tshirt, price_hint_tk: 600 },
      { id: "men-hoodie", label_en: "Winter Hoodies", label_bn: "উইন্টার হুডি", href: "/shop/winter-collection", thumbnail_url: THUMBS.hoodie, price_hint_tk: 950 },
      { id: "men-linen-polo", label_en: "Linen Polos", label_bn: "লিনেন পোলো", href: "/products/mens-linen-polo-t-shirt", thumbnail_url: THUMBS.poloLight, price_hint_tk: 650 },
      { id: "men-formal-pick", label_en: "Formal Shirts", label_bn: "ফর্মাল শার্ট", href: "/products/mens-premium-formal-shirt", thumbnail_url: THUMBS.formal },
      { id: "men-jacket-pick", label_en: "Winter Jackets", label_bn: "উইন্টার জ্যাকেট", href: "/products/mens-winter-jacket", thumbnail_url: THUMBS.jacket },
    ],
    shop_by_style: [
      { id: "men-office", label_en: "Office Formal", label_bn: "অফিস ফর্মাল", href: "/shop/formal-shirts", thumbnail_url: THUMBS.formal },
      { id: "men-party", label_en: "Party Silk", label_bn: "পার্টি লুক", href: "/shop/formal-shirts?fabric=Silk", thumbnail_url: THUMBS.silk },
      { id: "men-winter", label_en: "Winter Warmth", label_bn: "শীতের পোশাক", href: "/shop/winter-collection", thumbnail_url: THUMBS.jacket },
      { id: "men-smart", label_en: "Smart Casual", label_bn: "স্মার্ট ক্যাজুয়াল", href: "/products/mens-smart-casual-shirt", thumbnail_url: THUMBS.smartShirt },
      { id: "men-everyday-cotton", label_en: "Everyday Cotton", label_bn: "প্রতিদিনের কটন", href: "/products/mens-classic-crew-neck-t-shirt", thumbnail_url: THUMBS.crewTee },
      { id: "men-wool-style", label_en: "Wool Knitwear", label_bn: "উল নিটওয়্যার", href: "/shop/winter-collection?fabric=Wool", thumbnail_url: THUMBS.sweater },
    ],
  },
  {
    id: "womens-clothing",
    slug: "womens-clothing",
    label_en: "Women's Clothing",
    label_bn: "উইমেনস কালেকশন",
    href: "/shop/womens-clothing",
    enabled: false,
    subcategories: [],
    picks_for_you: [],
    shop_by_style: [],
  },
  {
    id: "babys-clothing",
    slug: "babys-clothing",
    label_en: "Baby's Clothing",
    label_bn: "বেবি কালেকশন",
    href: "/shop/babys-clothing",
    enabled: true,
    subcategories: [
      { label_en: "Baby Cotton Sets", label_bn: "বেবি কটন সেট", href: "/shop/babys-clothing?fabric=Cotton" },
      { label_en: "Baby Winter Fleece", label_bn: "বেবি উইন্টার ফ্লিস", href: "/shop/babys-clothing?fabric=Fleece" },
      { label_en: "All Baby Items", label_bn: "সব বেবি পোশাক", href: "/shop/babys-clothing" },
    ],
    picks_for_you: [
      { id: "baby-cotton", label_en: "Soft Cotton Baby Set", label_bn: "সফট কটন বেবি সেট", href: "/products/baby-soft-cotton-everyday-set", thumbnail_url: THUMBS.babyCotton },
      { id: "baby-winter", label_en: "Baby Fleece Hoodie Set", label_bn: "বেবি ফ্লিস সেট", href: "/products/baby-winter-fleece-set", thumbnail_url: THUMBS.babyWinter },
      { id: "baby-onesie-pick", label_en: "Everyday Onesie Set", label_bn: "ওয়ানসি সেট", href: "/products/baby-everyday-onesie-set", thumbnail_url: THUMBS.babyOnesie },
      { id: "baby-knit-pick", label_en: "Soft Knit Baby Set", label_bn: "সফট নিট সেট", href: "/products/baby-soft-knit-set", thumbnail_url: THUMBS.babyKnit },
      { id: "baby-gift-pick", label_en: "Baby Gift Sets", label_bn: "বেবি গিফট সেট", href: "/shop/babys-clothing", thumbnail_url: THUMBS.babyFlatlay },
      { id: "baby-essentials-pick", label_en: "Baby Essentials", label_bn: "বেবি এসেনশিয়ালস", href: "/shop/babys-clothing", thumbnail_url: THUMBS.babyHanging },
    ],
    shop_by_style: [
      { id: "baby-everyday", label_en: "Everyday Cotton", label_bn: "প্রতিদিনের কটন", href: "/shop/babys-clothing", thumbnail_url: THUMBS.babyCotton },
      { id: "baby-warm", label_en: "Winter Warm", label_bn: "শীতের আরামদায়ক", href: "/shop/babys-clothing", thumbnail_url: THUMBS.babyWinter },
      { id: "baby-knit-style", label_en: "Soft Knitwear", label_bn: "সফট নিটওয়্যার", href: "/shop/babys-clothing", thumbnail_url: THUMBS.babyFlatlay },
      { id: "baby-newborn-style", label_en: "Newborn Essentials", label_bn: "নবজাতকের পোশাক", href: "/shop/babys-clothing", thumbnail_url: THUMBS.babyHanging },
      { id: "baby-onesie-style", label_en: "Daily Onesies", label_bn: "ডেইলি ওয়ানসি", href: "/products/baby-everyday-onesie-set", thumbnail_url: THUMBS.babyOnesie },
      { id: "baby-knitset-style", label_en: "Knit Sets", label_bn: "নিট সেট কালেকশন", href: "/products/baby-soft-knit-set", thumbnail_url: THUMBS.babyKnit },
    ],
  },
  {
    id: "winter-collection",
    slug: "winter-collection",
    label_en: "Winter Collection",
    label_bn: "উইন্টার কালেকশন",
    href: "/shop/winter-collection",
    enabled: true,
    subcategories: [
      { label_en: "Winter Hoodies (950 Tk)", label_bn: "উইন্টার হুডি (৯৫০ টাকা)", href: "/shop/winter-collection" },
      { label_en: "Winter Jackets", label_bn: "উইন্টার জ্যাকেট", href: "/shop/winter-collection" },
      { label_en: "Sweatshirts", label_bn: "সোয়েটশার্ট", href: "/shop/winter-collection" },
      { label_en: "Wool Sweaters", label_bn: "উল সোয়েটার", href: "/shop/winter-collection?fabric=Wool" },
    ],
    picks_for_you: [
      { id: "win-hoodie", label_en: "Fleece Winter Hoodie", label_bn: "ফ্লিস হুডি", href: "/products/mens-winter-hoodie-fleece", thumbnail_url: THUMBS.hoodie, price_hint_tk: 950 },
      { id: "win-jacket", label_en: "Winter Jacket", label_bn: "উইন্টার জ্যাকেট", href: "/products/mens-winter-jacket", thumbnail_url: THUMBS.jacket },
      { id: "win-sweat", label_en: "Fleece Sweatshirt", label_bn: "সোয়েটশার্ট", href: "/products/mens-winter-sweatshirt", thumbnail_url: THUMBS.sweatshirt },
      { id: "win-wool-pick", label_en: "Wool Sweater", label_bn: "উল সোয়েটার", href: "/products/mens-wool-sweater", thumbnail_url: THUMBS.sweater },
      { id: "win-baby-pick", label_en: "Baby Winter Fleece", label_bn: "বেবি উইন্টার ফ্লিস", href: "/products/baby-winter-fleece-set", thumbnail_url: THUMBS.babyWinter },
      { id: "win-knit-pick", label_en: "Baby Soft Knit Set", label_bn: "বেবি নিট সেট", href: "/products/baby-soft-knit-set", thumbnail_url: THUMBS.babyKnit },
    ],
    shop_by_style: [
      { id: "win-fleece", label_en: "Soft Fleece Lining", label_bn: "সফট ফ্লিস", href: "/shop/winter-collection?fabric=Fleece", thumbnail_url: THUMBS.sweatshirt },
      { id: "win-wool", label_en: "Natural Wool", label_bn: "ন্যাচারাল উল", href: "/shop/winter-collection?fabric=Wool", thumbnail_url: THUMBS.sweater },
      { id: "win-jacket-style", label_en: "Statement Jackets", label_bn: "জ্যাকেট স্টাইল", href: "/shop/winter-collection", thumbnail_url: THUMBS.jacket },
      { id: "win-hoodie-style", label_en: "Cozy Hoodies", label_bn: "কোজি হুডি", href: "/shop/winter-collection", thumbnail_url: THUMBS.hoodie },
      { id: "win-baby-style", label_en: "Baby Winter Warm", label_bn: "বেবি উইন্টার ওয়ার্ম", href: "/shop/babys-clothing?fabric=Fleece", thumbnail_url: THUMBS.babyWinter },
      { id: "win-layer-style", label_en: "Layering Polos", label_bn: "লেয়ারিং পোলো", href: "/shop/polo-t-shirts", thumbnail_url: THUMBS.poloAlt },
    ],
  },
  {
    id: "polo-t-shirts",
    slug: "polo-t-shirts",
    label_en: "Polo T-Shirts",
    label_bn: "পোলো টি-শার্ট",
    href: "/shop/polo-t-shirts",
    enabled: true,
    subcategories: [
      { label_en: "Classic Pique Polo (650 Tk)", label_bn: "ক্লাসিক পিকে পোলো (৬৫০ টাকা)", href: "/shop/polo-t-shirts?fabric=Pique" },
      { label_en: "Linen Blend Polo (650 Tk)", label_bn: "লিনেন পোলো (৬৫০ টাকা)", href: "/shop/polo-t-shirts?fabric=Linen" },
      { label_en: "Casual T-Shirts (600 Tk)", label_bn: "ক্যাজুয়াল টি-শার্ট (৬০০ টাকা)", href: "/shop/t-shirts" },
    ],
    picks_for_you: [
      { id: "polo-pique", label_en: "Pique Polo 650 Tk", label_bn: "পিকে পোলো", href: "/products/mens-pique-polo-t-shirt", thumbnail_url: THUMBS.poloDark, price_hint_tk: 650 },
      { id: "polo-linen", label_en: "Linen Polo 650 Tk", label_bn: "লিনেন পোলো", href: "/products/mens-linen-polo-t-shirt", thumbnail_url: THUMBS.poloLight, price_hint_tk: 650 },
      { id: "polo-classic-pick", label_en: "Classic Polo", label_bn: "ক্লাসিক পোলো", href: "/shop/polo-t-shirts", thumbnail_url: THUMBS.poloAlt },
      { id: "polo-cotton-pick", label_en: "Cotton Polo Tees", label_bn: "কটন পোলো টি", href: "/shop/t-shirts?fabric=Cotton", thumbnail_url: THUMBS.tshirt },
      { id: "polo-smart-pick", label_en: "Smart Casual Polo", label_bn: "স্মার্ট পোলো", href: "/shop/polo-t-shirts", thumbnail_url: THUMBS.portrait },
      { id: "polo-everyday-pick", label_en: "Everyday Polo", label_bn: "এভরিডে পোলো", href: "/shop/polo-t-shirts?fabric=Pique", thumbnail_url: THUMBS.crewTee },
    ],
    shop_by_style: [
      { id: "polo-office", label_en: "Smart Casual", label_bn: "স্মার্ট ক্যাজুয়াল", href: "/shop/polo-t-shirts", thumbnail_url: THUMBS.poloDark },
      { id: "polo-daily", label_en: "Daily Comfort", label_bn: "প্রতিদিনের ব্যবহার", href: "/shop/t-shirts", thumbnail_url: THUMBS.tshirt },
      { id: "polo-pique-style", label_en: "Pique Texture", label_bn: "পিকে টেক্সচার", href: "/shop/polo-t-shirts?fabric=Pique", thumbnail_url: THUMBS.poloAlt },
      { id: "polo-linen-style", label_en: "Breathable Linen", label_bn: "ব্রিদেবল লিনেন", href: "/shop/polo-t-shirts?fabric=Linen", thumbnail_url: THUMBS.poloLight },
      { id: "polo-executive-style", label_en: "Executive Polo", label_bn: "এক্সিকিউটিভ পোলো", href: "/shop/polo-t-shirts", thumbnail_url: THUMBS.portrait },
      { id: "polo-weekend-style", label_en: "Weekend Polos", label_bn: "উইকএন্ড পোলো", href: "/shop/polo-t-shirts", thumbnail_url: THUMBS.foldedTees },
    ],
  },
  {
    id: "formal-shirts",
    slug: "formal-shirts",
    label_en: "Formal Shirts",
    label_bn: "ফর্মাল শার্ট",
    href: "/shop/formal-shirts",
    enabled: true,
    subcategories: [
      { label_en: "Office Formal Shirts", label_bn: "অফিস ফর্মাল শার্ট", href: "/shop/formal-shirts" },
      { label_en: "Silk Party Shirts", label_bn: "সিল্ক পার্টি শার্ট", href: "/shop/formal-shirts?fabric=Silk" },
    ],
    picks_for_you: [
      { id: "form-office", label_en: "Premium Formal Shirt", label_bn: "প্রিমিয়াম ফর্মাল শার্ট", href: "/products/mens-premium-formal-shirt", thumbnail_url: THUMBS.formal },
      { id: "form-silk", label_en: "Silk Party Shirt", label_bn: "সিল্ক পার্টি শার্ট", href: "/products/mens-silk-party-shirt", thumbnail_url: THUMBS.silk },
      { id: "form-smart-pick", label_en: "Smart Casual Shirt", label_bn: "স্মার্ট ক্যাজুয়াল শার্ট", href: "/products/mens-smart-casual-shirt", thumbnail_url: THUMBS.smartShirt },
      { id: "form-cotton-pick", label_en: "Premium Cotton Shirt", label_bn: "প্রিমিয়াম কটন শার্ট", href: "/shop/formal-shirts?fabric=Cotton", thumbnail_url: THUMBS.folded },
      { id: "form-executive-pick", label_en: "Executive Look", label_bn: "এক্সিকিউটিভ লুক", href: "/shop/formal-shirts", thumbnail_url: THUMBS.portrait },
      { id: "form-polo-pick", label_en: "Office Polo Shirts", label_bn: "অফিস পোলো শার্ট", href: "/shop/polo-t-shirts", thumbnail_url: THUMBS.poloAlt },
    ],
    shop_by_style: [
      { id: "form-meeting", label_en: "Meeting & Office", label_bn: "অফিস ও মিটিং", href: "/shop/formal-shirts", thumbnail_url: THUMBS.formal },
      { id: "form-occasion", label_en: "Special Occasions", label_bn: "উৎসব ও পার্টি", href: "/shop/formal-shirts?fabric=Silk", thumbnail_url: THUMBS.silk },
      { id: "form-smart-style", label_en: "Smart Casual Days", label_bn: "স্মার্ট ক্যাজুয়াল ডে", href: "/products/mens-smart-casual-shirt", thumbnail_url: THUMBS.smartShirt },
      { id: "form-executive-style", label_en: "Executive Presence", label_bn: "এক্সিকিউটিভ প্রেজেন্স", href: "/shop/formal-shirts", thumbnail_url: THUMBS.portrait },
      { id: "form-office-polo-style", label_en: "Office Polos", label_bn: "অফিস পোলো", href: "/shop/polo-t-shirts", thumbnail_url: THUMBS.poloAlt },
      { id: "form-linen-style", label_en: "Linen Formal Touch", label_bn: "লিনেন ফর্মাল টাচ", href: "/shop/polo-t-shirts?fabric=Linen", thumbnail_url: THUMBS.poloLight },
    ],
  },
  {
    id: "fabric-guide",
    slug: "fabric-guide",
    label_en: "Fabric Guide",
    label_bn: "ফ্যাব্রিক গাইড",
    href: "/fabric-guide",
    enabled: true,
    subcategories: [
      { label_en: "Wool & Fleece (Winter)", label_bn: "উল ও ফ্লিস (শীতকাল)", href: "/fabric-guide?fabric=Wool" },
      { label_en: "Pique & Linen (Polo)", label_bn: "পিকে ও লিনেন (পোলো)", href: "/fabric-guide?fabric=Pique" },
      { label_en: "Silk (Party & Occasion)", label_bn: "সিল্ক (পার্টি ও অনুষ্ঠান)", href: "/fabric-guide?fabric=Silk" },
      { label_en: "Cotton (Everyday)", label_bn: "কটন (প্রতিদিনের আরাম)", href: "/fabric-guide?fabric=Cotton" },
    ],
    picks_for_you: [
      { id: "fab-wool", label_en: "Wool & Fleece Guide", label_bn: "উল ও ফ্লিস গাইড", href: "/fabric-guide/wool-and-fleece-winter-guide", thumbnail_url: THUMBS.sweater },
      { id: "fab-silk", label_en: "Silk Fabric Guide", label_bn: "সিল্ক ফ্যাব্রিক গাইড", href: "/fabric-guide/silk-fabric-party-look", thumbnail_url: THUMBS.silk },
      { id: "fab-pique", label_en: "Linen & Pique Guide", label_bn: "লিনেন ও পিকে গাইড", href: "/fabric-guide/linen-and-pique-polo-fabric", thumbnail_url: THUMBS.poloDark },
      { id: "fab-cotton", label_en: "Cotton Everyday Guide", label_bn: "কটন এভরিডে গাইড", href: "/fabric-guide/cotton-everyday-comfort", thumbnail_url: THUMBS.tshirt },
      { id: "fab-why", label_en: "Why One Point Plus", label_bn: "কেন ওয়ান পয়েন্ট প্লাস", href: "/fabric-guide/why-buy-from-one-point-plus", thumbnail_url: THUMBS.formal },
      { id: "fab-fleece-pick", label_en: "Fleece Warmth Guide", label_bn: "ফ্লিস ওয়ার্মথ গাইড", href: "/fabric-guide/wool-and-fleece-winter-guide", thumbnail_url: THUMBS.hoodie },
    ],
    shop_by_style: [
      { id: "fab-winter", label_en: "Winter Fabrics", label_bn: "শীতের কাপড়", href: "/fabric-guide?fabric=Fleece", thumbnail_url: THUMBS.hoodie },
      { id: "fab-all", label_en: "All Fabric Articles", label_bn: "সব ফ্যাব্রিক আর্টিকেল", href: "/fabric-guide", thumbnail_url: THUMBS.folded },
      { id: "fab-wool-style", label_en: "Wool Warmth", label_bn: "উল ওয়ার্মথ", href: "/fabric-guide?fabric=Wool", thumbnail_url: THUMBS.sweater },
      { id: "fab-fleece-style", label_en: "Fleece Softness", label_bn: "ফ্লিস সফটনেস", href: "/fabric-guide?fabric=Fleece", thumbnail_url: THUMBS.sweatshirt },
      { id: "fab-pique-style", label_en: "Pique & Linen Weaves", label_bn: "পিকে ও লিনেন বুনন", href: "/fabric-guide?fabric=Pique", thumbnail_url: THUMBS.poloDark },
      { id: "fab-silk-style", label_en: "Silk Sheen", label_bn: "সিল্ক শাইন", href: "/fabric-guide?fabric=Silk", thumbnail_url: THUMBS.silk },
    ],
  },
];

export function getEnabledNavigation(): NavCategoryItem[] {
  return STORE_NAVIGATION.filter((item) => item.enabled);
}
