import { Shield, Leaf, Globe } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Language } from "@/i18n/translations";

const langLabels: Record<Language, string> = {
  ar: "عربي",
  fr: "FR",
  en: "EN",
};

const langOrder: Language[] = ["ar", "fr", "en"];

const AppHeader = () => {
  const { lang, t, setLang } = useLanguage();

  const nextLang = () => {
    const idx = langOrder.indexOf(lang);
    setLang(langOrder[(idx + 1) % langOrder.length]);
  };

  return (
    <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b">
      <div className="container flex items-center justify-between py-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-foreground">{t.appName}</h1>
            <p className="text-[11px] text-muted-foreground leading-none">{t.appDesc}</p>
          </div>
        </div>
        <button
          onClick={nextLang}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-xs font-semibold transition-all hover:bg-secondary/80 active:scale-[0.96]"
        >
          <Globe className="w-3.5 h-3.5" />
          {langLabels[lang]}
        </button>
      </div>
    </header>
  );
};

export default AppHeader;
