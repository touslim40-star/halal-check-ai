// Stripe price IDs and tier metadata for HalalCheck AI
export type Tier = "free" | "premium" | "vip";

export const TIERS = {
  premium: {
    name: "Premium",
    priceId: "price_1TitvJA98FQggGVoYT8S6PAa",
    productId: "prod_UiKabtjeoAOfiv",
    price: 9.99,
    interval: "year" as const,
    displayPrice: "$9.99/year",
  },
  vip: {
    name: "VIP",
    priceId: "price_1TitvlA98FQggGVoViixZcSM",
    productId: "prod_UiKaQ4hr7Xv0EQ",
    price: 29.99,
    interval: "year" as const,
    displayPrice: "$29.99/year",
  },
} as const;

export const FREE_DAILY_SCAN_LIMIT = 5;
