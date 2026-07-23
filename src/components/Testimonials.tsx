import { Star, Quote } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const Testimonials = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";

  const title = isAr
    ? "ماذا يقول المستخدمون"
    : isFr
    ? "Ce que disent nos utilisateurs"
    : "What users are saying";

  const items = isAr
    ? [
        { n: "أحمد ك.", r: "متسوّق", q: "غيّر طريقة تسوّقي — أفحص أي منتج في ثانيتين وأنا أمام الرف.", a: "🧔🏻" },
        { n: "فاطمة أ.", r: "مسافرة", q: "أستعمله في كل بلد أزوره. تحليل المكوّنات دقيق جدًا وباللغة العربية.", a: "🧕🏻" },
        { n: "عمر س.", r: "أب لعائلة", q: "أطفالي صاروا يفحصون الحلويات بأنفسهم قبل ما يشتروها. رائع!", a: "👨🏽" },
      ]
    : isFr
    ? [
        { n: "Ahmed K.", r: "Consommateur", q: "Change ma façon de faire les courses — je vérifie tout en 2 secondes.", a: "🧔🏻" },
        { n: "Fatima A.", r: "Voyageuse", q: "Je l'utilise dans chaque pays. L'analyse des ingrédients est très précise.", a: "🧕🏻" },
        { n: "Omar S.", r: "Père de famille", q: "Mes enfants vérifient eux-mêmes les bonbons avant d'acheter. Parfait !", a: "👨🏽" },
      ]
    : [
        { n: "Ahmed K.", r: "Shopper", q: "Changed how I shop — I verify any product in 2 seconds at the shelf.", a: "🧔🏻" },
        { n: "Fatima A.", r: "Traveler", q: "I use it in every country I visit. The ingredient analysis is spot on.", a: "🧕🏻" },
        { n: "Omar S.", r: "Family man", q: "My kids now check sweets themselves before buying. Amazing!", a: "👨🏽" },
      ];

  const rating = isAr ? "٤٫٩ / ٥ من آلاف المستخدمين" : isFr ? "4,9 / 5 par des milliers d'utilisateurs" : "4.9 / 5 by thousands of users";

  return (
    <section className="mt-8">
      <div className="text-center mb-4">
        <h2 className="text-xl font-extrabold text-foreground">{title}</h2>
        <div className="flex items-center justify-center gap-1 mt-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground mt-1">{rating}</p>
      </div>

      <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 scrollbar-none">
        {items.map((it, i) => (
          <article
            key={i}
            className="snap-center shrink-0 w-[85%] rounded-2xl border border-border/60 bg-gradient-to-br from-card to-card/60 backdrop-blur p-4 shadow-md relative overflow-hidden animate-fade-in"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <Quote className="absolute top-2 end-2 w-8 h-8 text-primary/10" />
            <div className="flex items-center gap-2 mb-2">
              {Array.from({ length: 5 }).map((_, s) => (
                <Star key={s} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <p className="text-sm text-foreground leading-relaxed">"{it.q}"</p>
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border/40">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-emerald-500/20 flex items-center justify-center text-xl">
                {it.a}
              </div>
              <div>
                <div className="text-sm font-bold text-foreground">{it.n}</div>
                <div className="text-[11px] text-muted-foreground">{it.r}</div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
