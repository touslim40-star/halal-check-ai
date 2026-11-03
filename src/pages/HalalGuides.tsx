import { Helmet } from "react-helmet-async";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, ExternalLink, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

type L = "ar" | "fr" | "en";
type Guide = {
  slug: string;
  chain: string;
  checked: string;
  verdict: Record<L, string>;
  title: Record<L, string>;
  summary: Record<L, string>;
  sections: { h: Record<L, string>; p: Record<L, string> }[];
  sources: { label: string; url: string }[];
};

const BASE = "https://halal-check-insight.lovable.app";

export const GUIDES: Guide[] = [
  {
    slug: "raising-canes",
    chain: "Raising Cane's",
    checked: "2026-11-03",
    verdict: {
      ar: "غير موثّق كحلال في الولايات المتحدة",
      fr: "Non certifié halal aux États-Unis",
      en: "Not verified halal in the US",
    },
    title: {
      ar: "هل مطعم Raising Cane's حلال؟ كل ما تحتاج معرفته",
      fr: "Raising Cane's est-il halal ? Tout ce qu'il faut savoir",
      en: "Is Raising Cane's Halal? Everything You Need to Know",
    },
    summary: {
      ar: "لم نجد أي شهادة حلال أو تصريح رسمي من Raising Cane's لفروعه في الولايات المتحدة. فروعه في الخليج (الكويت، السعودية، الإمارات، البحرين، قطر) تُدار من شركة Alshaya بقائمة متوافقة مع الحلال حسب المصادر أدناه.",
      fr: "Nous n'avons trouvé aucun certificat halal ni déclaration officielle de Raising Cane's pour ses restaurants aux États-Unis. Ses restaurants du Golfe (Koweït, Arabie saoudite, EAU, Bahreïn, Qatar), gérés par Alshaya, proposeraient un menu conforme halal selon les sources ci-dessous.",
      en: "We found no halal certificate or official statement from Raising Cane's for its US restaurants. Its Gulf locations (Kuwait, Saudi Arabia, UAE, Bahrain, Qatar), run by Alshaya, are reported to use a halal-compliant menu according to the sources below.",
    },
    sections: [
      {
        h: { ar: "مصدر الدجاج", fr: "Origine du poulet", en: "Chicken source" },
        p: {
          ar: "صفحة الأسئلة الشائعة الرسمية للسلسلة لا تذكر الحلال. هيئة HMS الأمريكية تصنّفه «غير موثّق» لأنها لم تفحص سلسلة التوريد. بعض الموظفين أكّدوا شفهيًا الحلال في فرع واحد، وهذا ليس دليلًا كافيًا.",
          fr: "La FAQ officielle de la chaîne ne mentionne pas le halal. L'organisme américain HMS le classe « non vérifié », faute d'inspection de la chaîne d'approvisionnement. Une confirmation orale du personnel d'un seul restaurant n'est pas une preuve suffisante.",
          en: "The chain's official FAQ does not mention halal. US certifier HMS lists it as \"Not Verified\" because it has not inspected the supply chain. Verbal confirmation from staff at a single location is not reliable evidence.",
        },
      },
      {
        h: { ar: "التلوث المتبادل", fr: "Contamination croisée", en: "Cross-contamination" },
        p: {
          ar: "حتى لو كان الدجاج نفسه حلالًا، يجب السؤال عن الزيت والمقالي المشتركة وأي منتجات أخرى في المطبخ. اسأل الفرع مباشرة واطلب رؤية الشهادة.",
          fr: "Même si le poulet était halal, renseignez-vous sur l'huile, les friteuses partagées et les autres produits en cuisine. Demandez directement au restaurant et exigez de voir le certificat.",
          en: "Even if the chicken itself were halal, ask about the oil, shared fryers and other products in the kitchen. Ask the location directly and request to see a certificate.",
        },
      },
      {
        h: { ar: "ماذا تفعل؟", fr: "Que faire ?", en: "What to do" },
        p: {
          ar: "خارج دول الخليج، اعتبره مشبوهًا حتى ترى شهادة حلال سارية من جهة معروفة للفرع نفسه.",
          fr: "Hors du Golfe, considérez-le comme douteux tant que vous n'avez pas vu un certificat halal valide d'un organisme reconnu pour ce restaurant précis.",
          en: "Outside the Gulf, treat it as doubtful until you see a valid halal certificate from a recognised body for that specific location.",
        },
      },
    ],
    sources: [
      { label: "Raising Cane's — FAQ", url: "https://www.raisingcanes.com/faq/" },
      { label: "HMS Halal Guide", url: "https://hmsusa.org/halal-guide/is-raising-canes-halal" },
      { label: "The Halalist", url: "https://halal.ist/is-raising-canes-halal/" },
      { label: "Muzzmi", url: "https://muzzmi.com/halal/raising-canes" },
    ],
  },
];

const T = {
  hub: { ar: "أدلة الحلال لمطاعم الوجبات السريعة", fr: "Guides halal des fast-foods", en: "Halal Fast Food Guides" },
  hubDesc: {
    ar: "هل سلسلتك المفضلة حلال؟ نتحقق من الشهادات والمصادر الرسمية والتلوث المتبادل.",
    fr: "Votre chaîne préférée est-elle halal ? Nous vérifions certificats, sources officielles et contamination croisée.",
    en: "Is your favourite chain halal? We check certificates, official sources and cross-contamination.",
  },
  checked: { ar: "تاريخ التحقق", fr: "Vérifié le", en: "Checked on" },
  sources: { ar: "المصادر", fr: "Sources", en: "Sources" },
  disclaimer: {
    ar: "هذه معلومات من مصادر منشورة وليست فتوى. قد يختلف الوضع من فرع لآخر وقد يتغير.",
    fr: "Informations issues de sources publiées, pas une fatwa. La situation peut varier selon le restaurant et évoluer.",
    en: "Information from published sources, not a religious ruling. Status can differ by location and may change.",
  },
  read: { ar: "اقرأ الدليل", fr: "Lire le guide", en: "Read the guide" },
};

const HalalGuides = () => {
  const { lang: rawLang } = useLanguage();
  const lang = (["ar", "fr", "en"].includes(rawLang) ? rawLang : "en") as L;
  const { slug } = useParams();
  const guide = slug ? GUIDES.find((g) => g.slug === slug) : undefined;

  if (guide) {
    const url = `${BASE}/halal-guides/${guide.slug}`;
    return (
      <main className="max-w-2xl mx-auto px-4 py-6 pb-28" dir={lang === "ar" ? "rtl" : "ltr"}>
        <Helmet>
          <title>{guide.title[lang]} | HalalCheck AI</title>
          <meta name="description" content={guide.summary[lang].slice(0, 155)} />
          <link rel="canonical" href={url} />
          <meta property="og:title" content={guide.title[lang]} />
          <meta property="og:url" content={url} />
          <script type="application/ld+json">
            {JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: guide.title[lang], dateModified: guide.checked, author: { "@type": "Organization", name: "HalalCheck AI" } })}
          </script>
        </Helmet>
        <Link to="/halal-guides" className="text-xs text-primary">← {T.hub[lang]}</Link>
        <h1 className="text-2xl font-bold text-foreground mt-2">{guide.title[lang]}</h1>
        <p className="text-xs text-muted-foreground mt-1">{T.checked[lang]}: {guide.checked}</p>
        <div className="mt-4 rounded-xl border border-warning/40 bg-warning/10 p-4">
          <p className="font-bold text-foreground flex items-center gap-2"><ShieldAlert className="w-5 h-5" />{guide.verdict[lang]}</p>
          <p className="text-sm text-foreground mt-2">{guide.summary[lang]}</p>
        </div>
        {guide.sections.map((s) => (
          <section key={s.h.en} className="mt-6">
            <h2 className="text-lg font-bold text-foreground">{s.h[lang]}</h2>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{s.p[lang]}</p>
          </section>
        ))}
        <section className="mt-6">
          <h2 className="text-lg font-bold text-foreground">{T.sources[lang]}</h2>
          <ul className="mt-2 space-y-1">
            {guide.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary inline-flex items-center gap-1">{s.label}<ExternalLink className="w-3 h-3" /></a>
              </li>
            ))}
          </ul>
        </section>
        <p className="text-xs text-muted-foreground mt-6">{T.disclaimer[lang]}</p>
      </main>
    );
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-6 pb-28" dir={lang === "ar" ? "rtl" : "ltr"}>
      <Helmet>
        <title>{T.hub[lang]} | HalalCheck AI</title>
        <meta name="description" content={T.hubDesc[lang]} />
        <link rel="canonical" href={`${BASE}/halal-guides`} />
      </Helmet>
      <h1 className="text-2xl font-bold text-foreground">{T.hub[lang]}</h1>
      <p className="text-sm text-muted-foreground mt-1">{T.hubDesc[lang]}</p>
      <div className="mt-5 space-y-3">
        {GUIDES.map((g) => (
          <Link key={g.slug} to={`/halal-guides/${g.slug}`} className="block rounded-xl border border-border bg-card p-4 hover:border-primary transition-colors">
            <h2 className="font-bold text-foreground">{g.title[lang]}</h2>
            <p className="text-xs text-warning mt-1">{g.verdict[lang]}</p>
            <span className="text-xs text-primary mt-2 inline-flex items-center gap-1">{T.read[lang]}<span className="sr-only">: {g.chain}</span> <ArrowRight className="w-3 h-3" /></span>
          </Link>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-6">{T.disclaimer[lang]}</p>
    </main>
  );
};

export default HalalGuides;
