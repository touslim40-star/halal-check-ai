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
  hasSourceIngredientText: boolean;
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
    input.hasManualIngredients || input.hasSourceIngredientText || (input.hasScanImages && input.ocrQuality === "good");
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

export interface ModelIngredientReference {
  name: string;
  e_number?: string;
}

/**
 * For barcode lookups, require every ingredient classified by the model to
 * be traceable to the ingredient text returned by the product sources.
 * Unmatched translations/aliases intentionally fail closed rather than
 * silently treating a model-generated ingredient as source-backed.
 */
export function areIngredientsSupportedBySource(
  ingredients: ModelIngredientReference[],
  sourceTexts: string[],
): boolean {
  if (ingredients.length === 0 || sourceTexts.length === 0) return false;
  const source = sourceTexts.map((text) =>
    text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ""),
  ).join(" ");

  return ingredients.every((ingredient) => {
    const eNumber = (ingredient.e_number || ingredient.name).match(/e\s?\d{3,4}[a-z]?/i)?.[0];
    if (eNumber) {
      const normalizedCode = eNumber.toLowerCase().replace(/\s/g, "");
      if (source.includes(normalizedCode)) return true;
    }
    const name = ingredient.name.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
    return name.length >= 3 && source.includes(name);
  });
}
