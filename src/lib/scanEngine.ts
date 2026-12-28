import { supabase } from "@/integrations/supabase/client";
import type { AnalysisResult } from "@/components/AnalysisResults";
import type { Language } from "@/i18n/translations";

type LegacyMessageLanguage = "ar" | "fr" | "en";
export type Lang = Language;

export interface ScanInput {
  barcode?: string;
  image_base64?: string;
  images_base64?: string[];
  image_mode?: "ingredients" | "plate";
  ingredients_text?: string;
  product_name?: string;
  recheck?: boolean;
  response_language?: string;
}

export type ScanOutcome =
  | { ok: true; result: AnalysisResult }
  | { ok: false; code: string; message: string; hint?: string };

const MESSAGES: Record<string, Record<LegacyMessageLanguage, { message: string; hint?: string }>> = {
  vip_required: {
    ar: { message: "عدسة تحليل طبق الطعام متاحة لمشتركي VIP فقط.", hint: "افتح صفحة الخطط لمعرفة مزايا VIP." },
    fr: { message: "L’analyse visuelle des plats est réservée aux membres VIP.", hint: "Consultez les offres pour découvrir VIP." },
    en: { message: "VIP Meal Lens is available to VIP members only.", hint: "Open the plans page to see VIP benefits." },
  },
  invalid_barcode: {
    ar: { message: "الباركود غير صالح.", hint: "استخدم باركوداً مكوّناً من 8 أو 12 أو 13 أو 14 رقماً." },
    fr: { message: "Code-barres invalide.", hint: "Utilisez un code de 8, 12, 13 ou 14 chiffres." },
    en: { message: "Invalid barcode.", hint: "Use an 8, 12, 13 or 14-digit product barcode." },
  },
  invalid_image: {
    ar: { message: "صيغة الصورة غير مدعومة.", hint: "استخدم صورة JPG أو PNG أو WebP." },
    fr: { message: "Format d’image non pris en charge.", hint: "Utilisez une image JPG, PNG ou WebP." },
    en: { message: "Unsupported image format.", hint: "Use a JPG, PNG or WebP image." },
  },
  ai_timeout: {
    ar: { message: "تأخر محرك التحليل في الاستجابة.", hint: "تحقق من الاتصال ثم أعد المحاولة." },
    fr: { message: "Le moteur d’analyse met trop de temps à répondre.", hint: "Vérifiez votre connexion puis réessayez." },
    en: { message: "The analysis service timed out.", hint: "Check your connection and try again." },
  },
  no_input: {
    ar: { message: "لا يوجد ما يمكن تحليله.", hint: "امسح باركود أو صوّر قائمة المكونات." },
    fr: { message: "Rien à analyser.", hint: "Scannez un code-barres ou photographiez les ingrédients." },
    en: { message: "Nothing to analyze.", hint: "Scan a barcode or photograph the ingredients." },
  },
  product_not_found: {
    ar: { message: "المنتج غير موجود في قواعد البيانات.", hint: "صوّر قائمة المكونات لنحلّلها مباشرة." },
    fr: { message: "Produit introuvable dans les bases de données.", hint: "Photographiez la liste des ingrédients." },
    en: { message: "Product not found in the databases.", hint: "Photograph the ingredients list instead." },
  },
  image_too_large: {
    ar: { message: "الصورة كبيرة جدًا.", hint: "أعد التصوير بجودة أقل أو قرّب على المكونات فقط." },
    fr: { message: "Image trop volumineuse.", hint: "Reprenez la photo en cadrant les ingrédients." },
    en: { message: "Image too large.", hint: "Retake it framing only the ingredients." },
  },
  text_too_long: {
    ar: { message: "النص طويل جدًا.", hint: "أرسل قائمة المكونات فقط." },
    fr: { message: "Texte trop long.", hint: "Envoyez uniquement la liste des ingrédients." },
    en: { message: "Text too long.", hint: "Send only the ingredients list." },
  },
  image_unreadable: {
    ar: { message: "الصورة غير واضحة.", hint: "ثبّت الهاتف، أضف إضاءة، وقرّب على قائمة المكونات." },
    fr: { message: "Photo illisible.", hint: "Stabilisez, éclairez et rapprochez-vous des ingrédients." },
    en: { message: "The photo is unreadable.", hint: "Hold steady, add light, and get closer to the ingredients." },
  },
  offline: {
    ar: { message: "لا يوجد اتصال بالإنترنت.", hint: "تحقق من الشبكة ثم اضغط إعادة التحقق." },
    fr: { message: "Pas de connexion Internet.", hint: "Vérifiez le réseau puis relancez la vérification." },
    en: { message: "No internet connection.", hint: "Check your network then tap re-verify." },
  },
  rate_limited: {
    ar: { message: "عدد الطلبات كبير حاليًا.", hint: "أعد المحاولة بعد قليل." },
    fr: { message: "Trop de requêtes.", hint: "Réessayez dans un instant." },
    en: { message: "Too many requests.", hint: "Try again shortly." },
  },
  credits_exhausted: {
    ar: { message: "رصيد التحليل انتهى.", hint: "يرجى إضافة رصيد للاستمرار." },
    fr: { message: "Crédits d'analyse épuisés.", hint: "Ajoutez des crédits pour continuer." },
    en: { message: "Analysis credits exhausted.", hint: "Add credits to continue." },
  },
  quota_exceeded: {
    ar: { message: "انتهت فحوصاتك المجانية لليوم (3).", hint: "اشترك في Premium لفحوصات غير محدودة." },
    fr: { message: "Vos 3 analyses gratuites du jour sont épuisées.", hint: "Passez Premium pour des analyses illimitées." },
    en: { message: "You've used your 3 free scans for today.", hint: "Go Premium for unlimited scans." },
  },
  unauthorized: {
    ar: { message: "يجب تسجيل الدخول لإجراء الفحص.", hint: "أنشئ حسابًا مجانيًا في ثوانٍ." },
    fr: { message: "Connexion requise pour analyser.", hint: "Créez un compte gratuit en quelques secondes." },
    en: { message: "Sign in required to scan.", hint: "Create a free account in seconds." },
  },
  scan_timeout: {
    ar: { message: "الفحص استغرق وقتًا طويلًا.", hint: "جرّب صورة أوضح للمكونات أو تحقق من اتصالك ثم أعد المحاولة." },
    fr: { message: "L’analyse a pris trop de temps.", hint: "Essayez une photo plus nette ou vérifiez votre connexion." },
    en: { message: "The scan took too long.", hint: "Try a clearer ingredient photo or check your connection." },
  },
  cancelled: {
    ar: { message: "تم إلغاء الفحص." },
    fr: { message: "Analyse annulée." },
    en: { message: "Scan cancelled." },
  },
  ai_failed: {
    ar: { message: "تعذّر إكمال التحليل.", hint: "اضغط إعادة التحقق." },
    fr: { message: "Analyse non aboutie.", hint: "Appuyez sur re-vérifier." },
    en: { message: "The analysis did not complete.", hint: "Tap re-verify." },
  },
};

export function scanErrorText(code: string, lang: Lang) {
  const entry = MESSAGES[code] || MESSAGES.ai_failed;
  const messageLanguage: LegacyMessageLanguage = lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  return entry[messageLanguage] || entry.en || entry.ar;
}

/**
 * Runs the full pipeline: Camera/Barcode → Multi-source lookup → AI + OCR →
 * Verification → Confidence → Result. Source gathering happens in parallel server-side.
 */
export const SCAN_TIMEOUT_MS = 60_000;

export async function runScan(input: ScanInput, lang: Lang, signal?: AbortSignal, responseLanguage: string = lang): Promise<ScanOutcome> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { ok: false, code: "offline", ...scanErrorText("offline", lang) };
  }

  const controller = new AbortController();
  let timedOut = false;
  const abort = () => controller.abort();
  if (signal?.aborted) return { ok: false, code: "cancelled", ...scanErrorText("cancelled", lang) };
  signal?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, SCAN_TIMEOUT_MS);
  let response: { data: (AnalysisResult & { error_code?: string }) | null; error: Error | null };
  try {
    response = await supabase.functions.invoke<AnalysisResult & { error_code?: string }>("scan-verify", { body: { ...input, response_language: responseLanguage }, signal: controller.signal });
  } catch {
    const code = timedOut ? "scan_timeout" : signal?.aborted ? "cancelled" : "ai_failed";
    return { ok: false, code, ...scanErrorText(code, lang) };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
  if (controller.signal.aborted) {
    const code = timedOut ? "scan_timeout" : "cancelled";
    return { ok: false, code, ...scanErrorText(code, lang) };
  }
  const { data, error } = response;

  if (error) {
    let code = "ai_failed";
    const ctx: any = (error as any).context;
    try {
      const body = ctx && typeof ctx.json === "function" ? await ctx.json() : null;
      if (body?.error_code) code = body.error_code;
      else if (ctx?.status === 401) code = "unauthorized";
    } catch {
      if (ctx?.status === 401) code = "unauthorized";
    }
    return { ok: false, code, ...scanErrorText(code, lang) };
  }

  if (data?.error_code) {
    return { ok: false, code: data.error_code, ...scanErrorText(data.error_code, lang) };
  }

  return { ok: true, result: data as AnalysisResult };
}
