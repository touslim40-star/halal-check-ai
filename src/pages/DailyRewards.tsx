import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Gift, Target, Sparkles, Calendar, Share2, Award } from "lucide-react";
import { toast } from "sonner";

const DailyRewards = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const dir = isAr ? "rtl" : "ltr";

  const T = {
    title: isAr ? "المكافآت والتحديات" : isFr ? "Récompenses et défis" : "Rewards & Challenges",
    yourPoints: isAr ? "نقاطك" : isFr ? "Vos points" : "Your Points",
    level: isAr ? "المستوى" : isFr ? "Niveau" : "Level",
    streak: isAr ? "يوم متتالي" : isFr ? "jours d'affilée" : "day streak",
    dailyLogin: (n: number) => isAr ? `🎁 تسجيل دخول يومي +5 (متتالي: ${n} يوم)` : isFr ? `🎁 Connexion quotidienne +5 (série : ${n} jours)` : `🎁 Daily check-in +5 (streak: ${n} days)`,
    wheelTitle: isAr ? "عجلة الحظ اليومية" : isFr ? "Roue de la chance quotidienne" : "Daily Luck Wheel",
    wheelUsed: isAr ? "استخدمت العجلة اليوم! عد غداً 🎲" : isFr ? "Roue déjà utilisée aujourd'hui ! Revenez demain 🎲" : "Wheel already used today! Come back tomorrow 🎲",
    spinning: isAr ? "جاري الدوران..." : isFr ? "En rotation..." : "Spinning...",
    spin: isAr ? "دوّر العجلة 🎲" : isFr ? "Tourner la roue 🎲" : "Spin the wheel 🎲",
    won: (label: string) => isAr ? `🎉 ربحت: ${label}` : isFr ? `🎉 Gagné : ${label}` : `🎉 You won: ${label}`,
    challenges: isAr ? "التحديات اليومية" : isFr ? "Défis quotidiens" : "Daily Challenges",
    done: isAr ? "✅ تم" : isFr ? "✅ Fait" : "✅ Done",
    doIt: isAr ? "إنجاز" : isFr ? "Faire" : "Complete",
    challengeDone: (r: number) => isAr ? `✅ تم إنجاز التحدي +${r}` : isFr ? `✅ Défi accompli +${r}` : `✅ Challenge complete +${r}`,
    points: isAr ? "نقطة" : isFr ? "points" : "points",
    quiz: isAr ? "مسابقة معرفية" : isFr ? "Quiz" : "Quiz",
    correct: isAr ? "🎓 إجابة صحيحة +15" : isFr ? "🎓 Bonne réponse +15" : "🎓 Correct answer +15",
    wrong: isAr ? "❌ إجابة خاطئة، حاول التالي" : isFr ? "❌ Mauvaise réponse, essayez la suivante" : "❌ Wrong answer, try the next one",
    achievements: isAr ? "الإنجازات" : isFr ? "Succès" : "Achievements",
    firstScan: isAr ? "🥇 أول فحص" : isFr ? "🥇 Premier scan" : "🥇 First scan",
    hundred: isAr ? "🏆 100 منتج" : isFr ? "🏆 100 produits" : "🏆 100 products",
    fiveHundred: isAr ? "💎 500 منتج" : isFr ? "💎 500 produits" : "💎 500 products",
    sevenDays: isAr ? "🔥 7 أيام متتالية" : isFr ? "🔥 7 jours d'affilée" : "🔥 7-day streak",
    invite: isAr ? "ادعُ صديقاً واربح +20 نقطة" : isFr ? "Invitez un ami et gagnez +20" : "Invite a friend, earn +20",
    thanks: isAr ? "🎁 شكراً للمشاركة +20" : isFr ? "🎁 Merci pour le partage +20" : "🎁 Thanks for sharing +20",
  };

  const WHEEL_PRIZES = [
    { label: isAr ? "+10 نقطة" : "+10 pts", points: 10, color: "#2da866" },
    { label: isAr ? "+5 نقاط" : "+5 pts", points: 5, color: "#f5a623" },
    { label: isAr ? "+50 نقطة" : "+50 pts", points: 50, color: "#3b82f6" },
    { label: isAr ? "شارة نادرة 🏅" : isFr ? "Badge rare 🏅" : "Rare badge 🏅", points: 25, color: "#a855f7" },
    { label: isAr ? "+20 نقطة" : "+20 pts", points: 20, color: "#ef4444" },
    { label: isAr ? "+100 نقطة 🎉" : "+100 pts 🎉", points: 100, color: "#22c55e" },
  ];

  const CHALLENGES = [
    { id: 1, title: isAr ? "افحص 3 منتجات اليوم" : isFr ? "Scannez 3 produits aujourd'hui" : "Scan 3 products today", reward: 30 },
    { id: 2, title: isAr ? "أضف منتجاً جديداً للمجتمع" : isFr ? "Ajoutez un produit à la communauté" : "Add a product to the community", reward: 50 },
    { id: 3, title: isAr ? "شارك التطبيق مع صديق" : isFr ? "Partagez l'app avec un ami" : "Share the app with a friend", reward: 40 },
    { id: 4, title: isAr ? "تعلم 5 مكونات جديدة" : isFr ? "Apprenez 5 nouveaux ingrédients" : "Learn 5 new ingredients", reward: 25 },
  ];

  const QUIZ = isAr ? [
    { q: "ماذا يعني الرمز E120؟", choices: ["لون من حشرات", "ملح طبيعي", "سكر مكرر"], correct: 0 },
    { q: "هل الجيلاتين دائماً حلال؟", choices: ["نعم", "لا، يعتمد على المصدر", "فقط في الحلويات"], correct: 1 },
    { q: "E471 يُصنّع غالباً من؟", choices: ["زيوت نباتية أو حيوانية", "بكتيريا", "معادن"], correct: 0 },
  ] : isFr ? [
    { q: "Que signifie E120 ?", choices: ["Colorant d'insectes", "Sel naturel", "Sucre raffiné"], correct: 0 },
    { q: "La gélatine est-elle toujours halal ?", choices: ["Oui", "Non, dépend de la source", "Uniquement en pâtisserie"], correct: 1 },
    { q: "E471 est souvent fabriqué à partir de ?", choices: ["Huiles végétales ou animales", "Bactéries", "Minéraux"], correct: 0 },
  ] : [
    { q: "What does E120 mean?", choices: ["Insect-based coloring", "Natural salt", "Refined sugar"], correct: 0 },
    { q: "Is gelatin always halal?", choices: ["Yes", "No, depends on the source", "Only in sweets"], correct: 1 },
    { q: "E471 is usually made from?", choices: ["Vegetable or animal oils", "Bacteria", "Minerals"], correct: 0 },
  ];

  const levelNames = isAr
    ? ["مبتدئ", "باحث", "خبير مكونات", "مفتش حلال", "سفير الحلال", "أسطورة الحلال"]
    : isFr
    ? ["Débutant", "Chercheur", "Expert", "Inspecteur halal", "Ambassadeur", "Légende"]
    : ["Beginner", "Researcher", "Ingredient Expert", "Halal Inspector", "Ambassador", "Legend"];

  const [points, setPoints] = useState(() => +(localStorage.getItem("dr_points") || 0));
  const [streak, setStreak] = useState(() => +(localStorage.getItem("dr_streak") || 0));
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [done, setDone] = useState<string[]>(() => JSON.parse(localStorage.getItem("dr_done") || "[]"));

  useEffect(() => {
    const last = localStorage.getItem("dr_last");
    const today = new Date().toDateString();
    if (last !== today) {
      const ns = last && new Date(last).getTime() > Date.now() - 86400000 * 2 ? streak + 1 : 1;
      setStreak(ns);
      localStorage.setItem("dr_streak", String(ns));
      localStorage.setItem("dr_last", today);
      addPoints(5, T.dailyLogin(ns));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addPoints = (n: number, msg?: string) => {
    setPoints((p) => { const np = p + n; localStorage.setItem("dr_points", String(np)); return np; });
    if (msg) toast.success(msg);
  };

  const spin = () => {
    if (spinning) return;
    const lastSpin = localStorage.getItem("dr_spin");
    if (lastSpin === new Date().toDateString()) return toast.error(T.wheelUsed);
    setSpinning(true);
    const n = WHEEL_PRIZES.length;
    const slice = 360 / n;
    const idx = Math.floor(Math.random() * n);
    const targetAngle = 360 - (idx * slice + slice / 2);
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetAngle - currentMod + 360) % 360;
    const newRot = rotation + 360 * 6 + delta;
    setRotation(newRot);
    try { navigator.vibrate?.([50, 30, 50]); } catch {}
    setTimeout(() => {
      setSpinning(false);
      try { navigator.vibrate?.(200); } catch {}
      addPoints(WHEEL_PRIZES[idx].points, T.won(WHEEL_PRIZES[idx].label));
      localStorage.setItem("dr_spin", new Date().toDateString());
    }, 3600);
  };

  const completeChallenge = (id: number, reward: number) => {
    if (done.includes(`c${id}`)) return;
    const nd = [...done, `c${id}`];
    setDone(nd);
    localStorage.setItem("dr_done", JSON.stringify(nd));
    addPoints(reward, T.challengeDone(reward));
  };

  const answer = (i: number) => {
    if (i === QUIZ[quizIdx].correct) addPoints(15, T.correct);
    else toast.error(T.wrong);
    setQuizIdx((q) => (q + 1) % QUIZ.length);
  };

  const level = Math.floor(points / 100);

  return (
    <div className="min-h-screen pb-24" dir={dir}>
      <Helmet><title>{T.title} | HalalCheck AI</title></Helmet>
      <AppHeader />
      <main className="container max-w-lg p-4 space-y-4">
        <Card className="p-4 bg-gradient-to-br from-primary to-primary/70 text-primary-foreground">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">{T.yourPoints}</p>
              <p className="text-3xl font-bold">{points}</p>
              <p className="text-xs mt-1">{T.level}: {levelNames[Math.min(level, levelNames.length - 1)]}</p>
            </div>
            <div className="text-center">
              <Calendar className="w-8 h-8 mx-auto" />
              <p className="text-xs mt-1">{streak} {T.streak} 🔥</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 text-center space-y-3">
          <h2 className="font-bold flex items-center justify-center gap-2"><Gift className="w-5 h-5 text-primary" />{T.wheelTitle}</h2>
          <div className="relative w-56 h-56 mx-auto">
            <div
              className="w-full h-full rounded-full border-4 border-primary transition-transform duration-[3500ms] ease-out overflow-hidden"
              style={{ transform: `rotate(${rotation}deg)`, background: `conic-gradient(${WHEEL_PRIZES.map((p, i) => `${p.color} ${(i / WHEEL_PRIZES.length) * 360}deg ${((i + 1) / WHEEL_PRIZES.length) * 360}deg`).join(",")})` }}
            >
              {WHEEL_PRIZES.map((p, i) => (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2 text-white text-[10px] font-bold whitespace-nowrap"
                  style={{ transform: `rotate(${(i + 0.5) * (360 / WHEEL_PRIZES.length)}deg) translateY(-85px)` }}
                >{p.label}</div>
              ))}
            </div>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 w-0 h-0 border-l-8 border-r-8 border-t-[16px] border-l-transparent border-r-transparent border-t-destructive" />
          </div>
          <Button onClick={spin} disabled={spinning} className="w-full">{spinning ? T.spinning : T.spin}</Button>
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Target className="w-5 h-5 text-primary" />{T.challenges}</h2>
          {CHALLENGES.map((c) => {
            const isDone = done.includes(`c${c.id}`);
            return (
              <div key={c.id} className="flex items-center justify-between bg-secondary p-3 rounded-lg">
                <div>
                  <p className="font-medium text-sm">{c.title}</p>
                  <p className="text-xs text-primary">+{c.reward} {T.points}</p>
                </div>
                <Button size="sm" disabled={isDone} onClick={() => completeChallenge(c.id, c.reward)}>
                  {isDone ? T.done : T.doIt}
                </Button>
              </div>
            );
          })}
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" />{T.quiz}</h2>
          <p className="font-medium">{QUIZ[quizIdx].q}</p>
          <div className="space-y-2">
            {QUIZ[quizIdx].choices.map((ch, i) => (
              <Button key={i} variant="outline" className="w-full justify-start" onClick={() => answer(i)}>{ch}</Button>
            ))}
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <h2 className="font-bold flex items-center gap-2"><Award className="w-5 h-5 text-primary" />{T.achievements}</h2>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            <li className={`p-2 rounded-lg ${points >= 10 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>{T.firstScan}</li>
            <li className={`p-2 rounded-lg ${points >= 100 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>{T.hundred}</li>
            <li className={`p-2 rounded-lg ${points >= 500 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>{T.fiveHundred}</li>
            <li className={`p-2 rounded-lg ${streak >= 7 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>{T.sevenDays}</li>
          </ul>
        </Card>

        <Button variant="outline" className="w-full" onClick={() => { navigator.share?.({ title: "HalalCheck AI", url: location.origin }); addPoints(20, T.thanks); }}>
          <Share2 className="w-4 h-4 ms-2" />{T.invite}
        </Button>
      </main>
    </div>
  );
};

export default DailyRewards;
