export const MAX_IMAGE_BASE64_CHARS = 3 * 1024 * 1024;
export const MAX_INGREDIENT_TEXT_LENGTH = 12_000;
const GTIN_LENGTHS = new Set([8, 12, 13, 14]);

export interface ValidatedScanInput {
  barcode?: string;
  image_base64?: string;
  ingredients_text?: string;
  product_name_hint: string;
  recheck: boolean;
}

export type ScanInputValidation =
  | { ok: true; value: ValidatedScanInput }
  | { ok: false; code: "bad_request" | "no_input" | "invalid_barcode" | "invalid_image" | "image_too_large" | "text_too_long" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeImage(value: unknown): { image?: string; error?: "invalid_image" | "image_too_large" } {
  if (value === undefined || value === null || value === "") return {};
  if (typeof value !== "string") return { error: "invalid_image" };

  const input = value.trim();
  if (!input) return {};
  if (input.length > MAX_IMAGE_BASE64_CHARS) return { error: "image_too_large" };

  const dataUrl = input.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/i);
  const rawBase64 = dataUrl ? dataUrl[2] : input;
  if (!dataUrl && !/^[A-Za-z0-9+/]+={0,2}$/.test(rawBase64)) return { error: "invalid_image" };
  if (rawBase64.length < 16 || rawBase64.length % 4 === 1) return { error: "invalid_image" };

  return { image: dataUrl ? input : "data:image/jpeg;base64," + rawBase64 };
}

export function validateScanInput(body: unknown): ScanInputValidation {
  if (!isRecord(body)) return { ok: false, code: "bad_request" };

  let barcode: string | undefined;
  if (body.barcode !== undefined && body.barcode !== null && body.barcode !== "") {
    if (typeof body.barcode !== "string") return { ok: false, code: "invalid_barcode" };
    const candidate = body.barcode.trim().replace(/[\s-]/g, "");
    if (!/^\d+$/.test(candidate) || !GTIN_LENGTHS.has(candidate.length)) {
      return { ok: false, code: "invalid_barcode" };
    }
    barcode = candidate;
  }

  const imageResult = normalizeImage(body.image_base64);
  if (imageResult.error) return { ok: false, code: imageResult.error };

  let ingredients_text: string | undefined;
  if (body.ingredients_text !== undefined && body.ingredients_text !== null) {
    if (typeof body.ingredients_text !== "string") return { ok: false, code: "bad_request" };
    const text = body.ingredients_text.trim();
    if (text.length > MAX_INGREDIENT_TEXT_LENGTH) return { ok: false, code: "text_too_long" };
    if (text) ingredients_text = text;
  }

  const image_base64 = imageResult.image;
  if (!barcode && !image_base64 && !ingredients_text) return { ok: false, code: "no_input" };

  const product_name_hint = typeof body.product_name === "string" ? body.product_name.trim().slice(0, 200) : "";
  return {
    ok: true,
    value: {
      barcode,
      image_base64,
      ingredients_text,
      product_name_hint,
      recheck: body.recheck === true,
    },
  };
}
