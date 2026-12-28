import { describe, expect, it } from "vitest";
import { ANALYSIS_LANGUAGES, isAnalysisLanguage } from "./analysisLanguages";

describe("AI analysis language catalogue", () => {
  it("exposes a broad set of localized analysis choices", () => {
    expect(ANALYSIS_LANGUAGES.length).toBeGreaterThanOrEqual(25);
    expect(ANALYSIS_LANGUAGES.some((item) => item.code === "ar")).toBe(true);
    expect(ANALYSIS_LANGUAGES.some((item) => item.code === "ja")).toBe(true);
    expect(ANALYSIS_LANGUAGES.some((item) => item.code === "sw")).toBe(true);
  });

  it("rejects unsupported language codes", () => {
    expect(isAnalysisLanguage("fr")).toBe(true);
    expect(isAnalysisLanguage("xx-unknown")).toBe(false);
    expect(isAnalysisLanguage(null)).toBe(false);
  });
});
