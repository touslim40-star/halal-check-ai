import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Gift, Trophy, Target, Sparkles, Calendar, Share2, Award } from "lucide-react";
import { toast } from "sonner";

const WHEEL_PRIZES = [
  { label: "+10 نقطة", points: 10, color: "#2da866" },
  { label: "+5 نقاط", points: 5, color: "#f5a623" },
  { label: "+50 نقطة", points: 50, color: "#3b82f6" },
  { label: "شارة نادرة 🏅", points: 25, color: "#a855f7" },
  { label: "+20 نقطة", points: 20, color: "#ef4444" },
  { label: "+100 نقطة 🎉", points: 100, color: "#22c55e" },
];

const CHALLENGES = [
  { id: 1, title: "افحص 3 منتجات اليوم", reward: 30 },
  { id: 2, title: "أضف منتجاً جديداً للمجتمع", reward: 50 },
  { id: 3, title: "شارك التطبيق مع صديق", reward: 40 },
  { id: 4, title: "تعلم 5 مكونات جديدة", reward: 25 },
];

const QUIZ = [
  { q: "ماذا يعني الرمز E120؟", choices: ["لون من حشرات", "ملح طبيعي", "سكر مكرر"], correct: 0 },
  { q: "هل الجيلاتين دائماً حلال؟", choices: ["نعم", "لا، يعتمد على المصدر", "فقط في الحلويات"], correct: 1 },
  { q: "E471 يُصنّع غالباً من؟", choices: ["زيوت نباتية أو حيوانية", "بكتيريا", "معادن"], correct: 0 },
];

const DailyRewards = () => {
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
      addPoints(5, `🎁 تسجيل دخول يومي +5 (متتالي: ${ns} يوم)`);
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
    if (lastSpin === new Date().toDateString()) return toast.error("استخدمت العجلة اليوم! عد غداً 🎲");
    setSpinning(true);
    const n = WHEEL_PRIZES.length;
    const slice = 360 / n;
    const idx = Math.floor(Math.random() * n);
    // Pointer is at top (0deg). Center of slice idx must end exactly under pointer.
    const targetAngle = 360 - (idx * slice + slice / 2);
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (targetAngle - currentMod + 360) % 360;
    const newRot = rotation + 360 * 6 + delta;
    setRotation(newRot);
    try { navigator.vibrate?.([50, 30, 50]); } catch {}
    setTimeout(() => {
      setSpinning(false);
      try { navigator.vibrate?.(200); } catch {}
      addPoints(WHEEL_PRIZES[idx].points, `🎉 ربحت: ${WHEEL_PRIZES[idx].label}`);
      localStorage.setItem("dr_spin", new Date().toDateString());
    }, 3600);
  };

  const completeChallenge = (id: number, reward: number) => {
    if (done.includes(`c${id}`)) return;
    const nd = [...done, `c${id}`];
    setDone(nd);
    localStorage.setItem("dr_done", JSON.stringify(nd));
    addPoints(reward, `✅ تم إنجاز التحدي +${reward}`);
  };

  const answer = (i: number) => {
    if (i === QUIZ[quizIdx].correct) addPoints(15, "🎓 إجابة صحيحة +15");
    else toast.error("❌ إجابة خاطئة، حاول التالي");
    setQuizIdx((q) => (q + 1) % QUIZ.length);
  };

  const level = Math.floor(points / 100);
  const levelNames = ["مبتدئ", "باحث", "خبير مكونات", "مفتش حلال", "سفير الحلال", "أسطورة الحلال"];

  return (
    <div className="min-h-screen pb-24" dir="rtl">
      <Helmet><title>المكافآت والتحديات | HalalCheck AI</title></Helmet>
      <AppHeader />
      <main className="container max-w-lg p-4 space-y-4">
        <Card className="p-4 bg-gradient-to-br from-primary to-primary/70 text-primary-foreground">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">نقاطك</p>
              <p className="text-3xl font-bold">{points}</p>
              <p className="text-xs mt-1">المستوى: {levelNames[Math.min(level, levelNames.length - 1)]}</p>
            </div>
            <div className="text-center">
              <Calendar className="w-8 h-8 mx-auto" />
              <p className="text-xs mt-1">{streak} يوم متتالي 🔥</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 text-center space-y-3">
          <h2 className="font-bold flex items-center justify-center gap-2"><Gift className="w-5 h-5 text-primary" />عجلة الحظ اليومية</h2>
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
          <Button onClick={spin} disabled={spinning} className="w-full">{spinning ? "جاري الدوران..." : "دوّر العجلة 🎲"}</Button>
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Target className="w-5 h-5 text-primary" />التحديات اليومية</h2>
          {CHALLENGES.map((c) => {
            const isDone = done.includes(`c${c.id}`);
            return (
              <div key={c.id} className="flex items-center justify-between bg-secondary p-3 rounded-lg">
                <div>
                  <p className="font-medium text-sm">{c.title}</p>
                  <p className="text-xs text-primary">+{c.reward} نقطة</p>
                </div>
                <Button size="sm" disabled={isDone} onClick={() => completeChallenge(c.id, c.reward)}>
                  {isDone ? "✅ تم" : "إنجاز"}
                </Button>
              </div>
            );
          })}
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" />مسابقة معرفية</h2>
          <p className="font-medium">{QUIZ[quizIdx].q}</p>
          <div className="space-y-2">
            {QUIZ[quizIdx].choices.map((ch, i) => (
              <Button key={i} variant="outline" className="w-full justify-start" onClick={() => answer(i)}>{ch}</Button>
            ))}
          </div>
        </Card>

        <Card className="p-4 space-y-2">
          <h2 className="font-bold flex items-center gap-2"><Award className="w-5 h-5 text-primary" />الإنجازات</h2>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            <li className={`p-2 rounded-lg ${points >= 10 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>🥇 أول فحص</li>
            <li className={`p-2 rounded-lg ${points >= 100 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>🏆 100 منتج</li>
            <li className={`p-2 rounded-lg ${points >= 500 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>💎 500 منتج</li>
            <li className={`p-2 rounded-lg ${streak >= 7 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>🔥 7 أيام متتالية</li>
          </ul>
        </Card>

        <Button variant="outline" className="w-full" onClick={() => { navigator.share?.({ title: "HalalCheck AI", url: location.origin }); addPoints(20, "🎁 شكراً للمشاركة +20"); }}>
          <Share2 className="w-4 h-4 ms-2" />ادعُ صديقاً واربح +20 نقطة
        </Button>
      </main>
    </div>
  );
};

export default DailyRewards;
