import { describe, expect, it } from "vitest";
import { isValidGtin, validateScanInput } from "../../supabase/functions/scan-verify/scanInput";

describe("scan request validation", () => {
  it("accepts a supported GTIN barcode", () => {
    expect(validateScanInput({ barcode: "  0123456789012  " })).toMatchObject({
      ok: true,
      value: { barcode: "0123456789012" },
    });
  });

  it("validates GS1 check digits across common GTIN formats", () => {
    expect(isValidGtin("96385074")).toBe(true);
    expect(isValidGtin("036000291452")).toBe(true);
    expect(isValidGtin("4006381333931")).toBe(true);
    expect(isValidGtin("4006381333932")).toBe(false);
    expect(validateScanInput({ barcode: "4006381333932" })).toEqual({
      ok: false,
      code: "invalid_barcode",
    });
  });

  it("rejects malformed or unsupported barcode lengths", () => {
    expect(validateScanInput({ barcode: "12345" })).toEqual({ ok: false, code: "invalid_barcode" });
    expect(validateScanInput({ barcode: "1234ABCD" })).toEqual({ ok: false, code: "invalid_barcode" });
  });

  it("accepts supported raster data URLs", () => {
    const image = "data:image/jpeg;base64," + "A".repeat(24);
    expect(validateScanInput({ image_base64: image })).toMatchObject({
      ok: true,
      value: { image_base64: image },
    });
  });

  it("accepts up to three prepared product photos", () => {
    const image = "data:image/jpeg;base64," + "A".repeat(24);
    expect(validateScanInput({ images_base64: [image, image, image] })).toMatchObject({
      ok: true,
      value: { images_base64: [image, image, image] },
    });
  });

  it("rejects too many photos and mixed single/multiple image fields", () => {
    const image = "data:image/jpeg;base64," + "A".repeat(24);
    expect(validateScanInput({ images_base64: [image, image, image, image] })).toEqual({
      ok: false,
      code: "invalid_image",
    });
    expect(validateScanInput({ image_base64: image, images_base64: [image] })).toEqual({
      ok: false,
      code: "bad_request",
    });
  });

  it("rejects unsupported image types and malformed base64", () => {
    expect(validateScanInput({ image_base64: "data:image/svg+xml;base64,PHN2Zz4=" })).toEqual({
      ok: false,
      code: "invalid_image",
    });
    expect(validateScanInput({ image_base64: "not-an-image" })).toEqual({
      ok: false,
      code: "invalid_image",
    });
  });

  it("trims ingredient text and product names", () => {
    expect(validateScanInput({
      ingredients_text: "  sugar, cocoa  ",
      product_name: "  Test product  ",
    })).toMatchObject({
      ok: true,
      value: { ingredients_text: "sugar, cocoa", product_name_hint: "Test product" },
    });
  });

  it("rejects oversized ingredient text", () => {
    expect(validateScanInput({ ingredients_text: "x".repeat(12_001) })).toEqual({
      ok: false,
      code: "text_too_long",
    });
  });

  it("rejects empty requests", () => {
    expect(validateScanInput({ barcode: " ", ingredients_text: "  " })).toEqual({
      ok: false,
      code: "no_input",
    });
  });
});
