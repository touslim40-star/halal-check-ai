const GTIN_LENGTHS = new Set([8, 12, 13, 14]);

/** Validate the GS1 Mod-10 check digit for GTIN-8/12/13/14 retail barcodes. */
export function isValidGtin(value: string): boolean {
  const normalized = value.trim().replace(/[\s-]/g, "");
  if (!/^\d+$/.test(normalized) || !GTIN_LENGTHS.has(normalized.length)) return false;

  const digits = Array.from(normalized, Number);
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
