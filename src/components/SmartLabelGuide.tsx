import { useState } from "react";
import { Camera, CheckCircle2, ChevronDown, ClipboardCheck, Info, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const content = {
  ar: {
    title: "دليل الفحص الذكي قبل الشراء",
    subtitle: "4 خطوات تساعدك على قراءة الملصق بدقة قبل اتخاذ القرار.",
    steps: [
      ["صوّر قائمة المكونات كاملة", "اجعل النص واضحاً، مع إظهار بداية القائمة ونهايتها."],
      ["تحقق من اسم المنتج والشركة", "الاسم التجاري وحده لا يثبت حالة المنتج."],
      ["انتبه للمكونات ذات المصدر المتغير", "مثل بعض أنواع الجيلاتين والمستحلبات والمنكهات؛ قد تحتاج إلى سؤال الشركة."],
      ["راجع الدليل قبل الحكم", "النتيجة الآلية إرشادية وليست شهادة حلال أو فتوى."],
    ],
    note: "نصيحة: إذا كانت الصورة غير واضحة، أعد تصويرها بدلاً من الاعتماد على تخمين الذكاء الاصطناعي.",
    action: "تمت مراجعة الخطوات",
    done: "أحسنت! أنت جاهز لفحص أكثر دقة.",
  },
  fr: {
    title: "Guide intelligent avant l’achat",
    subtitle: "4 étapes pour lire l’étiquette plus précisément.",
    steps: [
      ["Photographiez toute la liste", "Gardez le texte net et montrez le début et la fin."],
      ["Vérifiez le produit et la marque", "Le nom commercial ne prouve pas à lui seul le statut halal."],
      ["Repérez les ingrédients d’origine variable", "Gélatine, émulsifiants et arômes peuvent nécessiter une vérification."],
      ["Examinez les preuves", "L’analyse automatique est indicative, pas une certification ni une fatwa."],
    ],
    note: "Conseil : si la photo est floue, reprenez-la plutôt que de vous fier à une supposition de l’IA.",
    action: "J’ai consulté les étapes",
    done: "Parfait ! Vous êtes prêt pour une analyse plus précise.",
  },
  en: {
    title: "Smart pre-purchase check",
    subtitle: "Four steps to help you read a product label carefully.",
    steps: [
      ["Capture the full ingredient list", "Keep the text sharp and include the beginning and end."],
      ["Check the product and brand", "A brand name alone does not prove halal status."],
      ["Look for ingredients with variable sources", "Gelatin, emulsifiers and flavourings may need manufacturer confirmation."],
      ["Review the evidence before deciding", "Automated analysis is guidance, not halal certification or a religious ruling."],
    ],
    note: "Tip: retake a blurry photo instead of relying on an AI guess.",
    action: "I reviewed the steps",
    done: "Great! You are ready for a more careful scan.",
  },
};

export default function SmartLabelGuide() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState<number[]>([]);
  const c = content[lang] ?? content.en;
  const toggle = (index: number) => setChecked(current =>
    current.includes(index) ? current.filter(item => item !== index) : [...current, index]
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 shadow-sm" dir={lang === "ar" ? "rtl" : "ltr"}>
      <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open}
        className="flex w-full items-center gap-3 p-4 text-start">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><ClipboardCheck className="h-5 w-5" /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black text-foreground">{c.title}</span>
          <span className="mt-1 block text-xs leading-5 text-muted-foreground">{c.subtitle}</span>
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="space-y-3 border-t border-border/70 p-4">
        {c.steps.map(([title, detail], index) => {
          const active = checked.includes(index);
          return <button type="button" key={title} onClick={() => toggle(index)}
            className={`flex w-full items-start gap-3 rounded-xl border p-3 text-start transition ${active ? "border-primary/40 bg-primary/5" : "border-border bg-background/60"}`}>
            <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {active ? <CheckCircle2 className="h-4 w-4" /> : <span className="text-xs font-bold">{index + 1}</span>}
            </span>
            <span className="flex-1"><span className="block text-sm font-bold">{title}</span><span className="mt-1 block text-xs leading-5 text-muted-foreground">{detail}</span></span>
          </button>;
        })}
        <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-5 text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />{c.note}
        </div>
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-primary">{checked.length}/4</span>
          <button type="button" onClick={() => setChecked(checked.length === 4 ? [] : [0,1,2,3])}
            className="rounded-lg bg-primary px-3 py-2 font-bold text-primary-foreground">{c.action}</button>
        </div>
        {checked.length === 4 && <p className="flex items-center gap-2 text-xs font-semibold text-primary"><ShieldCheck className="h-4 w-4" />{c.done}</p>}
      </div>}
    </section>
  );
}
