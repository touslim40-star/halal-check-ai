import { describe, expect, it } from "vitest";
import { validateScanInput } from "../../supabase/functions/scan-verify/scanInput";

describe("scan request validation", () => {
  it("accepts a supported GTIN barcode", () => {
    expect(validateScanInput({ barcode: "  0123456789012  " })).toMatchObject({
      ok: true,
      value: { barcode: "0123456789012" },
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
