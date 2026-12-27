import { beforeEach, describe, expect, it } from "vitest";
import { addWatchedIngredient, findWatchedMatches, getWatchedIngredients } from "./ingredientRadar";

beforeEach(() => window.localStorage.clear());

describe("personal ingredient radar", () => {
  it("stores a user-defined ingredient and rejects duplicate entries", () => {
    expect(addWatchedIngredient(" E471 ").ok).toBe(true);
    expect(addWatchedIngredient("e471")).toMatchObject({ ok: false, reason: "duplicate" });
    expect(getWatchedIngredients()).toHaveLength(1);
  });

  it("matches a watched code inside an ingredient label", () => {
    const added = addWatchedIngredient("E471");
    if (!added.ok) throw new Error("Expected the ingredient to be added");
    const matches = findWatchedMatches(added.items, [
      { name: "Mono and diglycerides (E471)", category: "suspicious" },
      { name: "Sugar", category: "safe" },
    ]);
    expect(matches).toEqual([{ watched: "E471", ingredient: "Mono and diglycerides (E471)", category: "suspicious" }]);
  });

  it("does not match short unrelated fragments", () => {
    const added = addWatchedIngredient("E1");
    if (!added.ok) throw new Error("Expected the ingredient to be added");
    expect(findWatchedMatches(added.items, [{ name: "Vitamin E", category: "safe" }])).toEqual([]);
  });
});
