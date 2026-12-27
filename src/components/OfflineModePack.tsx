import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { usePremium } from "@/hooks/usePremium";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { Camera, Crown, Database, Info, Lock, Search, Wifi, WifiOff } from "lucide-react";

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
    intro: "ابحث في قاعدة محلية صغيرة عن بعض الإضافات الشائعة. تعمل هذه الأداة داخل جهازك ولا ترسل النص إلى الخادم.",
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
    intro: "Recherchez quelques additifs courants dans une petite base locale. Le texte reste sur votre appareil.",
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
    intro: "Search a small local reference for selected common additives. Your text stays on this device.",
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
  const { isPremium, loading: premiumLoading } = usePremium();
  const [photo, setPhoto] = useState<string>("");
  const [photoName, setPhotoName] = useState("");
  const [checks, setChecks] = useState([false, false, false]);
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
    const normalized = query.toLocaleLowerCase();
    return LOCAL_REFERENCE.filter((entry) =>
      entry.aliases.some((alias) => normalized.includes(alias.toLocaleLowerCase())) ||
      normalized.includes(entry.code.toLocaleLowerCase()),
    );
  }, [query, searched]);

  const handleSearch = () => {
    if (!query.trim() || !photo || checks.some((value) => !value)) return;
    setSearched(true);
  };

  return (
    <Card className="my-5 overflow-hidden border border-primary/20 bg-card/90 p-4 shadow-lg shadow-primary/5 sm:p-5">
      {premiumLoading ? (
        <div className="mt-4 rounded-xl bg-muted p-4 text-sm text-muted-foreground">جاري التحقق من اشتراك Premium...</div>
      ) : !isPremium ? (
        <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
          <div className="flex items-center gap-2 font-bold text-foreground"><Lock className="h-4 w-4 text-amber-600" />{language === "ar" ? "وضع عدم الاتصال متاح لكل الاشتراكات المدفوعة" : language === "fr" ? "Le mode hors ligne est réservé aux abonnements payants" : "Offline mode is included with every paid plan"}</div>
          <p className="mt-2 text-xs leading-6 text-muted-foreground">{language === "ar" ? "يلزم التحقق من الاشتراك قبل استعمال المرجع المحلي. إذا لم يستطع التطبيق التحقق من الاشتراك، فلن يفتح الميزة." : language === "fr" ? "L’abonnement doit être vérifié avant l’accès." : "Your subscription must be verified before access."}</p>
          <Link to="/pricing" className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"><Crown className="h-4 w-4" />{language === "ar" ? "عرض الاشتراكات" : language === "fr" ? "Voir les abonnements" : "View paid plans"}</Link>
        </div>
      ) : (
        <>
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

      <div className="mt-4 space-y-3">
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-3">
          <Camera className="h-5 w-5 text-primary" />
          <span className="flex-1 text-xs font-semibold text-foreground">{language === "ar" ? "التقط صورة واضحة لقائمة المكونات (إلزامي)" : language === "fr" ? "Photographiez clairement la liste (obligatoire)" : "Take a clear ingredient-list photo (required)"}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) { event.currentTarget.value = ""; return; }
            const reader = new FileReader();
            reader.onload = () => { setPhoto(String(reader.result || "")); setPhotoName(file.name); setSearched(false); };
            reader.readAsDataURL(file);
          }} />
        </label>
        {photo && <div className="flex items-center gap-3 rounded-xl border bg-background p-2"><img src={photo} alt="Ingredient label preview" className="h-20 w-20 rounded-lg object-cover" /><span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{photoName}</span><button type="button" className="text-xs font-bold text-destructive" onClick={() => { setPhoto(""); setPhotoName(""); setSearched(false); }}>{language === "ar" ? "حذف" : language === "fr" ? "Retirer" : "Remove"}</button></div>}
        <div className="rounded-xl bg-muted/60 p-3">
          <p className="mb-2 text-xs font-bold">{language === "ar" ? "تأكد من دقة الصورة:" : language === "fr" ? "Vérifiez la qualité :" : "Confirm photo quality:"}</p>
          {([language === "ar" ? "كل قائمة المكونات ظاهرة" : language === "fr" ? "Toute la liste est visible" : "The full ingredient list is visible", language === "ar" ? "النص واضح وغير مهتز" : language === "fr" ? "Le texte est net" : "Text is sharp and readable", language === "ar" ? "إضاءة جيدة دون انعكاس" : language === "fr" ? "Bonne lumière, sans reflet" : "Good lighting, no glare"]).map((label, index) => <label key={index} className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={checks[index]} onChange={() => setChecks(old => old.map((value, i) => i === index ? !value : value))} />{label}</label>)}
        </div>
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
        <Button type="submit" disabled={!query.trim() || !photo || checks.some((value) => !value)} className="w-full gap-2 sm:w-auto">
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
      <p className="mt-1 text-[11px] leading-5 text-muted-foreground">{language === "ar" ? "الصورة شرط لتوثيق الملصق فقط؛ البحث الحالي يتم في قاعدة نصية محلية محدودة ولا يستخرج النص من الصورة تلقائياً." : language === "fr" ? "La photo sert uniquement de référence ; la recherche actuelle porte sur le texte saisi et n’effectue pas d’OCR." : "The photo is for reference only; lookup uses the text you enter and does not automatically OCR the image."}</p>
        </>
      )}
    </Card>
  );
}
