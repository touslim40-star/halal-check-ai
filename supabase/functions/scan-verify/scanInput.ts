export const MAX_IMAGE_BASE64_CHARS = 3 * 1024 * 1024;
export const MAX_INGREDIENT_TEXT_LENGTH = 12_000;
const SUPPORTED_RESPONSE_LANGUAGES = new Set(["ar", "en", "fr", "es", "de", "pt", "it", "nl", "tr", "ur", "fa", "id", "ms", "bn", "hi", "ru", "zh", "ja", "ko", "sw", "ha", "yo", "am", "th", "vi", "pl", "uk", "sv", "el", "he"]);
export const MAX_MULTI_IMAGE_COUNT = 3;
export const MAX_MULTI_IMAGE_TOTAL_CHARS = 2_650_000;
const MAX_MULTI_IMAGE_CHARS = 1_050_000;
const GTIN_LENGTHS = new Set([8, 12, 13, 14]);

export interface ValidatedScanInput {
  barcode?: string;
  image_base64?: string;
  images_base64?: string[];
  image_mode: "ingredients" | "plate";
  ingredients_text?: string;
  product_name_hint: string;
  recheck: boolean;
  response_language: string;
}

export type ScanInputValidation =
  | { ok: true; value: ValidatedScanInput }
  | { ok: false; code: "bad_request" | "no_input" | "invalid_barcode" | "invalid_image" | "image_too_large" | "text_too_long" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Validate the GS1 Mod-10 check digit for GTIN-8/12/13/14. */
export function isValidGtin(value: string): boolean {
  if (!/^\d+$/.test(value) || !GTIN_LENGTHS.has(value.length)) return false;

  const digits = Array.from(value, Number);
  const checkDigit = digits.pop();
  if (checkDigit === undefined) return false;

  let total = 0;
  let weight = 3;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    total += digits[index] * weight;
    weight = weight === 3 ? 1 : 3;
  }

  return (10 - (total % 10)) % 10 === checkDigit;
}

function normalizeImage(value: unknown, maxChars = MAX_IMAGE_BASE64_CHARS): { image?: string; error?: "invalid_image" | "image_too_large" } {
  if (value === undefined || value === null || value === "") return {};
  if (typeof value !== "string") return { error: "invalid_image" };

  const input = value.trim();
  if (!input) return {};
  if (input.length > maxChars) return { error: "image_too_large" };

  const dataUrl = input.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/i);
  const rawBase64 = dataUrl ? dataUrl[2] : input;
  if (!dataUrl && !/^[A-Za-z0-9+/]+={0,2}$/.test(rawBase64)) return { error: "invalid_image" };
  if (rawBase64.length < 16 || rawBase64.length % 4 === 1) return { error: "invalid_image" };

  const image = dataUrl ? input : "data:image/jpeg;base64," + rawBase64;
  if (image.length > maxChars + 32) return { error: "image_too_large" };
  return { image };
}

export function validateScanInput(body: unknown): ScanInputValidation {
  if (!isRecord(body)) return { ok: false, code: "bad_request" };

  const requestedImageMode = body.image_mode === undefined ? "ingredients" : body.image_mode;
  if (requestedImageMode !== "ingredients" && requestedImageMode !== "plate") {
    return { ok: false, code: "bad_request" };
  }
  const image_mode = requestedImageMode;

  let barcode: string | undefined;
  if (body.barcode !== undefined && body.barcode !== null) {
    if (typeof body.barcode !== "string") return { ok: false, code: "invalid_barcode" };
    const candidate = body.barcode.trim().replace(/[\s-]/g, "");
    if (candidate) {
      if (!isValidGtin(candidate)) return { ok: false, code: "invalid_barcode" };
      barcode = candidate;
    }
  }

  let image_base64: string | undefined;
  let images_base64: string[] | undefined;
  if (body.images_base64 !== undefined) {
    if (body.image_base64 !== undefined || !Array.isArray(body.images_base64)) {
      return { ok: false, code: "bad_request" };
    }
    if (body.images_base64.length < 1 || body.images_base64.length > MAX_MULTI_IMAGE_COUNT) {
      return { ok: false, code: "invalid_image" };
    }

    const normalized: string[] = [];
    let totalChars = 0;
    for (const candidate of body.images_base64) {
      const result = normalizeImage(candidate, MAX_MULTI_IMAGE_CHARS);
      if (result.error) return { ok: false, code: result.error };
      if (!result.image) return { ok: false, code: "invalid_image" };
      totalChars += result.image.length;
      if (totalChars > MAX_MULTI_IMAGE_TOTAL_CHARS) return { ok: false, code: "image_too_large" };
      normalized.push(result.image);
    }
    images_base64 = normalized;
  } else {
    const imageResult = normalizeImage(body.image_base64);
    if (imageResult.error) return { ok: false, code: imageResult.error };
    image_base64 = imageResult.image;
  }

  let ingredients_text: string | undefined;
  if (body.ingredients_text !== undefined && body.ingredients_text !== null) {
    if (typeof body.ingredients_text !== "string") return { ok: false, code: "bad_request" };
    const text = body.ingredients_text.trim();
    if (text.length > MAX_INGREDIENT_TEXT_LENGTH) return { ok: false, code: "text_too_long" };
    if (text) ingredients_text = text;
  }

  if (!barcode && !image_base64 && !images_base64?.length && !ingredients_text) {
    return { ok: false, code: "no_input" };
  }
  // A meal photo is a visual-only feature: it cannot be combined with a
  // barcode or a pasted ingredient list to manufacture a product verdict.
  if (image_mode === "plate" && (!image_base64 && !images_base64?.length || barcode || ingredients_text)) {
    return { ok: false, code: "bad_request" };
  }

  const product_name_hint = typeof body.product_name === "string" ? body.product_name.trim().slice(0, 200) : "";
  const requestedLanguage = typeof body.response_language === "string" ? body.response_language.trim().toLowerCase() : "ar";
  const response_language = SUPPORTED_RESPONSE_LANGUAGES.has(requestedLanguage) ? requestedLanguage : "ar";
  return {
    ok: true,
    value: {
      barcode,
      image_base64,
      images_base64,
      image_mode,
      ingredients_text,
      product_name_hint,
      recheck: body.recheck === true,
      response_language,
    },
  };
}
