import type { AnalysisResult } from "@/components/AnalysisResults";

export interface ComparableProduct {
  id: string;
  product_name: string;
  brand?: string;
  barcode?: string;
  overall_score: number;
  halal_status: string;
  confidence?: number;
  verification_status?: "verified" | "needs_check" | "conflict";
  data_sufficient?: boolean;
  safe_ingredients: string[];
  suspicious_ingredients: string[];
  harmful_ingredients: string[];
  saved_at: string;
}

const STORAGE_KEY = "halalcheck-smart-compare-v1";
export const MAX_COMPARISON_PRODUCTS = 4;
const cleanText = (value: unknown, max = 180): string =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

function dispatchUpdate() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("halalcheck:compare-updated"));
}

export function getComparisonProducts(): ComparableProduct[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is ComparableProduct =>
      !!item && typeof item === "object" &&
      typeof (item as ComparableProduct).id === "string" &&
      typeof (item as ComparableProduct).product_name === "string" &&
      Number.isFinite((item as ComparableProduct).overall_score)
    ).slice(0, MAX_COMPARISON_PRODUCTS);
  } catch {
    return [];
  }
}

export function saveComparisonProduct(result: AnalysisResult):
  | { status: "saved" | "updated"; products: ComparableProduct[] }
  | { status: "limit" | "storage"; products: ComparableProduct[] } {
  const products = getComparisonProducts();
  const barcode = cleanText(result.barcode, 32);
  const normalizedName = cleanText(result.product_name).toLocaleLowerCase();
  const existingIndex = products.findIndex((item) =>
    barcode ? item.barcode === barcode : item.product_name.toLocaleLowerCase() === normalizedName
  );
  if (existingIndex < 0 && products.length >= MAX_COMPARISON_PRODUCTS) {
    return { status: "limit", products };
  }

  const item: ComparableProduct = {
    id: existingIndex >= 0 ? products[existingIndex].id : (globalThis.crypto?.randomUUID?.() ?? `hc-${Date.now()}`),
    product_name: cleanText(result.product_name, 180) || "Unknown product",
    brand: cleanText(result.brand, 100) || undefined,
    barcode: barcode || undefined,
    overall_score: Math.max(0, Math.min(100, Number(result.overall_score) || 0)),
    halal_status: cleanText(result.halal_status, 80) || "Unknown",
    confidence: Number.isFinite(result.confidence) ? Math.max(0, Math.min(100, Number(result.confidence))) : undefined,
    verification_status: result.verification?.status,
    data_sufficient: result.verification?.data_sufficient,
    safe_ingredients: (result.safe_ingredients ?? []).map((item) => cleanText(item.name, 100)).filter(Boolean).slice(0, 30),
    suspicious_ingredients: (result.suspicious_ingredients ?? []).map((item) => cleanText(item.name, 100)).filter(Boolean).slice(0, 30),
    harmful_ingredients: (result.harmful_ingredients ?? []).map((item) => cleanText(item.name, 100)).filter(Boolean).slice(0, 30),
    saved_at: new Date().toISOString(),
  };

  const next = [...products];
  if (existingIndex >= 0) next.splice(existingIndex, 1);
  next.unshift(item);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(0, MAX_COMPARISON_PRODUCTS)));
  } catch {
    return { status: "storage", products };
  }
  dispatchUpdate();
  return { status: existingIndex >= 0 ? "updated" : "saved", products: getComparisonProducts() };
}

export function removeComparisonProduct(id: string): ComparableProduct[] {
  const next = getComparisonProducts().filter((item) => item.id !== id);
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* storage may be disabled */ }
  dispatchUpdate();
  return next;
}

export function clearComparisonProducts(): ComparableProduct[] {
  try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* storage may be disabled */ }
  dispatchUpdate();
  return [];
}
