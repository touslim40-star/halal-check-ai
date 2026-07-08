import React, { createContext, useContext, useState, useEffect } from "react";
import { Language, translations, isRTL } from "@/i18n/translations";
import { supabase } from "@/integrations/supabase/client";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "ar",
  setLang: () => {},
  t: (key: string) => key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>(() => {
    return (localStorage.getItem("halalcheck-lang") as Language) || "ar";
  });

  useEffect(() => {
    localStorage.setItem("halalcheck-lang", lang);
    document.documentElement.dir = isRTL(lang) ? "rtl" : "ltr";
    document.documentElement.lang = lang;

    // Persist language to the user's profile so it follows them across devices.
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        await supabase.from("profiles").update({ preferred_language: lang }).eq("user_id", user.id);
      } catch {}
    })();
  }, [lang]);

  // On sign-in, load the language saved on the profile (if any) so devices stay in sync.
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event !== "SIGNED_IN" || !session?.user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("preferred_language")
        .eq("user_id", session.user.id)
        .maybeSingle();
      const saved = profile?.preferred_language as Language | undefined;
      if (saved && saved !== lang) setLang(saved);
    });
    return () => sub.subscription.unsubscribe();
     
  }, []);

  const t = (key: string) => translations[lang]?.[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
