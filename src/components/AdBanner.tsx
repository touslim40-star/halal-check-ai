import { Link } from "react-router-dom";
import { Sparkles, Compass, Store, Handshake } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePremium } from "@/hooks/usePremium";

interface AdBannerProps {
  slot?: string;
  className?: string;
  size?: "small" | "medium" | "large";
}

interface IslamicAdItem {
  id: string;
  href: string;
  external?: boolean;
  icon: "services" | "directory" | "premium" | "sponsor";
  badge: { ar: string; fr: string; en: string };
  title: { ar: string; fr: string; en: string };
  desc: { ar: string; fr: string; en: string };
  cta: { ar: string; fr: string; en: string };
}

const ISLAMIC_ADS: IslamicAdItem[] = [
  {
    id: "islamic-services",
    href: "/خدمات-إسلامية",
    icon: "services",
    badge: { ar: "محتوى إسلامي", fr: "Contenu islamique", en: "Islamic Content" },
    title: {
      ar: "مواقيت الصلاة والقبلة والأذكار اليومية",
      fr: "Horaires de prière, Qibla et Adhkar",
      en: "Prayer Times, Qibla & Daily Adhkar",
    },
    desc: {
      ar: "خدمات إسلامية يومية مجانية في مكان واحد.",
      fr: "Des services islamiques gratuits au quotidien.",
      en: "Free daily Islamic tools in one place.",
    },
    cta: { ar: "افتح الآن", fr: "Ouvrir", en: "Open now" },
  },
  {
    id: "halal-directory",
    href: "/دليل-الحلال-حولك",
    icon: "directory",
    badge: { ar: "دليل موثوق", fr: "Guide halal", en: "Halal Guide" },
    title: {
      ar: "اكتشف المطاعم والمتاجر الحلال القريبة منك",
      fr: "Découvrez les restaurants et commerces halal",
      en: "Discover Halal Restaurants & Shops Nearby",
    },
    desc: {
      ar: "دليل يساعدك على اختيار أماكن موثوقة بسهولة.",
      fr: "Un guide pour choisir des lieux fiables.",
      en: "A guide to find trusted halal places easily.",
    },
    cta: { ar: "تصفّح الدليل", fr: "Explorer", en: "Explore" },
  },
  {
    id: "sponsor-here",
    href: "/اتصل-بنا",
    icon: "sponsor",
    badge: { ar: "إعلان حلال", fr: "Sponsor halal", en: "Halal Sponsor" },
    title: {
      ar: "أعلن لمنتجك أو متجرك الحلال هنا",
      fr: "Faites connaître votre marque halal ici",
      en: "Promote Your Trusted Halal Brand Here",
    },
    desc: {
      ar: "نقبل فقط الإعلانات الإسلامية والموثوقة المتوافقة مع قيمنا.",
      fr: "Uniquement des publicités halal et fiables.",
      en: "We only accept trusted, halal-compliant ads.",
    },
    cta: { ar: "تواصل معنا", fr: "Nous contacter", en: "Contact us" },
  },
  {
    id: "premium-upgrade",
    href: "/الاشتراك",
    icon: "premium",
    badge: { ar: "بدون إعلانات", fr: "Sans publicité", en: "Ad-free" },
    title: {
      ar: "فحوصات غير محدودة وتجربة بدون أي إعلانات",
      fr: "Analyses illimitées et zéro publicité",
      en: "Unlimited Scans & Zero Ads",
    },
    desc: {
      ar: "ادعم استمرار المنصة الإسلامية واستمتع بكل المزايا.",
      fr: "Soutenez la plateforme et débloquez tout.",
      en: "Support the platform and unlock all features.",
    },
    cta: { ar: "اعرف المزيد", fr: "En savoir plus", en: "Learn more" },
  },
];

const SLOT_INDEX: Record<string, number> = {
  "home-top": 0,
  "home-mid": 1,
  "home-bottom": 2,
  "results-mid": 3,
  "results-bottom": 2,
  "blog-top": 1,
  "article-top": 0,
};

function renderIcon(icon: IslamicAdItem["icon"]) {
  const cls = "h-5 w-5 text-primary shrink-0";
  if (icon === "services") return <Compass className={cls} />;
  if (icon === "directory") return <Store className={cls} />;
  if (icon === "sponsor") return <Handshake className={cls} />;
  return <Sparkles className={cls} />;
}

const AdBanner = ({ slot = "home-top", className = "", size = "medium" }: AdBannerProps) => {
  const { lang } = useLanguage();
  const { isPremium, loading } = usePremium();

  if (loading || isPremium) return null;

  const idx = SLOT_INDEX[slot] ?? 0;
  const item = ISLAMIC_ADS[idx % ISLAMIC_ADS.length];
  const pad = size === "small" ? "p-3" : size === "large" ? "p-5" : "p-4";

  const card = (
    <div
      className={`group rounded-2xl border border-primary/20 bg-card/80 ${pad} shadow-sm transition-colors hover:border-primary/40 hover:bg-card ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="rounded-xl bg-primary/10 p-2.5 shrink-0">
            {renderIcon(item.icon)}
          </div>
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary mb-1">
              {item.badge[lang]}
            </span>
            <h3 className="text-sm font-semibold text-foreground leading-snug">
              {item.title[lang]}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              {item.desc[lang]}
            </p>
          </div>
        </div>
        <span className="shrink-0 self-center rounded-xl bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity group-hover:opacity-90">
          {item.cta[lang]}
        </span>
      </div>
    </div>
  );

  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer sponsored" className="block">
        {card}
      </a>
    );
  }

  return (
    <Link to={item.href} className="block">
      {card}
    </Link>
  );
};

export default AdBanner;
