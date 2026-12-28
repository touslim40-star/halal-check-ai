import { describe, expect, it } from "vitest";
import { areIngredientsSupportedBySource, decideScanEvidence } from "../../supabase/functions/scan-verify/scanEvidence";

const base = {
  modelSaysSufficient: true,
  ingredientsFound: true,
  sourceListsAgree: false,
  conflictCount: 0,
  evidenceQuality: 60,
  hasScanImages: false,
  ocrQuality: "none" as const,
  hasManualIngredients: false,
  hasSourceIngredientText: false,
};

describe("scan evidence separation", () => {
  it("allows a provisional ingredient assessment from a manually supplied list but never verifies the product", () => {
    expect(decideScanEvidence({ ...base, hasManualIngredients: true })).toEqual({
      ingredientAssessmentAvailable: true,
      productVerified: false,
    });
  });

  it("allows a provisional assessment from a clear ingredient photo but not a product verdict", () => {
    expect(decideScanEvidence({ ...base, hasScanImages: true, ocrQuality: "good", evidenceQuality: 40 })).toEqual({
      ingredientAssessmentAvailable: true,
      productVerified: false,
    });
  });

  it("allows a provisional barcode ingredient assessment from one source but not product verification", () => {
    expect(decideScanEvidence({ ...base, hasSourceIngredientText: true })).toEqual({
      ingredientAssessmentAvailable: true,
      productVerified: false,
    });
  });

  it("requires two agreeing source lists before product-level verification", () => {
    expect(decideScanEvidence({ ...base, sourceListsAgree: true })).toEqual({
      ingredientAssessmentAvailable: true,
      productVerified: true,
    });
  });

  it("rejects low-quality OCR and conflicts", () => {
    expect(decideScanEvidence({ ...base, hasScanImages: true, ocrQuality: "poor" }).ingredientAssessmentAvailable).toBe(false);
    expect(decideScanEvidence({ ...base, hasManualIngredients: true, conflictCount: 1 }).ingredientAssessmentAvailable).toBe(false);
  });

  it("does not allow a model to claim sufficient evidence when no ingredient was extracted", () => {
    expect(decideScanEvidence({ ...base, ingredientsFound: false, hasManualIngredients: true }).ingredientAssessmentAvailable).toBe(false);
  });
});


describe("barcode ingredient source matching", () => {
  it("accepts exact ingredient names and E-number matches", () => {
    expect(areIngredientsSupportedBySource(
      [{ name: "Sugar" }, { name: "Emulsifier", e_number: "E471" }],
      ["Sugar, cocoa butter, emulsifier (E471)"],
    )).toBe(true);
  });

  it("rejects ingredients invented by the model but absent from source text", () => {
    expect(areIngredientsSupportedBySource(
      [{ name: "Sugar" }, { name: "Pork gelatin" }],
      ["Sugar, cocoa, vegetable oil"],
    )).toBe(false);
  });

  it("fails closed when source text or classified ingredients are missing", () => {
    expect(areIngredientsSupportedBySource([{ name: "Sugar" }], [])).toBe(false);
    expect(areIngredientsSupportedBySource([], ["Sugar"])).toBe(false);
  });
});
