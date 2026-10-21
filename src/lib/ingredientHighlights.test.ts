import { describe, it, expect } from "vitest";
import { matchIngredientHighlights, type PhotoIngredient, type OcrWord } from "./ingredientHighlights";

const items: PhotoIngredient[] = [
  { id: 1, kind: "harmful", ingredient: { name: "Carmine", e_number: "E120", description: "" } },
  { id: 2, kind: "safe", ingredient: { name: "Vitamin C", description: "" } },
  { id: 3, kind: "suspicious", ingredient: { name: "Gelatin", description: "" } },
];
const word = (text: string, x: number, y = 10, confidence = 95): OcrWord => ({ text, confidence, bbox: { x0: x, y0: y, x1: x + 20, y1: y + 10 } });
describe("photo ingredient matching", () => {
  it("preserves risky, beneficial/safe, and uncertain analysis categories", () => {
    const found = matchIngredientHighlights(items, [word("E120", 10), word("Vitamin", 40), word("C", 65), word("Gelatin", 100)], 200, 100);
    expect(found.map((x) => x.kind)).toEqual(["harmful", "safe", "suspicious"]);
    expect(found[0].box).toEqual({ x: 5, y: 10, width: 10, height: 10 });
  });
  it("does not highlight absent ingredients or code substrings", () => {
    expect(matchIngredientHighlights(items, [word("E1200", 10), word("water", 40)], 200, 100)).toEqual([]);
  });
  it("does not locate unreadable words", () => {
    expect(matchIngredientHighlights(items, [word("E120", 10, 10, 20)], 200, 100)).toEqual([]);
  });
  it("matches spaced E-numbers and accents", () => {
    expect(matchIngredientHighlights(items, [word("E", 10), word("120,", 30), word("Gélatin", 60)], 200, 100).map((x) => x.id)).toEqual([1, 3]);
  });
  it("does not join words on separate lines", () => {
    expect(matchIngredientHighlights(items, [word("Vitamin", 10), word("C", 10, 60)], 200, 100)).toEqual([]);
  });
  it("locates original label names included in translated ingredient names", () => {
    const translated: PhotoIngredient[] = [{ id: 1, kind: "safe", ingredient: { name: "فيتامين سي (Vitamin C)", description: "" } }];
    expect(matchIngredientHighlights(translated, [word("Vitamin", 10), word("C", 35)], 200, 100)).toHaveLength(1);
  });
});