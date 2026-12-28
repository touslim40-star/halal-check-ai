import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { Camera, Database, Info, Search, Wifi, WifiOff } from "lucide-react";

type Entry = {
  code: string;
  aliases: string[];
  title: { ar: string; fr: string; en: string };
  detail: { ar: string; fr: string; en: string };
};

const LOCAL_REFERENCE: Entry[] = [
  {
    code: "E120",
    aliases: ["e120", "carmine", "cochineal", "كارمين", "قرمز", "كوشينيل"],
    title: { ar: "E120 — كارمين", fr: "E120 — Carmin", en: "E120 — Carmine" },
    detail: {
      ar: "صبغة ذات مصدر حشري. تختلف معايير قبولها؛ راجع جهة الاعتماد التي تتبعها.",
      fr: "Colorant d’origine insecte. Les critères d’acceptation varient selon les organismes.",
      en: "An insect-derived colour. Acceptance criteria vary between certifying authorities.",
    },
  },
  {
    code: "E441",
    aliases: ["e441", "gelatin", "gelatine", "جيلاتين", "جلاتين"],
    title: { ar: "E441 — جيلاتين", fr: "E441 — Gélatine", en: "E441 — Gelatin" },
    detail: {
      ar: "مصدر الجيلاتين قد يكون بقرياً أو سمكياً أو خنزيرياً. يلزم التحقق من المصدر والتذكية والشهادة.",
      fr: "La gélatine peut être bovine, porcine ou issue de poisson. Vérifiez l’origine et la certification.",
      en: "Gelatin may be bovine, porcine, or fish-derived. Verify the source and certification.",
    },
  },
  {
    code: "E471",
    aliases: ["e471", "mono and diglycerides", "monoglycerides", "أحادي وثنائي الغليسريد"],
    title: { ar: "E471 — مستحلب", fr: "E471 — Émulsifiant", en: "E471 — Emulsifier" },
    detail: {
      ar: "قد يكون مصدره نباتياً أو حيوانياً. اطلب تصريحاً واضحاً بمصدر المادة من الشركة.",
      fr: "Peut être d’origine végétale ou animale. Demandez une confirmation au fabricant.",
      en: "May be plant- or animal-derived. Ask the manufacturer to confirm the source.",
    },
  },
  {
    code: "E472",
    aliases: ["e472", "esters of mono", "استرات الأحماض الدهنية"],
    title: { ar: "E472 — إسترات الأحماض الدهنية", fr: "E472 — Esters d’acides gras", en: "E472 — Fatty-acid esters" },
    detail: {
      ar: "قد يختلف مصدر الأحماض الدهنية. يلزم تأكيد المصدر من المنتج أو الشركة.",
      fr: "L’origine des acides gras peut varier. Vérifiez auprès du fabricant.",
      en: "The fatty-acid source can vary. Confirm it with the manufacturer.",
    },
  },
  {
    code: "E542",
    aliases: ["e542", "bone phosphate", "فوسفات العظام"],
    title: { ar: "E542 — فوسفات العظام", fr: "E542 — Phosphate d’os", en: "E542 — Bone phosphate" },
    detail: {
      ar: "مادة مشتقة من العظام؛ يلزم معرفة مصدر العظام وطريقة المعالجة والشهادة.",
      fr: "Dérivé d’os : l’origine et la certification doivent être vérifiées.",
      en: "Bone-derived; the bone source and certification need to be checked.",
    },
  },
  {
    code: "E904",
    aliases: ["e904", "shellac", "شيلاك", "اللك"],
    title: { ar: "E904 — شيلاك", fr: "E904 — Gomme-laque", en: "E904 — Shellac" },
    detail: {
      ar: "مادة راتنجية ذات أصل حشري؛ راجع معيار الجهة الشرعية أو شهادة المنتج.",
      fr: "Résine d’origine liée aux insectes ; consultez le référentiel de certification.",
      en: "An insect-related resin; check the relevant certification standard.",
    },
  },
  {
    code: "E322",
    aliases: ["e322", "lecithin", "ليسيثين"],
    title: { ar: "E322 — ليسيثين", fr: "E322 — Lécithine", en: "E322 — Lecithin" },
    detail: {
      ar: "قد يكون من الصويا أو دوار الشمس أو البيض أو مصادر أخرى. تحقق من المصدر عند عدم توضيحه.",
      fr: "Peut provenir du soja, du tournesol, de l’œuf ou d’autres sources. Vérifiez l’origine.",
      en: "May come from soy, sunflower, egg, or other sources. Check when the source is unspecified.",
    },
  },
  {
    code: "E491",
    aliases: ["e491", "sorbitan monostearate", "سوربيتان مونوستيارات"],
    title: { ar: "E491 — سوربيتان مونوستيارات", fr: "E491 — Monostéarate de sorbitane", en: "E491 — Sorbitan monostearate" },
    detail: {
      ar: "قد تختلف المادة الدهنية المستخدمة في التصنيع. لا يمكن تحديد المصدر من الرمز وحده؛ تحقق من الشركة أو شهادة موثوقة.",
      fr: "La source des matières grasses peut varier. Le code seul ne permet pas de la déterminer ; vérifiez auprès du fabricant.",
      en: "The fatty-acid source can vary. The code alone does not identify it; confirm with the manufacturer or a trusted certificate.",
    },
  },
  {
    code: "E631",
    aliases: ["e631", "disodium inosinate", "inosinate disodique", "إينوزينات ثنائي الصوديوم"],
    title: { ar: "E631 — إينوزينات ثنائي الصوديوم", fr: "E631 — Inosinate disodique", en: "E631 — Disodium inosinate" },
    detail: {
      ar: "قد يُنتج بالتخمير أو من مصادر حيوانية بحسب طريقة التصنيع. اطلب توضيح المصدر.",
      fr: "Peut être obtenu par fermentation ou à partir de sources animales selon le procédé. Vérifiez l’origine.",
      en: "It may be produced by fermentation or from animal sources depending on the process. Verify its origin.",
    },
  },
  {
    code: "E635",
    aliases: ["e635", "disodium ribonucleotides", "ribonucleotides disodiques", "ريبونوكليوتيدات ثنائي الصوديوم"],
    title: { ar: "E635 — ريبونوكليوتيدات", fr: "E635 — Ribonucléotides disodiques", en: "E635 — Disodium ribonucleotides" },
    detail: {
      ar: "قد تختلف طريقة الإنتاج والمصادر. لا تصدر حكماً من الرمز وحده؛ تحقق من المورد.",
      fr: "Le procédé et les sources peuvent varier. Le code seul ne suffit pas pour conclure.",
      en: "Production methods and sources can vary. The code alone is not enough to determine status.",
    },
  },
  {
    code: "E920",
    aliases: ["e920", "l-cysteine", "cysteine", "سيستئين", "ل-سيستئين"],
    title: { ar: "E920 — إل-سيستئين", fr: "E920 — L-cystéine", en: "E920 — L-cysteine" },
    detail: {
      ar: "قد تختلف مصادر وطرق إنتاج السيستئين. يلزم تأكيد المصدر وطريقة التصنيع من الشركة.",
      fr: "Les sources et procédés de production peuvent varier. Demandez une confirmation au fabricant.",
      en: "Cysteine sources and production methods can vary. Confirm the source and process with the manufacturer.",
    },
  },
  {
    code: "E210",
    aliases: ["e210", "benzoic acid", "acide benzoique", "حمض البنزويك"],
    title: { ar: "E210 — حمض البنزويك", fr: "E210 — Acide benzoïque", en: "E210 — Benzoic acid" },
    detail: {
      ar: "مادة حافظة. هذا الرمز وحده لا يثبت شهادة المنتج أو حكمه الشرعي؛ راجع بقية المكونات ومصدر المنتج.",
      fr: "Conservateur. Ce code ne prouve pas à lui seul la certification ni le statut halal du produit.",
      en: "A preservative. This code alone does not establish product certification or halal status.",
    },
  },
  {
    code: "E211",
    aliases: ["e211", "sodium benzoate", "benzoate de sodium", "بنزوات الصوديوم"],
    title: { ar: "E211 — بنزوات الصوديوم", fr: "E211 — Benzoate de sodium", en: "E211 — Sodium benzoate" },
    detail: {
      ar: "مادة حافظة. لا يمكن استنتاج شهادة الحلال أو سلامة المنتج من هذا الرمز وحده.",
      fr: "Conservateur. Ce code seul ne permet pas de conclure sur la certification halal ou la sécurité du produit.",
      en: "A preservative. This code alone cannot establish halal certification or overall product safety.",
    },
  },
  {
    code: "E422",
    aliases: ["e422", "glycerol", "glycerin", "غليسرول", "غليسرين"],
    title: { ar: "E422 — غليسرول", fr: "E422 — Glycérol", en: "E422 — Glycerol" },
    detail: {
      ar: "قد يكون نباتياً أو حيوانياً أو صناعياً. يلزم تصريح بالمصدر.",
      fr: "Peut être végétal, animal ou synthétique. L’origine doit être confirmée.",
      en: "May be plant-derived, animal-derived, or synthetic. Confirm the source.",
    },
  },
];

const copy = {
  ar: {
    title: "مرجع المكونات دون إنترنت",
    intro: "ابحث في مرجع محلي للإضافات الشائعة. يبقى النص على جهازك ولا يُرسل إلى الخادم.",
    online: "متصل — المرجع المحلي جاهز أيضاً",
    offline: "دون إنترنت — المرجع المحلي يعمل",
    placeholder: "الصق قائمة المكونات هنا، مثال: ماء، سكر، E471، E441...",
    button: "افحص المرجع المحلي",
    hint: "قاعدة محدودة وليست فحصاً بالذكاء الاصطناعي أو حكماً شرعياً.",
    none: "لم نعثر على تطابق في قاعدة البيانات المحلية المحدودة. هذا لا يعني أن المنتج حلال أو آمن؛ تحقق من بقية المكونات.",
    found: "المواد التي تحتاج إلى مراجعة",
    empty: "أدخل المكونات أولاً.",
    footer: "للفحص الكامل ومصادر المنتجات يلزم الاتصال بالإنترنت.",
  },
  fr: {
    title: "Référence des ingrédients hors ligne",
    intro: "Recherchez des additifs courants dans une base locale. Le texte reste sur votre appareil.",
    online: "En ligne — la référence locale est aussi prête",
    offline: "Hors ligne — la référence locale fonctionne",
    placeholder: "Collez la liste des ingrédients ici : eau, sucre, E471, E441...",
    button: "Vérifier la base locale",
    hint: "Base limitée : ce n’est ni une analyse IA ni un avis religieux.",
    none: "Aucune correspondance dans cette petite base. Cela ne prouve pas que le produit est halal ou sûr.",
    found: "Éléments à vérifier",
    empty: "Saisissez d’abord les ingrédients.",
    footer: "Une analyse complète et les sources produits nécessitent Internet.",
  },
  en: {
    title: "Offline ingredient reference",
    intro: "Search a local reference of common additives. Your text stays on this device.",
    online: "Online — local reference is ready too",
    offline: "Offline — local reference is working",
    placeholder: "Paste ingredients here, e.g. water, sugar, E471, E441...",
    button: "Check local reference",
    hint: "Limited reference only — not an AI scan or a religious ruling.",
    none: "No match in this limited local database. This does not prove the product is halal or safe.",
    found: "Items that need review",
    empty: "Enter ingredients first.",
    footer: "Full analysis and product sources require an internet connection.",
  },
};

export default function OfflineModePack() {
  const { lang } = useLanguage();
  const language = lang === "fr" || lang === "en" ? lang : "ar";
  const c = copy[language];
  const [online, setOnline] = useState(() => typeof navigator === "undefined" || navigator.onLine);
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const matches = useMemo(() => {
    if (!searched || !query.trim()) return [];
    const normalized = query.normalize("NFKC").toLocaleLowerCase().replace(/[\u064B-\u065F\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي");
    return LOCAL_REFERENCE.filter((entry) =>
      entry.aliases.some((alias) => {
        const term = alias.normalize("NFKC").toLocaleLowerCase().replace(/[\u064B-\u065F\u0670]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي");
        if (/^e\d+$/i.test(term)) return new RegExp(`(^|[^a-z0-9])${term}(?=$|[^a-z0-9])`, "i").test(normalized);
        return normalized.includes(term);
      }) || new RegExp(`(^|[^a-z0-9])${entry.code}(?=$|[^a-z0-9])`, "i").test(normalized),
    );
  }, [query, searched]);

  const handleSearch = () => {
    if (!query.trim()) return;
    setSearched(true);
  };

  return (
    <Card id="offline-reference" className="my-5 overflow-hidden border border-primary/20 bg-card/90 p-4 shadow-lg shadow-primary/5 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Database className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-black text-foreground">{c.title}</h2>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">{c.intro}</p>
        </div>
      </div>

      <div className={`mt-4 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${online ? "bg-primary/10 text-primary" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>
        {online ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
        {online ? c.online : c.offline}
      </div>

      <form
        className="mt-4 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          handleSearch();
        }}
      >
        <Textarea
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSearched(false);
          }}
          placeholder={c.placeholder}
          className="min-h-24 resize-y bg-background text-sm leading-6"
          aria-label={c.placeholder}
        />
        <Button type="submit" disabled={!query.trim()} className="w-full gap-2 sm:w-auto">
          <Search className="h-4 w-4" />
          {c.button}
        </Button>
      </form>

      {searched && (
        <div className="mt-4 space-y-3" aria-live="polite">
          {matches.length === 0 ? (
            <div className="flex gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-xs leading-6 text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              {c.none}
            </div>
          ) : (
            <>
              <p className="text-xs font-bold text-foreground">{c.found}</p>
              {matches.map((entry) => (
                <div key={entry.code} className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
                  <p className="text-sm font-bold text-foreground">{entry.title[language]}</p>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">{entry.detail[language]}</p>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      <p className="mt-3 text-[11px] leading-5 text-muted-foreground">{c.hint}</p>
      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{c.footer}</p>
      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{language === "ar" ? "هذا مرجع محلي مجاني يعمل دون اتصال. أدخل النص أو رموز E يدوياً؛ لا يوجد OCR أو تحليل ذكاء اصطناعي محلي." : language === "fr" ? "Cette référence locale gratuite fonctionne hors ligne. Saisissez le texte ou les codes E ; aucun OCR ni IA locale." : "This free local reference works offline. Enter ingredient text or E-codes manually; no offline OCR or AI analysis is performed."}</p>

    </Card>
  );
}
