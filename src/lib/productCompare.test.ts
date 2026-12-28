import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AnalysisResult } from "@/components/AnalysisResults";
import { clearComparisonProducts, getComparisonProducts, removeComparisonProduct, saveComparisonProduct } from "./productCompare";

const makeResult = (name: string): AnalysisResult => ({
  product_name: name,
  overall_score: 76,
  halal_status: "يحتاج إلى تحقق",
  summary: "Example analysis",
  safe_ingredients: [{ name: "Sugar", description: "Example" }],
  suspicious_ingredients: [{ name: "E471", description: "Needs source verification" }],
  harmful_ingredients: [],
  confidence: 82,
  verification: { status: "needs_check", data_sufficient: true, conflicts: [], missing: [] },
});

beforeEach(() => window.localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("smart product comparison storage", () => {
  it("stores only compact product facts without image payloads", () => {
    const result = { ...makeResult("Snack A"), image_url: "data:image/png;base64,very-large" };
    expect(saveComparisonProduct(result).status).toBe("saved");
    const [saved] = getComparisonProducts();
    expect(saved.product_name).toBe("Snack A");
    expect(saved.suspicious_ingredients).toEqual(["E471"]);
    expect("image_url" in saved).toBe(false);
  });

  it("updates an existing product instead of creating duplicates", () => {
    saveComparisonProduct(makeResult("Snack A"));
    const updated = saveComparisonProduct({ ...makeResult("Snack A"), overall_score: 91 });
    expect(updated.status).toBe("updated");
    expect(getComparisonProducts()).toHaveLength(1);
    expect(getComparisonProducts()[0].overall_score).toBe(91);
  });

  it("caps the comparison shelf at four products", () => {
    ["A", "B", "C", "D"].forEach((name) => saveComparisonProduct(makeResult(name)));
    expect(saveComparisonProduct(makeResult("E")).status).toBe("limit");
    expect(getComparisonProducts()).toHaveLength(4);
  });

  it("removes one item and can clear the shelf", () => {
    saveComparisonProduct(makeResult("A"));
    saveComparisonProduct(makeResult("B"));
    const [first] = getComparisonProducts();
    expect(removeComparisonProduct(first.id)).toHaveLength(1);
    expect(clearComparisonProducts()).toEqual([]);
    expect(getComparisonProducts()).toEqual([]);
  });

  it("reports browser storage failures without pretending the item was saved", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("storage disabled"); });
    expect(saveComparisonProduct(makeResult("A")).status).toBe("storage");
    expect(getComparisonProducts()).toEqual([]);
  });
});
