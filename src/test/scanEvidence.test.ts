import { describe, expect, it } from "vitest";
import { decideScanEvidence } from "../../supabase/functions/scan-verify/scanEvidence";

const base = {
  modelSaysSufficient: true,
  ingredientsFound: true,
  sourceListsAgree: false,
  conflictCount: 0,
  evidenceQuality: 60,
  hasScanImages: false,
  ocrQuality: "none" as const,
  hasManualIngredients: false,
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
