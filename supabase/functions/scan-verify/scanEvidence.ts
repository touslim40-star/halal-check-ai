export type OcrQuality = "good" | "partial" | "poor" | "none";

export interface ScanEvidenceInput {
  modelSaysSufficient: boolean;
  ingredientsFound: boolean;
  sourceListsAgree: boolean;
  conflictCount: number;
  evidenceQuality: number;
  hasScanImages: boolean;
  ocrQuality: OcrQuality;
  hasManualIngredients: boolean;
}

export interface ScanEvidenceDecision {
  ingredientAssessmentAvailable: boolean;
  productVerified: boolean;
}

/**
 * Separates a provisional ingredient-list assessment from verification of the
 * actual product. A photo or manually pasted list is not proof of product
 * identity, certification, manufacturer, or the source of ambiguous additives.
 */
export function decideScanEvidence(input: ScanEvidenceInput): ScanEvidenceDecision {
  const hasDirectIngredientEvidence =
    input.hasManualIngredients || (input.hasScanImages && input.ocrQuality === "good");
  const minimumEvidenceScore =
    input.hasScanImages && !input.hasManualIngredients ? 40 : 25;

  const ingredientAssessmentAvailable =
    input.modelSaysSufficient &&
    input.ingredientsFound &&
    (input.sourceListsAgree || hasDirectIngredientEvidence) &&
    input.conflictCount === 0 &&
    input.evidenceQuality >= minimumEvidenceScore &&
    (!input.hasScanImages || input.ocrQuality === "good" || input.hasManualIngredients);

  return {
    ingredientAssessmentAvailable,
    // A product-level verdict requires two independent product records with
    // matching ingredient lists; image/manual-only scans stay provisional.
    productVerified: ingredientAssessmentAvailable && input.sourceListsAgree,
  };
}
