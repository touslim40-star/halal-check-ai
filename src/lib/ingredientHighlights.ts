import type { AnalysisResult, Ingredient } from "@/components/AnalysisResults";

export type HighlightKind = "harmful" | "safe" | "suspicious";
export interface OcrWord {
  text: string;
  confidence: number;
  bbox: { x0: number; y0: number; x1: number; y1: number };
}
export interface PhotoIngredient {
  id: number;
  ingredient: Ingredient;
  kind: HighlightKind;
}
export interface IngredientHighlight extends PhotoIngredient {
  box: { x: number; y: number; width: number; height: number };
}

export function photoIngredients(result: AnalysisResult): PhotoIngredient[] {
  return (["harmful", "suspicious", "safe"] as const).flatMap((kind) =>
    result[`${kind}_ingredients`].map((ingredient) => ({ ingredient, kind })),
  ).map((item, index) => ({ ...item, id: index + 1 }));
}

const normalize = (text: string) => text.normalize("NFKD").toLowerCase()
  .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, "")
  .replace(/[^\p{L}\p{N}]/gu, "");

// Exact name/code matches only: missing text never receives a guessed location.
export function matchIngredientHighlights(items: PhotoIngredient[], words: OcrWord[], width: number, height: number): IngredientHighlight[] {
  if (width <= 0 || height <= 0) return [];
  const highlights: IngredientHighlight[] = [];
  for (const item of items) {
    const parentheticalNames = Array.from(item.ingredient.name.matchAll(/\(([^)]+)\)/g), (match) => match[1]);
    const aliases = [item.ingredient.e_number, item.ingredient.name, ...parentheticalNames].filter((x): x is string => Boolean(x)).map(normalize).filter(Boolean);
    const used = new Set<string>();
    for (let start = 0; start < words.length; start++) {
      let text = "";
      for (let end = start; end < Math.min(start + 8, words.length); end++) {
        const word = words[end];
        if (word.confidence < 55) break;
        // Do not join separate lines into invented ingredient phrases.
        const first = words[start].bbox;
        if (end > start && Math.abs(word.bbox.y0 - first.y0) > Math.max(5, first.y1 - first.y0)) break;
        text += normalize(word.text);
        if (!aliases.includes(text)) continue;
        const span = words.slice(start, end + 1);
        const x0 = Math.max(0, Math.min(...span.map((w) => w.bbox.x0)));
        const y0 = Math.max(0, Math.min(...span.map((w) => w.bbox.y0)));
        const x1 = Math.min(width, Math.max(...span.map((w) => w.bbox.x1)));
        const y1 = Math.min(height, Math.max(...span.map((w) => w.bbox.y1)));
        const key = `${x0}:${y0}:${x1}:${y1}`;
        if (x1 > x0 && y1 > y0 && !used.has(key)) {
          used.add(key);
          highlights.push({ ...item, box: { x: x0 / width * 100, y: y0 / height * 100, width: (x1 - x0) / width * 100, height: (y1 - y0) / height * 100 } });
        }
        break;
      }
    }
  }
  return highlights;
}