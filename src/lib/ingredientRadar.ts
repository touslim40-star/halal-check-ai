export interface WatchedIngredient {
  id: string;
  name: string;
  created_at: string;
}

const STORAGE_KEY = "halalcheck-ingredient-radar-v1";
export const MAX_WATCHED_INGREDIENTS = 30;

function normalize(value: string): string {
  return value.toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/\s+/g, " ")
    .trim();
}

function dispatchUpdate() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("halalcheck:radar-updated"));
}

export function getWatchedIngredients(): WatchedIngredient[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is WatchedIngredient =>
      !!item && typeof item === "object" &&
      typeof (item as WatchedIngredient).id === "string" &&
      typeof (item as WatchedIngredient).name === "string"
    ).slice(0, MAX_WATCHED_INGREDIENTS);
  } catch {
    return [];
  }
}

export function addWatchedIngredient(name: string):
  | { ok: true; items: WatchedIngredient[] }
  | { ok: false; reason: "empty" | "duplicate" | "limit" | "storage" } {
  const clean = name.trim().replace(/\s+/g, " ").slice(0, 100);
  if (clean.length < 2) return { ok: false, reason: "empty" };
  const items = getWatchedIngredients();
  const key = normalize(clean);
  if (items.some((item) => normalize(item.name) === key)) return { ok: false, reason: "duplicate" };
  if (items.length >= MAX_WATCHED_INGREDIENTS) return { ok: false, reason: "limit" };
  const next = [{ id: globalThis.crypto?.randomUUID?.() ?? `radar-${Date.now()}`, name: clean, created_at: new Date().toISOString() }, ...items];
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { return { ok: false, reason: "storage" }; }
  dispatchUpdate();
  return { ok: true, items: next };
}

export function removeWatchedIngredient(id: string): WatchedIngredient[] {
  const next = getWatchedIngredients().filter((item) => item.id !== id);
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* storage may be disabled */ }
  dispatchUpdate();
  return next;
}

export function findWatchedMatches(watched: WatchedIngredient[], ingredients: Array<{ name: string; category: string }>) {
  const matches: Array<{ watched: string; ingredient: string; category: string }> = [];
  for (const watch of watched) {
    const needle = normalize(watch.name);
    const match = ingredients.find((entry) => {
      const haystack = normalize(entry.name);
      return haystack === needle || (needle.length >= 4 && (haystack.includes(needle) || needle.includes(haystack)));
    });
    if (match) matches.push({ watched: watch.name, ingredient: match.name, category: match.category });
  }
  return matches;
}
