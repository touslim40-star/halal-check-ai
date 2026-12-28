export const ANALYSIS_LANGUAGES = [
  { code: "ar", name: "العربية", native: "العربية" },
  { code: "en", name: "English", native: "English" },
  { code: "fr", name: "French", native: "Français" },
  { code: "es", name: "Spanish", native: "Español" },
  { code: "de", name: "German", native: "Deutsch" },
  { code: "pt", name: "Portuguese", native: "Português" },
  { code: "it", name: "Italian", native: "Italiano" },
  { code: "nl", name: "Dutch", native: "Nederlands" },
  { code: "tr", name: "Turkish", native: "Türkçe" },
  { code: "ur", name: "Urdu", native: "اردو" },
  { code: "fa", name: "Persian", native: "فارسی" },
  { code: "id", name: "Indonesian", native: "Bahasa Indonesia" },
  { code: "ms", name: "Malay", native: "Bahasa Melayu" },
  { code: "bn", name: "Bengali", native: "বাংলা" },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "ru", name: "Russian", native: "Русский" },
  { code: "zh", name: "Chinese (Simplified)", native: "简体中文" },
  { code: "ja", name: "Japanese", native: "日本語" },
  { code: "ko", name: "Korean", native: "한국어" },
  { code: "sw", name: "Swahili", native: "Kiswahili" },
  { code: "ha", name: "Hausa", native: "Hausa" },
  { code: "yo", name: "Yoruba", native: "Yorùbá" },
  { code: "am", name: "Amharic", native: "አማርኛ" },
  { code: "th", name: "Thai", native: "ไทย" },
  { code: "vi", name: "Vietnamese", native: "Tiếng Việt" },
  { code: "pl", name: "Polish", native: "Polski" },
  { code: "uk", name: "Ukrainian", native: "Українська" },
  { code: "sv", name: "Swedish", native: "Svenska" },
  { code: "el", name: "Greek", native: "Ελληνικά" },
  { code: "he", name: "Hebrew", native: "עברית" },
] as const;

export type AnalysisLanguage = (typeof ANALYSIS_LANGUAGES)[number]["code"];
export const ANALYSIS_LANGUAGE_CODES = new Set<string>(ANALYSIS_LANGUAGES.map((item) => item.code));
export const getAnalysisLanguageName = (code: string): string =>
  ANALYSIS_LANGUAGES.find((item) => item.code === code)?.name ?? "English";
export const isAnalysisLanguage = (value: unknown): value is AnalysisLanguage =>
  typeof value === "string" && ANALYSIS_LANGUAGE_CODES.has(value);
