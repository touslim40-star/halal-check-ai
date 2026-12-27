// Stripe price IDs and tier metadata for HalalCheck AI
export type Tier = "free" | "premium" | "vip";

export const TIERS = {
  premium: {
    name: "Premium",
    priceId: "price_1TitvJA98FQggGVoYT8S6PAa",
    productId: "prod_UiKabtjeoAOfiv",
    price: 2.99,
    interval: "month" as const,
    displayPrice: "$2.99/month",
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

export const FREE_DAILY_SCAN_LIMIT = 3;
