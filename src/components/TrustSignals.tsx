import { Shield, Users, ScanLine, Star } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const TrustSignals = () => {
  const { lang } = useLanguage();

  const content = {
    ar: {
      title: "يثق بنا الآلاف",
      stats: [
        { icon: Users, value: "10,000+", label: "مستخدم نشط" },
        { icon: ScanLine, value: "50,000+", label: "منتج تم فحصه" },
        { icon: Shield, value: "200+", label: "مكون في قاعدة البيانات" },
        { icon: Star, value: "4.9/5", label: "تقييم المستخدمين" },
      ],
      testimonials: [
        { name: "أحمد م.", text: "تطبيق رائع! أصبحت أفحص كل منتج قبل شرائه", country: "🇩🇿" },
        { name: "فاطمة ب.", text: "ساعدني كثيراً في اختيار منتجات حلال لعائلتي", country: "🇲🇦" },
        { name: "محمد ك.", text: "سريع ودقيق، أنصح الجميع باستخدامه", country: "🇹🇳" },
      ]
    },
    fr: {
      title: "Des milliers nous font confiance",
      stats: [
        { icon: Users, value: "10,000+", label: "utilisateurs actifs" },
        { icon: ScanLine, value: "50,000+", label: "produits analysés" },
        { icon: Shield, value: "200+", label: "ingrédients en base" },
        { icon: Star, value: "4.9/5", label: "note utilisateurs" },
      ],
      testimonials: [
        { name: "Ahmed M.", text: "Application géniale ! Je vérifie tous mes produits maintenant", country: "🇩🇿" },
        { name: "Fatima B.", text: "M'a beaucoup aidé à choisir des produits halal", country: "🇲🇦" },
        { name: "Mohamed K.", text: "Rapide et précis, je le recommande à tous", country: "🇹🇳" },
      ]
    },
    en: {
      title: "Thousands trust us",
      stats: [
        { icon: Users, value: "10,000+", label: "active users" },
        { icon: ScanLine, value: "50,000+", label: "products scanned" },
        { icon: Shield, value: "200+", label: "ingredients in database" },
        { icon: Star, value: "4.9/5", label: "user rating" },
      ],
      testimonials: [
        { name: "Ahmed M.", text: "Great app! I now check every product before buying", country: "🇩🇿" },
        { name: "Fatima B.", text: "Helped me choose halal products for my family", country: "🇲🇦" },
        { name: "Mohamed K.", text: "Fast and accurate, I recommend it to everyone", country: "🇹🇳" },
      ]
    }
  };

  const c = content[lang as keyof typeof content] ?? content.en;

  return (
    <div className="space-y-4 animate-fade-up" style={{ animationDelay: "0.3s" }}>
      <h2 className="text-lg font-bold text-foreground text-center">{c.title}</h2>
      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {c.stats.map((stat, i) => (
          <div key={i} className="rounded-xl bg-card border p-4 text-center">
            <stat.icon className="w-6 h-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Testimonials */}
      <div className="space-y-3">
        {c.testimonials.map((review, i) => (
          <div key={i} className="rounded-xl bg-card border p-4 flex items-start gap-3">
            <span className="text-2xl">{review.country}</span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm font-bold text-foreground">{review.name}</p>
                <div className="flex">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">"{review.text}"</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrustSignals;
