import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Compass, Clock, BookOpen, Moon, Sun, Bed, Plane, Utensils, Sparkles } from "lucide-react";

type Prayers = { Fajr: string; Dhuhr: string; Asr: string; Maghrib: string; Isha: string };

// Religious content stays in Arabic (original scripture)
const AZKAR = {
  morning: [
    "أَصْبَحْنا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لا إِلَهَ إِلاَّ اللَّهُ وَحْدَهُ لا شَرِيكَ لَهُ.",
    "اللَّهُمَّ بِكَ أَصْبَحْنا، وَبِكَ أَمْسَيْنا، وَبِكَ نَحْيا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ.",
    "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ (×100).",
    "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ (×3).",
  ],
  evening: [
    "أَمْسَيْنا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ.",
    "اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَكَ.",
    "حَسْبِيَ اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ عَلَيْهِ تَوَكَّلْتُ (×7).",
  ],
  sleep: ["بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا.", "اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ."],
  travel: ["سُبْحَانَ الَّذِي سَخَّرَ لَنا هَذا وَما كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنا لَمُنْقَلِبُونَ."],
  food: ["بِسْمِ اللَّهِ وَعَلَى بَرَكَةِ اللَّهِ.", "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ."],
};

const HADITH_OF_DAY = [
  "إنما الأعمال بالنيات، وإنما لكل امرئ ما نوى. — رواه البخاري ومسلم",
  "من حسن إسلام المرء تركه ما لا يعنيه. — رواه الترمذي",
  "المسلم من سلم المسلمون من لسانه ويده. — رواه البخاري",
  "الدين النصيحة. — رواه مسلم",
  "لا يؤمن أحدكم حتى يحب لأخيه ما يحب لنفسه. — متفق عليه",
];

const DUA_OF_DAY = [
  "رَبَّنا آتِنا فِي الدُّنْيا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنا عَذابَ النَّارِ.",
  "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى.",
  "اللَّهُمَّ اغْفِرْ لِي ذَنْبِي كُلَّهُ، دِقَّهُ وَجِلَّهُ، وَأَوَّلَهُ وَآخِرَهُ.",
];

const IslamicServices = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const dir = isAr ? "rtl" : "ltr";

  const T = {
    title: isAr ? "الخدمات الإسلامية" : isFr ? "Services islamiques" : "Islamic Services",
    heading: isAr ? "🕌 الخدمات الإسلامية" : isFr ? "🕌 Services islamiques" : "🕌 Islamic Services",
    prayerTimes: isAr ? "مواقيت الصلاة" : isFr ? "Horaires de prière" : "Prayer Times",
    allowLoc: isAr ? "يرجى السماح بالوصول إلى الموقع..." : isFr ? "Veuillez autoriser la localisation..." : "Please allow location access...",
    qibla: isAr ? "اتجاه القبلة" : isFr ? "Direction de la Qibla" : "Qibla Direction",
    qiblaAt: (d: number) => isAr ? <>القبلة على بُعد <span className="font-bold text-primary">{d}°</span> من الشمال</> : isFr ? <>Qibla à <span className="font-bold text-primary">{d}°</span> du nord</> : <>Qibla is <span className="font-bold text-primary">{d}°</span> from north</>,
    qiblaLocMsg: isAr ? "يرجى السماح بالموقع لتحديد القبلة" : isFr ? "Autorisez la localisation pour déterminer la Qibla" : "Allow location to find the Qibla",
    duaOfDay: isAr ? "دعاء اليوم" : isFr ? "Invocation du jour" : "Dua of the Day",
    hadithOfDay: isAr ? "حديث اليوم" : isFr ? "Hadith du jour" : "Hadith of the Day",
    azkar: isAr ? "الأذكار" : isFr ? "Azkar" : "Azkar",
  };

  const prayerNames: Record<string, string> = isAr
    ? { Fajr: "الفجر", Dhuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" }
    : isFr
    ? { Fajr: "Fajr", Dhuhr: "Dhuhr", Asr: "Asr", Maghrib: "Maghrib", Isha: "Isha" }
    : { Fajr: "Fajr", Dhuhr: "Dhuhr", Asr: "Asr", Maghrib: "Maghrib", Isha: "Isha" };

  const tabs = [
    { id: "morning", label: isAr ? "أذكار الصباح" : isFr ? "Matin" : "Morning", icon: Sun },
    { id: "evening", label: isAr ? "أذكار المساء" : isFr ? "Soir" : "Evening", icon: Moon },
    { id: "sleep", label: isAr ? "أذكار النوم" : isFr ? "Sommeil" : "Sleep", icon: Bed },
    { id: "travel", label: isAr ? "أذكار السفر" : isFr ? "Voyage" : "Travel", icon: Plane },
    { id: "food", label: isAr ? "أذكار الأكل" : isFr ? "Repas" : "Food", icon: Utensils },
  ] as const;

  const [prayers, setPrayers] = useState<Prayers | null>(null);
  const [city, setCity] = useState<string>("");
  const [qibla, setQibla] = useState<number | null>(null);
  const [heading, setHeading] = useState<number>(0);
  const [tab, setTab] = useState<"morning" | "evening" | "sleep" | "travel" | "food">("morning");
  const [hijri, setHijri] = useState<string>("");

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      try {
        const r = await fetch(`https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=2`);
        const j = await r.json();
        const t = j.data.timings;
        setPrayers({ Fajr: t.Fajr, Dhuhr: t.Dhuhr, Asr: t.Asr, Maghrib: t.Maghrib, Isha: t.Isha });
        const monthName = isAr ? j.data.date.hijri.month.ar : j.data.date.hijri.month.en;
        setHijri(`${j.data.date.hijri.day} ${monthName} ${j.data.date.hijri.year}${isAr ? "هـ" : " AH"}`);
        const q = await fetch(`https://api.aladhan.com/v1/qibla/${latitude}/${longitude}`);
        const qj = await q.json();
        setQibla(qj.data.direction);
        setCity(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
      } catch {}
    });

    const onOri = (e: DeviceOrientationEvent) => {
      const a = (e as any).webkitCompassHeading ?? (e.alpha != null ? 360 - e.alpha : 0);
      setHeading(a);
    };
    window.addEventListener("deviceorientation", onOri);
    return () => window.removeEventListener("deviceorientation", onOri);
  }, [isAr]);

  const today = new Date().getDate();
  const hadith = HADITH_OF_DAY[today % HADITH_OF_DAY.length];
  const dua = DUA_OF_DAY[today % DUA_OF_DAY.length];
  const qiblaRotation = qibla != null ? qibla - heading : 0;

  return (
    <div className="min-h-screen pb-24" dir={dir}>
      <Helmet><title>{T.title} | HalalCheck AI</title></Helmet>
      <AppHeader />
      <main className="container max-w-lg p-4 space-y-4">
        <h1 className="text-2xl font-bold">{T.heading}</h1>

        <Card className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <Clock className="w-5 h-5" />
            <h2 className="font-bold">{T.prayerTimes}</h2>
          </div>
          {hijri && <p className="text-sm text-muted-foreground">{hijri} — {city}</p>}
          {prayers ? (
            <div className="grid grid-cols-5 gap-2 text-center">
              {Object.entries(prayers).map(([n, t]) => (
                <div key={n} className="bg-secondary rounded-lg p-2">
                  <div className="text-[11px] text-muted-foreground">{prayerNames[n]}</div>
                  <div className="font-bold text-sm">{t.split(" ")[0]}</div>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-muted-foreground">{T.allowLoc}</p>}
        </Card>

        <Card className="p-4 space-y-3 text-center">
          <div className="flex items-center justify-center gap-2 text-primary">
            <Compass className="w-5 h-5" />
            <h2 className="font-bold">{T.qibla}</h2>
          </div>
          <div className="relative w-40 h-40 mx-auto rounded-full border-4 border-primary/30 flex items-center justify-center">
            <div className="absolute top-1 text-xs">N</div>
            <Compass className="w-20 h-20 text-primary transition-transform" style={{ transform: `rotate(${qiblaRotation}deg)` }} />
          </div>
          {qibla != null ? (
            <p className="text-sm">{T.qiblaAt(Math.round(qibla))}</p>
          ) : <p className="text-sm text-muted-foreground">{T.qiblaLocMsg}</p>}
        </Card>

        <Card className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="w-5 h-5" />
            <h2 className="font-bold">{T.duaOfDay}</h2>
          </div>
          <p className="text-base leading-loose bg-secondary p-3 rounded-lg" dir="rtl">{dua}</p>
        </Card>

        <Card className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <BookOpen className="w-5 h-5" />
            <h2 className="font-bold">{T.hadithOfDay}</h2>
          </div>
          <p className="text-base leading-loose bg-secondary p-3 rounded-lg" dir="rtl">{hadith}</p>
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="font-bold text-primary">{T.azkar}</h2>
          <div className="flex flex-wrap gap-2">
            {tabs.map((tb) => (
              <Button key={tb.id} size="sm" variant={tab === tb.id ? "default" : "outline"} onClick={() => setTab(tb.id)}>
                <tb.icon className="w-4 h-4 ms-1" />{tb.label}
              </Button>
            ))}
          </div>
          <ul className="space-y-2">
            {AZKAR[tab].map((z, i) => (
              <li key={i} className="bg-secondary p-3 rounded-lg leading-loose text-sm" dir="rtl">{z}</li>
            ))}
          </ul>
        </Card>
      </main>
    </div>
  );
};

export default IslamicServices;
