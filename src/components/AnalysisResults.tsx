import { ShieldCheck, ShieldAlert, ShieldQuestion, AlertTriangle, CheckCircle2, HelpCircle, RotateCcw, Lightbulb, Heart, Info, Volume2, VolumeX, Bot, ArrowLeftRight, BookmarkPlus, Utensils } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Language } from "@/i18n/translations";
import { useState, useCallback } from "react";
import ShareResults from "./ShareResults";
import IngredientPhotoHighlights from "./IngredientPhotoHighlights";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import IngredientRadarPanel from "@/components/IngredientRadar";
import { saveComparisonProduct } from "@/lib/productCompare";

export interface Ingredient {
  name: string;
  description: string;
  severity?: "safe" | "harmful" | "suspicious";
  origin?: string;
  halal_status?: string;
  confidence?: number;
  e_number?: string;
  reason?: string;
}

export interface VerificationInfo {
  status: "verified" | "needs_check" | "conflict";
  data_sufficient: boolean;
  conflicts: string[];
  missing: string[];
  image_advice?: string;
  ocr_quality?: string;
}

export interface ConfidenceFactor {
  key: string;
  label: string;
  delta: number;
}

export interface AnalysisResult {
  product_name: string;
  brand?: string;
  barcode?: string | null;
  overall_score: number;
  halal_status: string;
  ingredient_assessment_status?: string;
  ingredient_assessment_available?: boolean;
  confidence?: number;
  summary: string;
  safe_ingredients: Ingredient[];
  harmful_ingredients: Ingredient[];
  suspicious_ingredients: Ingredient[];
  marketing_notes?: string[];
  alternatives?: string[];
  health_warnings?: string[];
  image_url?: string;
  verification?: VerificationInfo;
  confidence_factors?: ConfidenceFactor[];
  sources?: { name: string; ok: boolean; note?: string; updated_at?: string }[];
  image_mode?: "ingredients" | "plate";
  meal_components?: { name: string; category?: string; visibility?: "visible" | "uncertain"; note?: string }[];
  scan_reward?: { awarded: boolean; points: number; reason?: string; total_points?: number };
}

interface AnalysisResultsProps {
  result: AnalysisResult;
  imagePreview: string;
  onReset: () => void;
  onRecheck?: () => void;
  rechecking?: boolean;
}


const scoreColor = (score: number) => {
  if (score >= 70) return "text-safe";
  if (score >= 40) return "text-suspicious";
  return "text-harmful";
};

const scoreBg = (score: number) => {
  if (score >= 70) return "bg-safe/10 border-safe/30";
  if (score >= 40) return "bg-suspicious/10 border-suspicious/30";
  return "bg-harmful/10 border-harmful/30";
};

const halalBadge = (status: string, lang: Language) => {
  const s = status.toLowerCase().trim();
  if (s.includes("غير معروف") || s.includes("unknown")) {
    return { label: lang === "ar" ? "❔ غير معروف" : lang === "fr" ? "❔ Inconnu" : "❔ Unknown", bg: "bg-muted text-muted-foreground border-border" };
  }
  if (s === "حلال" || s === "halal") {
    return { label: lang === "ar" ? "✅ حلال" : "✅ Halal", bg: "bg-safe/15 text-safe border-safe/30" };
  }
  if (s === "حرام" || s === "haram") {
    return { label: lang === "ar" ? "❌ حرام" : "❌ Haram", bg: "bg-harmful/15 text-harmful border-harmful/30" };
  }
  return { label: lang === "ar" ? "⚠️ يحتاج إلى تحقق" : lang === "fr" ? "⚠️ À vérifier" : "⚠️ Needs verification", bg: "bg-suspicious/15 text-suspicious border-suspicious/30" };
};

const VERIF_TEXT = {
  verified: {
    ar: "🟢 معلومات متوافقة", fr: "🟢 Informations cohérentes", en: "🟢 Sources agree",
  },
  needs_check: {
    ar: "🟡 يحتاج إلى تحقق", fr: "🟡 Vérification nécessaire", en: "🟡 Needs verification",
  },
  conflict: {
    ar: "⚠️ لا تعتمد على النتيجة حتى يتم التحقق",
    fr: "⚠️ Ne vous fiez pas au résultat avant vérification",
    en: "⚠️ Do not rely on this result until verified",
  },
} as const;

const VerificationPanel = ({
  result,
  lang,
  onRecheck,
  rechecking,
}: {
  result: AnalysisResult;
  lang: Language;
  onRecheck?: () => void;
  rechecking?: boolean;
}) => {
  const v = result.verification;
  const [open, setOpen] = useState(false);
  if (!v) return null;

  const tone =
    v.status === "verified"
      ? "bg-safe/10 border-safe/30 text-safe"
      : v.status === "conflict"
      ? "bg-harmful/10 border-harmful/30 text-harmful"
      : "bg-suspicious/10 border-suspicious/30 text-suspicious";

  const L = (ar: string, fr: string, en: string) => (lang === "ar" ? ar : lang === "fr" ? fr : en);

  return (
    <div className={`rounded-2xl border p-4 ${tone}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold text-sm">{(VERIF_TEXT[v.status][lang as keyof typeof VERIF_TEXT.verified] ?? VERIF_TEXT[v.status].en)}</p>
        {onRecheck && (
          <button
            onClick={onRecheck}
            disabled={rechecking}
            className="flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-full bg-background/70 text-foreground active:scale-95 transition disabled:opacity-60"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${rechecking ? "animate-spin" : ""}`} />
            {L("إعادة التحقق", "Re-vérifier", "Re-verify")}
          </button>
        )}
      </div>

      {!v.data_sufficient && (
        <p className="text-sm mt-2 text-foreground/80">
          {L(
            "لا توجد معلومات كافية للتحقق من المنتج حالياً.",
            "Informations insuffisantes pour vérifier ce produit.",
            "Not enough information to verify this product right now.",
          )}
        </p>
      )}

      {result.ingredient_assessment_available && result.ingredient_assessment_status && result.ingredient_assessment_status !== "غير معروف" && (
        <div className="mt-3 rounded-xl border border-primary/20 bg-background/70 p-3 text-sm text-foreground">
          <p className="font-bold">
            {L("تقييم أولي للمكونات فقط: ", "Évaluation provisoire des ingrédients uniquement : ", "Provisional ingredient assessment only: ")}
            {result.ingredient_assessment_status}
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {L("هذا ليس حكماً نهائياً على المنتج ولا يثبت شهادة الحلال أو مصدر المكونات المشتقة.", "Cela ne constitue pas un verdict final sur le produit et ne prouve ni certification halal ni origine des ingrédients.", "This is not a final product verdict and does not prove halal certification or the origin of ingredients.")}
          </p>
        </div>
      )}

      {v.conflicts.length > 0 && (
        <ul className="mt-2 space-y-1">
          {v.conflicts.map((c, i) => (
            <li key={i} className="text-xs text-foreground/80">• {c}</li>
          ))}
        </ul>
      )}

      {v.missing.length > 0 && (
        <ul className="mt-2 space-y-1">
          {v.missing.map((m, i) => (
            <li key={i} className="text-xs text-foreground/70">• {m}</li>
          ))}
        </ul>
      )}

      {v.image_advice && (
        <p className="text-xs mt-2 text-foreground/80">📷 {v.image_advice}</p>
      )}

      {(result.confidence_factors?.length || result.sources?.length) && (
        <>
          <button onClick={() => setOpen(!open)} className="text-xs font-bold mt-3 underline underline-offset-2">
            {open
              ? L("إخفاء تفاصيل الأدلة", "Masquer les détails des preuves", "Hide evidence details")
              : L("كيف قُيّمت جودة الأدلة؟", "Comment les preuves ont-elles été évaluées ?", "How was evidence quality assessed?")}
          </button>
          {open && (
            <div className="mt-2 space-y-1">
              {result.confidence_factors?.map((f) => (
                <div key={f.key} className="flex items-center justify-between text-xs text-foreground/80">
                  <span>{f.label}</span>
                  <span className={f.delta >= 0 ? "text-safe font-bold" : "text-harmful font-bold"}>
                    {f.delta >= 0 ? "+" : ""}{f.delta}
                  </span>
                </div>
              ))}
              {result.sources?.map((s) => (
                <div key={s.name} className="flex items-center justify-between text-xs text-foreground/60">
                  <span>{s.name}</span>
                  <span>{s.ok ? "✓" : `— ${s.note ?? ""}`}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};


const originLabel = (origin: string | undefined, t: (k: string) => string) => {
  if (!origin) return null;
  const lower = origin.toLowerCase();
  if (lower.includes("نبات") || lower.includes("plant") || lower.includes("végét")) return { label: t("plant"), color: "bg-safe/10 text-safe" };
  if (lower.includes("حيوان") || lower.includes("animal")) return { label: t("animal"), color: "bg-suspicious/10 text-suspicious" };
  if (lower.includes("صناعي") || lower.includes("synthetic") || lower.includes("synthétique")) return { label: t("synthetic"), color: "bg-muted text-muted-foreground" };
  return null;
};

const IngredientCard = ({ ingredient, type, t, lang }: { ingredient: Ingredient; type: "safe" | "harmful" | "suspicious"; t: (k: string) => string; lang: Language }) => {
  const [expanded, setExpanded] = useState(false);
  const config = {
    safe: { icon: CheckCircle2, bg: "bg-safe/8", border: "border-safe/20", text: "text-safe" },
    harmful: { icon: AlertTriangle, bg: "bg-harmful/8", border: "border-harmful/20", text: "text-harmful" },
    suspicious: { icon: HelpCircle, bg: "bg-suspicious/8", border: "border-suspicious/20", text: "text-suspicious" },
  }[type];

  const Icon = config.icon;
  const origin = originLabel(ingredient.origin, t);
  const halal = ingredient.halal_status ? halalBadge(ingredient.halal_status, lang) : null;
  const hasDetails = ingredient.reason || ingredient.e_number;

  return (
    <div
      className={`rounded-xl p-4 ${config.bg} border ${config.border} transition-all cursor-pointer active:scale-[0.99]`}
      onClick={() => hasDetails && setExpanded(!expanded)}
    >
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${config.text}`} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-bold text-base text-foreground">{ingredient.name}</p>
            {ingredient.e_number && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold ${config.bg} ${config.text} border ${config.border}`}>
                {ingredient.e_number}
              </span>
            )}
            {halal && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-bold border ${halal.bg}`}>
                {halal.label}
              </span>
            )}
            {origin && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${origin.color}`}>
                {origin.label}
              </span>
            )}
</div>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{ingredient.description}</p>
          {expanded && ingredient.reason && (
            <div className={`mt-3 pt-3 border-t ${config.border}`}>
              <p className="text-sm font-medium text-foreground/80">
                📋 {t("reasonLabel")}: {ingredient.reason}
              </p>
            </div>
          )}
          {hasDetails && (
            <p className={`text-xs mt-1.5 ${config.text} opacity-60 font-medium`}>
              {expanded ? "▲" : "▼"} {t("knowMore")}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

const AnalysisResults = ({ result, imagePreview, onReset, onRecheck, rechecking }: AnalysisResultsProps) => {
  const { t, lang } = useLanguage();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const displayHalalStatus =
    result.verification && result.verification.data_sufficient !== true
      ? "غير معروف"
      : result.halal_status;
  const halal = halalBadge(displayHalalStatus, lang);
  const preliminaryIngredientBadge =
    result.ingredient_assessment_available && result.ingredient_assessment_status
      ? halalBadge(result.ingredient_assessment_status, lang)
      : null;
  const aiQuestion = lang === "ar"
    ? `اشرح لي نتيجة فحص المنتج "${result.product_name}" في HalalCheck AI. الحالة المعروضة: ${displayHalalStatus}. الملخص: ${result.summary.slice(0, 450)}. ما أسباب النتيجة وما المعلومات التي لا تزال تحتاج إلى تحقق؟`
    : lang === "fr"
    ? `Expliquez le résultat HalalCheck AI pour "${result.product_name}". Statut affiché : ${displayHalalStatus}. Résumé : ${result.summary.slice(0, 450)}. Pourquoi ce résultat et que faut-il encore vérifier ?`
    : `Explain the HalalCheck AI result for "${result.product_name}". Displayed status: ${displayHalalStatus}. Summary: ${result.summary.slice(0, 450)}. Why was this result returned, and what still needs verification?`;

  const speakResult = useCallback(() => {
    if (!("speechSynthesis" in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const halalText = displayHalalStatus.includes("حلال") ? t("voiceHalal") :
                      displayHalalStatus.includes("حرام") ? t("voiceHaram") :
                      t("voiceSuspicious");

    const text = `${result.product_name}. ${halalText}. ${result.summary}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "ar" ? "ar-SA" : lang === "fr" ? "fr-FR" : "en-US";
    utterance.rate = 0.9;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }, [result, displayHalalStatus, isSpeaking, lang, t]);

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header with image, score, and halal status */}
      <div className="rounded-2xl bg-card border overflow-hidden shadow-lg">
        <div className="flex items-center gap-4 p-5">
          {imagePreview && (
            <img src={imagePreview} alt="المنتج" className="w-20 h-20 rounded-xl object-cover border-2" />
          )}
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-lg text-foreground truncate">{result.product_name}</h2>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2 leading-relaxed">{result.summary}</p>
          </div>
        </div>
        {result.image_mode === "plate" ? (
          <div className="mx-5 mb-4 rounded-xl border border-violet-500/25 bg-violet-500/[0.06] p-4 text-center">
            <p className="text-sm font-black text-foreground">
              {lang === "ar" ? "تحليل بصري للطبق فقط" : lang === "fr" ? "Analyse visuelle du plat uniquement" : "Visual meal recognition only"}
            </p>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              {lang === "ar" ? "لا تصدر هذه الميزة حكماً حلالاً أو حراماً، ولا تُعد شهادة." : lang === "fr" ? "Cette fonction ne rend aucun verdict halal/haram et ne constitue pas une certification." : "This feature does not issue a halal/haram verdict or certification."}
            </p>
          </div>
        ) : (
          <>
            {/* Evidence completeness only — never a food-safety or halal score. */}
            <div className={`mx-5 mb-4 rounded-xl p-4 border ${scoreBg(result.confidence ?? result.overall_score)}`}>
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-1">
                  {lang === "ar" ? "جودة الأدلة المتاحة (وليست درجة أمان)" : lang === "fr" ? "Qualité des preuves (pas un score de sécurité)" : "Evidence quality (not a safety score)"}
                </p>
                <span className={`text-3xl font-black ${scoreColor(result.confidence ?? result.overall_score)}`}>
                  {result.confidence ?? result.overall_score}%
                </span>
              </div>
            </div>
            {/* Product-level halal status; separate from preliminary ingredient assessment. */}
            <div className={`px-5 py-4 border-t flex items-center justify-between ${halal.bg}`}>
              <span className="font-bold text-lg">{t("halalVerdict")}: {halal.label}</span>
              <button
                onClick={speakResult}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isSpeaking ? "bg-primary text-primary-foreground animate-pulse-soft" : "bg-background/50 text-foreground hover:bg-background/80"}`}
                title={t("speakResult")}
              >
                {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
            </div>
          </>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            const saved = saveComparisonProduct(result);
            if (saved.status === "limit") {
              toast.error(lang === "ar" ? "وصلت إلى الحد الأقصى: 4 منتجات. احذف منتجاً من المختبر أولاً." : lang === "fr" ? "Limite de 4 produits atteinte. Retirez-en un du comparateur." : "The 4-product limit is reached. Remove one item from the comparison lab first.");
            } else if (saved.status === "storage") {
              toast.error(lang === "ar" ? "تعذّر الحفظ على هذا الجهاز. تحقق من مساحة المتصفح." : lang === "fr" ? "Impossible d’enregistrer sur cet appareil." : "Could not save on this device. Check browser storage.");
            } else {
              toast.success(lang === "ar" ? (saved.status === "updated" ? "تم تحديث المنتج في المقارنة" : "أُضيف المنتج إلى المقارنة") : lang === "fr" ? (saved.status === "updated" ? "Produit mis à jour dans la comparaison" : "Produit ajouté à la comparaison") : (saved.status === "updated" ? "Product updated in comparison" : "Product added to comparison"));
            }
          }}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-sm font-bold text-primary transition hover:-translate-y-0.5 hover:bg-primary/15"
        >
          <BookmarkPlus className="h-4 w-4" />
          {lang === "ar" ? "أضف إلى المقارنة الذكية" : lang === "fr" ? "Ajouter à la comparaison" : "Add to smart comparison"}
        </button>
        <Link
          to="/مقارنة-المنتجات"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card/80 px-4 py-3 text-sm font-bold text-foreground transition hover:-translate-y-0.5 hover:border-primary/40"
        >
          <ArrowLeftRight className="h-4 w-4" />
          {lang === "ar" ? "افتح مختبر المقارنة" : lang === "fr" ? "Ouvrir le comparateur" : "Open comparison lab"}
        </Link>
      </div>

      <Link
        to={`/chat?question=${encodeURIComponent(aiQuestion)}`}
        className="flex items-center gap-3 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 to-cyan-500/5 p-4 transition hover:border-primary/50 hover:bg-primary/10"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Bot className="h-6 w-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black text-foreground">{lang === "ar" ? "اسأل محمد AI عن هذه النتيجة" : lang === "fr" ? "Demander à Mohammed AI à propos du résultat" : "Ask Mohammed AI about this result"}</span>
          <span className="mt-1 block text-xs text-muted-foreground">{lang === "ar" ? "يفتح محادثة بسؤال جاهز عن المنتج · يتطلب Premium." : lang === "fr" ? "Ouvre une discussion préremplie · Premium requis." : "Opens a pre-filled chat · Premium required."}</span>
        </span>
        <span className="text-primary">›</span>
      </Link>


      {preliminaryIngredientBadge && result.verification?.data_sufficient !== true && (
        <section role="status" className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.05] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-black text-foreground">
              {lang === "ar" ? "التقييم الأولي لقائمة المكونات" : lang === "fr" ? "Évaluation préliminaire des ingrédients" : "Preliminary ingredient-list assessment"}
            </h3>
            <span className={`rounded-full border px-3 py-1 text-xs font-bold ${preliminaryIngredientBadge.bg}`}>{preliminaryIngredientBadge.label}</span>
          </div>
          <p className="mt-2 text-xs leading-6 text-muted-foreground">
            {lang === "ar" ? "هذا التقييم يخص قائمة المكونات التي أمكن قراءتها فقط، ولا يؤكد حالة المنتج كاملًا أو يمنح شهادة حلال. تحقّق من مصادر المكونات الغامضة ومن ملصق العبوة." : lang === "fr" ? "Cette évaluation concerne uniquement les ingrédients lisibles. Elle ne certifie pas le produit entier ; vérifiez les ingrédients ambigus et l’étiquette." : "This assessment applies only to the readable ingredient list. It does not certify the whole product; verify ambiguous ingredients and the package label."}
          </p>
        </section>
      )}

      {result.image_mode === "plate" && (
        <section className="overflow-hidden rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-500/[0.08] via-card to-fuchsia-500/[0.04] p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600"><Utensils className="h-5 w-5" /></span>
            <div>
              <h3 className="font-black text-foreground">{lang === "ar" ? "عدسة الطبق VIP" : lang === "fr" ? "Lentille du plat VIP" : "VIP Meal Lens"}</h3>
              <p className="text-xs text-muted-foreground">{lang === "ar" ? "الأطعمة المرئية في الصورة" : lang === "fr" ? "Aliments visibles sur la photo" : "Foods visible in the photo"}</p>
            </div>
          </div>
          {(result.meal_components?.length ?? 0) > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {result.meal_components!.map((component, index) => (
                <span key={`${component.name}-${index}`} className="rounded-full border border-violet-500/20 bg-background/70 px-3 py-2 text-xs font-semibold text-foreground">
                  {component.name}{component.visibility === "uncertain" ? " · ?" : ""}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              {lang === "ar" ? "لم أتمكن من تحديد عناصر الطعام بثقة من هذه الصورة. جرّب صورة أوضح." : lang === "fr" ? "Impossible d’identifier clairement les aliments sur cette photo. Essayez une image plus nette." : "The foods could not be identified confidently from this image. Try a clearer photo."}
            </p>
          )}
          {result.summary && <p className="mt-3 text-sm leading-7 text-muted-foreground">{result.summary}</p>}
          <p className="mt-3 rounded-xl bg-amber-500/[0.07] p-3 text-xs leading-6 text-muted-foreground">
            {lang === "ar" ? "تنبيه: الصورة لا تكشف الزيوت والصلصات والمكونات المخفية أو طريقة ذبح اللحوم؛ لذلك لا تصدر هذه العدسة حكمًا حلالًا أو حرامًا للطبق." : lang === "fr" ? "Attention : une photo ne révèle pas les huiles, sauces, ingrédients cachés ni la méthode d’abattage. Cette fonction ne rend donc pas de verdict halal/haram." : "A photo cannot reveal oils, sauces, hidden ingredients, or slaughter method. This feature does not issue a halal/haram verdict for the meal."}
          </p>
        </section>
      )}

      {/* Product verification and ingredient visual tools do not apply to a meal-only photo. */}
      {result.image_mode !== "plate" && (
        <>
          <VerificationPanel result={result} lang={lang} onRecheck={onRecheck} rechecking={rechecking} />
          <IngredientRadarPanel result={result} />
          {imagePreview.startsWith("data:image/") && (
            <IngredientPhotoHighlights image={imagePreview} result={result} />
          )}
        </>
      )}

      {/* Harmful */}
      {result.harmful_ingredients.length > 0 && (
        <div className="animate-fade-up" style={{ animationDelay: "0.1s" }}>
          <div className="flex items-center gap-2 mb-3">
            <ShieldAlert className="w-5 h-5 text-harmful" />
            <h3 className="font-bold text-base text-harmful">{t("harmfulTitle")} ({result.harmful_ingredients.length})</h3>
          </div>
          <div className="space-y-3">
            {result.harmful_ingredients.map((ing, i) => (
              <IngredientCard key={i} ingredient={ing} type="harmful" t={t} lang={lang} />
            ))}
          </div>
        </div>
      )}

{/* Suspicious */}
      {result.suspicious_ingredients.length > 0 && (
        <div className="animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <div className="flex items-center gap-2 mb-3">
            <ShieldQuestion className="w-5 h-5 text-suspicious" />
            <h3 className="font-bold text-base text-suspicious">{t("suspiciousTitle")} ({result.suspicious_ingredients.length})</h3>
          </div>
          <div className="space-y-3">
            {result.suspicious_ingredients.map((ing, i) => (
              <IngredientCard key={i} ingredient={ing} type="suspicious" t={t} lang={lang} />
            ))}
          </div>
        </div>
      )}

      {/* Safe */}
      {result.safe_ingredients.length > 0 && (
        <div className="animate-fade-up" style={{ animationDelay: "0.3s" }}>
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-safe" />
            <h3 className="font-bold text-base text-safe">{t("safeTitle")} ({result.safe_ingredients.length})</h3>
          </div>
          <div className="space-y-3">
            {result.safe_ingredients.map((ing, i) => (
              <IngredientCard key={i} ingredient={ing} type="safe" t={t} lang={lang} />
            ))}
          </div>
        </div>
      )}

      {/* Health warnings */}
      {result.health_warnings && result.health_warnings.length > 0 && (
        <div className="animate-fade-up rounded-2xl bg-harmful/5 border border-harmful/20 p-5" style={{ animationDelay: "0.35s" }}>
          <div className="flex items-center gap-2 mb-3">
            <Heart className="w-5 h-5 text-harmful" />
            <h3 className="font-bold text-base text-harmful">{t("healthWarnings")}</h3>
          </div>
          <ul className="space-y-2">
            {result.health_warnings.map((w, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2 leading-relaxed">
                <span className="text-harmful mt-1">•</span>{w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Marketing notes */}
      {result.marketing_notes && result.marketing_notes.length > 0 && (
        <div className="animate-fade-up rounded-2xl bg-suspicious/5 border border-suspicious/20 p-5" style={{ animationDelay: "0.4s" }}>
          <h3 className="font-bold text-base text-suspicious mb-3">{t("marketingNotes")}</h3>
          <ul className="space-y-2">
            {result.marketing_notes.map((note, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2 leading-relaxed">
                <span className="text-suspicious mt-1">•</span>{note}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Alternatives */}
      {result.alternatives && result.alternatives.length > 0 && (
        <div className="animate-fade-up rounded-2xl bg-safe/5 border border-safe/20 p-5" style={{ animationDelay: "0.45s" }}>
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-5 h-5 text-safe" />
            <h3 className="font-bold text-base text-safe">{t("alternatives")}</h3>
          </div>
          <ul className="space-y-2">
            {result.alternatives.map((alt, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2 leading-relaxed">
                <span className="text-safe mt-1">•</span>{alt}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Ad bottom */}
{/* Disclaimer */}
      <div className="animate-fade-up rounded-xl bg-muted/50 border p-4 text-center" style={{ animationDelay: "0.5s" }}>
        <div className="flex items-center justify-center gap-2 mb-1">
          <Info className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">{t("disclaimer")}</span>
        </div>
      </div>

      {/* Share */}
      <ShareResults result={result} />

      {/* Reset button */}
      <button
        onClick={onReset}
        className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-secondary text-secondary-foreground font-bold text-base transition-all hover:bg-secondary/80 active:scale-[0.98] shadow-lg"
      >
        <RotateCcw className="w-5 h-5" />
        {t("analyzeAnother")}
      </button>
    </div>
  );
};

export default AnalysisResults;
