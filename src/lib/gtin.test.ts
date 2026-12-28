import { describe, expect, it } from "vitest";
import { isValidGtin } from "./gtin";

describe("isValidGtin", () => {
  it("accepts valid EAN-13, UPC-A, and EAN-8 codes", () => {
    expect(isValidGtin("4006381333931")).toBe(true);
    expect(isValidGtin("036000291452")).toBe(true);
    expect(isValidGtin("96385074")).toBe(true);
  });

  it("rejects incorrect check digits and unsupported lengths", () => {
    expect(isValidGtin("4006381333932")).toBe(false);
    expect(isValidGtin("1234567")).toBe(false);
    expect(isValidGtin("abcdefghijklm")).toBe(false);
  });
});
