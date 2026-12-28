import { BadgeCheck, SearchCheck, Scale, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

const TrustSignals = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";

  const copy = isAr
    ? {
        eyebrow: "شفافية قبل كل شيء",
        title: "كيف نعرض نتيجة الفحص؟",
        intro: "هدفنا مساعدتك على فهم الملصق، لا إصدار شهادة حلال رسمية أو استبدال رأي جهة اعتماد موثوقة.",
        items: [
          { icon: SearchCheck, title: "نوضح سبب النتيجة", body: "نربط الملاحظات بالمكوّنات والمعلومات المتاحة بدل الاكتفاء بلون أو حكم مختصر." },
          { icon: Scale, title: "نفرّق بين المؤكد والمجهول", body: "قد يعتمد حكم بعض المكوّنات على مصدرها أو طريقة تصنيعها؛ لذلك نُظهر الحاجة إلى التحقق عند نقص الدليل." },
          { icon: ShieldAlert, title: "لا نعدك بيقين غير موجود", body: "الباركود أو تحليل الصورة قد لا يكشف كل التفاصيل. راجع العبوة الأصلية والجهة المختصة عند الحاجة." },
        ],
        link: "اقرأ إخلاء المسؤولية",
      }
    : isFr
    ? {
        eyebrow: "La transparence avant tout",
        title: "Comment présenter le résultat ?",
        intro: "Notre objectif est d’aider à comprendre l’étiquette, pas de délivrer une certification halal officielle ni de remplacer un organisme compétent.",
        items: [
          { icon: SearchCheck, title: "Expliquer les raisons", body: "Les observations sont reliées aux ingrédients et aux informations disponibles, pas seulement à une couleur." },
          { icon: Scale, title: "Distinguer le connu de l’incertain", body: "Certains ingrédients dépendent de leur origine ou de leur fabrication. En cas de preuve insuffisante, une vérification est signalée." },
          { icon: ShieldAlert, title: "Ne pas promettre une certitude artificielle", body: "Un code-barres ou une photo ne révèle pas toujours tous les détails. Vérifiez l’emballage et les organismes compétents." },
        ],
        link: "Lire l’avertissement",
      }
    : {
        eyebrow: "Transparency first",
        title: "How do we present a scan result?",
        intro: "The goal is to help explain a label—not to issue official halal certification or replace a qualified certifying body.",
        items: [
          { icon: SearchCheck, title: "Explain the reasoning", body: "Findings are tied to ingredients and available information rather than relying on a color or a one-word verdict." },
          { icon: Scale, title: "Separate evidence from uncertainty", body: "Some ingredients depend on their source or manufacturing process. Missing evidence is flagged for further checking." },
          { icon: ShieldAlert, title: "Avoid false certainty", body: "A barcode or photo may not reveal every detail. Check the original packaging and qualified sources when needed." },
        ],
        link: "Read the disclaimer",
      };

  return (
    <section className="hc-transparency relative mt-10 overflow-hidden rounded-[1.75rem] border border-primary/15 bg-gradient-to-br from-card via-card to-primary/[0.06] p-5 shadow-sm sm:p-7">
      <div aria-hidden="true" className="pointer-events-none absolute -end-16 -top-20 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-[11px] font-extrabold text-primary">
          <BadgeCheck className="h-4 w-4" />
          {copy.eyebrow}
        </div>
        <h2 className="text-xl font-black tracking-tight text-foreground sm:text-2xl">{copy.title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">{copy.intro}</p>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {copy.items.map((item) => (
            <article key={item.title} className="rounded-2xl border border-border/70 bg-background/75 p-4 transition-colors hover:border-primary/30">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-extrabold text-foreground">{item.title}</h3>
              <p className="mt-2 text-xs leading-6 text-muted-foreground">{item.body}</p>
            </article>
          ))}
        </div>
        <Link to="/إخلاء-المسؤولية" className="mt-5 inline-flex min-h-10 items-center rounded-xl border border-primary/25 bg-primary/5 px-4 text-xs font-bold text-primary transition hover:bg-primary/10">
          {copy.link}
          <span aria-hidden="true" className="ms-2">↗</span>
        </Link>
      </div>
    </section>
  );
};

export default TrustSignals;
