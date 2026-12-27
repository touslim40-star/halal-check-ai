import { describe, expect, it } from "vitest";
import { isRTL, languageNames, translations, type Language } from "@/i18n/translations";

const supportedLanguages = Object.keys(translations) as Language[];

describe("interface translations", () => {
  it("keeps the same translation keys in every supported interface language", () => {
    const expectedKeys = Object.keys(translations.en).sort();

    for (const language of supportedLanguages) {
      expect(Object.keys(translations[language]).sort()).toEqual(expectedKeys);
    }
  });

  it("does not contain blank labels", () => {
    for (const language of supportedLanguages) {
      for (const [key, value] of Object.entries(translations[language])) {
        expect(value.trim(), `${language}.${key} must not be blank`).not.toBe("");
      }
    }
  });

  it("provides a display name for each supported interface language", () => {
    expect(Object.keys(languageNames).sort()).toEqual([...supportedLanguages].sort());
  });

  it("marks only Arabic as right-to-left", () => {
    expect(isRTL("ar")).toBe(true);
    expect(isRTL("fr")).toBe(false);
    expect(isRTL("en")).toBe(false);
  });

  it("translates the interface and AI result language controls", () => {
    for (const language of supportedLanguages) {
      expect(translations[language].interfaceLanguage.trim()).not.toBe("");
      expect(translations[language].analysisLanguage.trim()).not.toBe("");
      expect(translations[language].changeLanguage.trim()).not.toBe("");
      expect(translations[language].toggleTheme.trim()).not.toBe("");
    }
  });
});
