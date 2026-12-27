import React, { createContext, useContext, useEffect, useState } from "react";
import { Language, translations, isRTL } from "@/i18n/translations";
import { supabase } from "@/integrations/supabase/client";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const SUPPORTED_LANGUAGES: readonly Language[] = ["ar", "fr", "en"];
const isSupportedLanguage = (value: unknown): value is Language =>
  typeof value === "string" && SUPPORTED_LANGUAGES.includes(value as Language);

function readSavedLanguage(): Language {
  try {
    const saved = localStorage.getItem("halalcheck-lang");
    return isSupportedLanguage(saved) ? saved : "ar";
  } catch {
    return "ar";
  }
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "ar",
  setLang: () => undefined,
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>(readSavedLanguage);

  useEffect(() => {
    document.documentElement.dir = isRTL(lang) ? "rtl" : "ltr";
    document.documentElement.lang = lang;

    try {
      localStorage.setItem("halalcheck-lang", lang);
    } catch {
      // The interface remains usable when storage is disabled or full.
    }

    let cancelled = false;
    const persistPreference = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (cancelled || error || !user) return;
        await supabase.from("profiles").update({ preferred_language: lang }).eq("user_id", user.id);
      } catch {
        // Local preference remains authoritative on this device.
      }
    };
    void persistPreference();

    return () => {
      cancelled = true;
    };
  }, [lang]);

  useEffect(() => {
    const loadSavedPreference = async (userId: string) => {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("preferred_language")
          .eq("user_id", userId)
          .maybeSingle();
        if (error) return;
        if (isSupportedLanguage(data?.preferred_language)) setLang(data.preferred_language);
      } catch {
        // Do not block sign-in when profile preferences cannot be loaded.
      }
    };

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" || !session?.user) return;
      // Run Supabase queries after the auth callback to avoid client lock/deadlock issues.
      window.setTimeout(() => void loadSavedPreference(session.user.id), 0);
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  const t = (key: string) => translations[lang]?.[key] || key;
  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
