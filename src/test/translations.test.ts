import { describe, expect, it } from "vitest";
import { isRTL, languageNames, translations, localeEssentials, type Language } from "@/i18n/translations";
import { ANALYSIS_LANGUAGES } from "@/lib/analysisLanguages";

const translatedLanguages = Object.keys(translations) as Language[];
const supportedLanguages = ANALYSIS_LANGUAGES.map((item) => item.code);

describe("interface translations", () => {
  it("keeps translation key parity across the currently translated languages", () => {
    const expectedKeys = Object.keys(translations.en ?? {}).sort();

    for (const language of translatedLanguages) {
      expect(Object.keys(translations[language] ?? {}).sort()).toEqual(expectedKeys);
    }
  });

  it("does not contain blank labels", () => {
    for (const language of translatedLanguages) {
      for (const [key, value] of Object.entries(translations[language] ?? {})) {
        expect(value.trim(), `${language}.${key} must not be blank`).not.toBe("");
      }
    }
  });

  it("provides a display name for each supported interface language", () => {
    expect(Object.keys(languageNames).sort()).toEqual([...supportedLanguages].sort());
  });

  it("provides complete navigation and first-run essentials for all 30 locales", () => {
    expect(Object.keys(localeEssentials).sort()).toEqual([...supportedLanguages].sort());
    const required = [
      "navHome", "navAssistant", "navIslam", "navRewards", "navMore",
      "language", "interfaceLanguage", "analysisLanguage", "changeLanguage", "toggleTheme",
      "chooseAppLanguage", "continue", "skip", "previous", "next", "getStarted",
      "createFreeAccount", "tryDemo", "darkMode", "lightMode",
    ];
    for (const language of supportedLanguages) {
      for (const key of required) {
        expect(localeEssentials[language]?.[key]?.trim(), `${language}.${key} must be translated`).not.toBe("");
      }
    }
  });

  it("marks the supported right-to-left languages correctly", () => {
    for (const language of ["ar", "ur", "fa", "he"] as Language[]) expect(isRTL(language)).toBe(true);
    expect(isRTL("fr")).toBe(false);
    expect(isRTL("en")).toBe(false);
  });

  it("translates the interface and AI result language controls", () => {
    for (const language of translatedLanguages) {
      expect(translations[language]?.interfaceLanguage?.trim()).not.toBe("");
      expect(translations[language]?.analysisLanguage?.trim()).not.toBe("");
      expect(translations[language]?.changeLanguage?.trim()).not.toBe("");
      expect(translations[language]?.toggleTheme?.trim()).not.toBe("");
    }
  });
});
