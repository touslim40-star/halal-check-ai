import { Card } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { WifiOff, ShieldCheck } from "lucide-react";

/**
 * Offline scanning and advice are intentionally paused.
 * A browser-only entitlement flag/localStorage value cannot safely protect paid
 * offline functionality because all client code and local state are user-controlled.
 */
export const OfflineModePack = () => {
  const { lang } = useLanguage();

  const copy = {
    ar: {
      title: "الوضع دون إنترنت",
      badge: "قيد التطوير الآمن",
      body: "الفحص والاستشارات المتقدمة دون إنترنت متوقفة مؤقتاً إلى أن يكتمل ربط الترخيص بطريقة آمنة. يمكنك مواصلة فحص المنتجات عبر الاتصال بالإنترنت.",
      note: "قاعدة معلومات المكونات ستبقى متاحة في قسم الموسوعة.",
    },
    fr: {
      title: "Mode hors ligne",
      badge: "Sécurisation en cours",
      body: "L’analyse et les conseils avancés hors ligne sont temporairement suspendus pendant la mise en place d’un contrôle d’accès fiable. Vous pouvez continuer à analyser les produits en ligne.",
      note: "La bibliothèque des ingrédients reste disponible dans l’encyclopédie.",
    },
    en: {
      title: "Offline mode",
      badge: "Security update in progress",
      body: "Advanced offline scanning and advice are temporarily paused while secure entitlement checks are implemented. You can continue scanning products while online.",
      note: "The ingredient reference library remains available in the encyclopedia.",
    },
  } as const;

  const c = copy[lang] || copy.ar;

  return (
    <Card className="my-4 space-y-3 border border-border/70 bg-card/80 p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <WifiOff className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-sm text-foreground">{c.title}</h3>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
            <ShieldCheck className="h-3.5 w-3.5" />
            {c.badge}
          </span>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">{c.body}</p>
      <p className="text-[11px] text-muted-foreground">{c.note}</p>
    </Card>
  );
};

export default OfflineModePack;
