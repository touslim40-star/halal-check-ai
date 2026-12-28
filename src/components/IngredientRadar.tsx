import { useEffect, useMemo, useState } from "react";
import { BellRing, Plus, Radar, ShieldCheck, ShieldQuestion, X } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { addWatchedIngredient, findWatchedMatches, getWatchedIngredients, removeWatchedIngredient, type WatchedIngredient } from "@/lib/ingredientRadar";
import type { AnalysisResult } from "@/components/AnalysisResults";

interface Props { result: AnalysisResult }

export default function IngredientRadarPanel({ result }: Props) {
  const { lang } = useLanguage();
  const [watched, setWatched] = useState<WatchedIngredient[]>([]);
  const [draft, setDraft] = useState("");
  const [expanded, setExpanded] = useState(true);
  const ar = lang === "ar";
  const fr = lang === "fr";
  const tr = (a: string, f: string, e: string) => ar ? a : fr ? f : e;

  useEffect(() => {
    const refresh = () => setWatched(getWatchedIngredients());
    refresh();
    window.addEventListener("halalcheck:radar-updated", refresh);
    return () => window.removeEventListener("halalcheck:radar-updated", refresh);
  }, []);

  const ingredients = useMemo(() => [
    ...(result.harmful_ingredients ?? []).map((item) => ({ name: item.name, category: "harmful" })),
    ...(result.suspicious_ingredients ?? []).map((item) => ({ name: item.name, category: "suspicious" })),
    ...(result.safe_ingredients ?? []).map((item) => ({ name: item.name, category: "safe" })),
  ], [result]);

  const matches = useMemo(() => findWatchedMatches(watched, ingredients), [watched, ingredients]);

  const add = (name: string) => {
    const response = addWatchedIngredient(name);
    if (response.ok) {
      setWatched(response.items);
      setDraft("");
      toast.success(tr("أُضيف المكوّن إلى الرادار", "Ingrédient ajouté au radar", "Ingredient added to radar"));
    } else if ("reason" in response && response.reason === "duplicate") {
      toast.info(tr("هذا المكوّن موجود بالفعل في قائمتك", "Cet ingrédient est déjà suivi", "This ingredient is already on your watchlist"));
    } else if ("reason" in response && response.reason === "limit") {
      toast.error(tr("وصلت إلى الحد الأقصى وهو 30 مكوّناً", "La limite de 30 ingrédients est atteinte", "The 30-ingredient limit has been reached"));
    } else if ("reason" in response && response.reason === "storage") {
      toast.error(tr("تعذّر حفظ القائمة على هذا الجهاز", "Impossible d’enregistrer la liste sur cet appareil", "Could not save the watchlist on this device"));
    }
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-card via-card to-cyan-500/5 shadow-sm" dir={ar ? "rtl" : "ltr"}>
      <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}
        className="flex w-full items-center gap-3 p-4 text-start">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600"><Radar className="h-5 w-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black text-foreground">{tr("رادار المكونات الشخصي", "Radar personnel des ingrédients", "Personal ingredient radar")}</span>
          <span className="mt-1 block text-xs leading-5 text-muted-foreground">{tr("راقب مكونات تختارها، وسنبحث عنها داخل نتيجة هذا الفحص.", "Suivez les ingrédients de votre choix dans ce résultat.", "Track ingredients you choose and check this scan for matches.")}</span>
        </span>
        <span className={`rounded-full px-2.5 py-1 text-xs font-black ${matches.length ? "bg-amber-500/15 text-amber-600" : "bg-muted text-muted-foreground"}`}>{matches.length} {tr("مطابقة", "correspondance(s)", "match(es)")}</span>
      </button>
      {expanded && <div className="space-y-4 border-t border-border/70 p-4">
        {matches.length > 0 ? (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-amber-700 dark:text-amber-300"><BellRing className="h-4 w-4" />{tr("تم العثور على مكونات تراقبها", "Ingrédients suivis détectés", "Tracked ingredients found")}</div>
            <div className="space-y-2">
              {matches.map((match) => <div key={match.watched} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-bold">{match.ingredient}</span>
                <span className="text-xs text-muted-foreground">{match.category === "harmful" ? tr("مصنف ضمن المكونات الضارة في التحليل", "Classé comme préoccupant dans l’analyse", "Classified as harmful in this analysis") : match.category === "suspicious" ? tr("يتطلب التحقق في هذا التحليل", "À vérifier dans cette analyse", "Flagged for verification in this analysis") : tr("مصنف ضمن المكونات الآمنة في التحليل", "Classé comme sûr dans l’analyse", "Classified as safe in this analysis")}</span>
              </div>)}
            </div>
          </div>
        ) : (
          <p className="rounded-xl bg-muted/50 p-3 text-xs leading-6 text-muted-foreground">{tr("لا توجد مطابقة حالياً. أضف مكونات تود الانتباه إليها وسنقارن أسماءها مع الفحوصات القادمة.", "Aucune correspondance. Ajoutez des ingrédients à surveiller pour les prochains scans.", "No matches in this scan. Add ingredients to watch in future scans.")}</p>
        )}
        <form onSubmit={(event) => { event.preventDefault(); add(draft); }} className="flex gap-2">
          <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={100}
            placeholder={tr("مثال: E471 أو جيلاتين", "Ex. : E471 ou gélatine", "e.g. E471 or gelatin")}
            className="min-w-0 flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-cyan-500" />
          <button type="submit" disabled={draft.trim().length < 2}
            className="inline-flex items-center gap-1 rounded-xl bg-cyan-600 px-3 py-2 text-sm font-bold text-white transition hover:bg-cyan-700 disabled:opacity-40"><Plus className="h-4 w-4" />{tr("أضف", "Ajouter", "Add")}</button>
        </form>
        <div className="flex flex-wrap gap-2">
          {watched.map((item) => <span key={item.id} className="inline-flex items-center gap-1 rounded-full border border-cyan-500/25 bg-cyan-500/5 py-1 ps-3 pe-1 text-xs font-semibold">
            {item.name}<button type="button" onClick={() => setWatched(removeWatchedIngredient(item.id))} aria-label={tr("حذف", "Supprimer", "Remove")} className="rounded-full p-1 hover:bg-muted"><X className="h-3 w-3" /></button>
          </span>)}
        </div>
        <div className="flex items-start gap-2 text-[11px] leading-5 text-muted-foreground">
          <ShieldQuestion className="mt-0.5 h-4 w-4 shrink-0" />
          {tr("الرادار يطابق أسماء المكونات نصياً فقط؛ لا يكتشف المرادفات أو المصدر الكيميائي. تبقى نتيجة الفحص نفسها إرشادية وتحتاج إلى مراجعة الدليل.", "Le radar compare uniquement les noms écrits ; il ne détecte pas les synonymes ni l’origine chimique. L’analyse reste indicative.", "Radar uses text-name matching only. It does not detect synonyms or chemical origin. Scan results remain guidance and should be checked against evidence.")}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-cyan-600" />
          {tr("تُحفظ قائمتك على هذا الجهاز فقط، ولا تُرفع إلى الخادم.", "Votre liste reste sur cet appareil.", "Your watchlist stays on this device and is not uploaded.")}
        </div>
        <div className="text-[10px] text-muted-foreground">{watched.length}/30 {tr("مكونات مراقبة", "ingrédients suivis", "watched ingredients")}</div>
      </div>}
    </section>
  );
}
