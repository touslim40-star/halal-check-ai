import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import LuckyWheel, { type WheelPrize } from "@/components/rewards/LuckyWheel";
import OfflineModePack from "@/components/src/components/OfflineModePack";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAccount } from "@/hooks/useAccount";
import { supabase } from "@/integrations/supabase/client";
import { Gift, Target, Sparkles, Flame, Award, Share2, Volume2, VolumeX, Loader2 } from "lucide-react";
import { toast } from "sonner";

const SPIN_MS = 5200;

type Claim = { kind: string; claim_key: string; points_awarded: number };

const DailyRewards = () => {
  const { lang } = useLanguage();
  const { user, loading: accountLoading } = useAccount();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const dir = isAr ? "rtl" : "ltr";

  const T = {
    title: isAr ? "المكافآت والتحديات" : isFr ? "Récompenses et défis" : "Rewards & Challenges",
    yourPoints: isAr ? "نقاطك" : isFr ? "Vos points" : "Your Points",
    rank: isAr ? "الرتبة" : isFr ? "Rang" : "Rank",
    streak: isAr ? "يوم متتالي" : isFr ? "jours d'affilée" : "day streak",
    nextRank: isAr ? "نقطة للرتبة التالية" : isFr ? "points avant le rang suivant" : "points to next rank",
    wheelTitle: isAr ? "عجلة الحظ اليومية" : isFr ? "Roue de la chance" : "Daily Lucky Wheel",
    wheelUsed: isAr ? "استخدمت العجلة اليوم — عد غداً 🎲" : isFr ? "Roue déjà utilisée aujourd'hui 🎲" : "Wheel already used today 🎲",
    spinning: isAr ? "جاري الدوران..." : isFr ? "En rotation..." : "Spinning...",
    spin: isAr ? "دوّر العجلة 🎲" : isFr ? "Tourner la roue 🎲" : "Spin the wheel 🎲",
    won: isAr ? "مبروك! ربحت" : isFr ? "Bravo ! Vous gagnez" : "You won",
    nice: isAr ? "رائع!" : isFr ? "Super !" : "Awesome!",
    challenges: isAr ? "التحديات اليومية" : isFr ? "Défis quotidiens" : "Daily Challenges",
    done: isAr ? "✅ تم" : isFr ? "✅ Fait" : "✅ Done",
    doIt: isAr ? "إنجاز" : isFr ? "Faire" : "Complete",
    points: isAr ? "نقطة" : isFr ? "points" : "points",
    quiz: isAr ? "مسابقة معرفية" : isFr ? "Quiz" : "Quiz",
    correct: isAr ? "🎓 إجابة صحيحة!" : isFr ? "🎓 Bonne réponse !" : "🎓 Correct answer!",
    wrong: isAr ? "❌ إجابة خاطئة، جرّب السؤال التالي" : isFr ? "❌ Mauvaise réponse" : "❌ Wrong answer",
    quizDone: isAr ? "أجبت على هذا السؤال اليوم" : isFr ? "Déjà répondu aujourd'hui" : "Already answered today",
    achievements: isAr ? "الإنجازات" : isFr ? "Succès" : "Achievements",
    firstScan: isAr ? "🥇 أول فحص" : isFr ? "🥇 Premier scan" : "🥇 First scan",
    hundred: isAr ? "🏆 100 نقطة" : isFr ? "🏆 100 points" : "🏆 100 points",
    fiveHundred: isAr ? "💎 500 نقطة" : isFr ? "💎 500 points" : "💎 500 points",
    sevenDays: isAr ? "🔥 7 أيام متتالية" : isFr ? "🔥 7 jours d'affilée" : "🔥 7-day streak",
    invite: isAr ? "ادعُ صديقاً" : isFr ? "Inviter un ami" : "Invite a friend",
    signInTitle: isAr ? "سجّل الدخول لجمع المكافآت" : isFr ? "Connectez-vous pour gagner" : "Sign in to earn rewards",
    signInBody: isAr ? "نقاطك ومكافآتك تُحفظ في حسابك وتتزامن على كل أجهزتك." : isFr ? "Vos points sont synchronisés sur tous vos appareils." : "Your points sync instantly across all your devices.",
    signIn: isAr ? "تسجيل الدخول" : isFr ? "Se connecter" : "Sign in",
    checkin: isAr ? "تسجيل الدخول اليومي" : isFr ? "Connexion quotidienne" : "Daily check-in",
    already: isAr ? "تم استلامها" : isFr ? "Déjà réclamé" : "Already claimed",
  };

  const PRIZES: WheelPrize[] = [
    { label: "+10", points: 10, color: "#2da866", emoji: "🎯" },
    { label: "+5", points: 5, color: "#f5a623", emoji: "⭐" },
    { label: "+20", points: 20, color: "#ef4444", emoji: "🔥" },
    { label: isAr ? "شارة" : "Badge", points: 25, color: "#a855f7", emoji: "🏅" },
    { label: "+50", points: 50, color: "#3b82f6", emoji: "💎" },
    { label: "+100", points: 100, color: "#22c55e", emoji: "🎉" },
  ];

  const CHALLENGES = [
    { id: "scan3", reward: 30, title: isAr ? "افحص 3 منتجات اليوم" : isFr ? "Scannez 3 produits" : "Scan 3 products today", to: "/" },
    { id: "community", reward: 50, title: isAr ? "أضف منتجاً للمجتمع" : isFr ? "Ajoutez un produit" : "Add a community product", to: "/المجتمع" },
  ];

  const QUIZ = (isAr
    ? [
        { id: "q1", q: "ماذا يعني الرمز E120؟", choices: ["لون من حشرات", "ملح طبيعي", "سكر مكرر"], correct: 0 },
        { id: "q2", q: "هل الجيلاتين دائماً حلال؟", choices: ["نعم", "لا، يعتمد على المصدر", "فقط في الحلويات"], correct: 1 },
        { id: "q3", q: "E471 يُصنّع غالباً من؟", choices: ["زيوت نباتية أو حيوانية", "بكتيريا", "معادن"], correct: 0 },
      ]
    : isFr
    ? [
        { id: "q1", q: "Que signifie E120 ?", choices: ["Colorant d'insectes", "Sel naturel", "Sucre raffiné"], correct: 0 },
        { id: "q2", q: "La gélatine est-elle toujours halal ?", choices: ["Oui", "Non, dépend de la source", "Uniquement en pâtisserie"], correct: 1 },
        { id: "q3", q: "E471 est souvent fabriqué à partir de ?", choices: ["Huiles végétales ou animales", "Bactéries", "Minéraux"], correct: 0 },
      ]
    : [
        { id: "q1", q: "What does E120 mean?", choices: ["Insect-based coloring", "Natural salt", "Refined sugar"], correct: 0 },
        { id: "q2", q: "Is gelatin always halal?", choices: ["Yes", "No, depends on the source", "Only in sweets"], correct: 1 },
        { id: "q3", q: "E471 is usually made from?", choices: ["Vegetable or animal oils", "Bacteria", "Minerals"], correct: 0 },
      ]);

  const levelNames = isAr
    ? ["مبتدئ", "باحث", "خبير مكونات", "مفتش حلال", "سفير الحلال", "أسطورة الحلال"]
    : isFr
    ? ["Débutant", "Chercheur", "Expert", "Inspecteur halal", "Ambassadeur", "Légende"]
    : ["Beginner", "Researcher", "Ingredient Expert", "Halal Inspector", "Ambassador", "Legend"];

  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [totalScans, setTotalScans] = useState(0);
  const [dailyScanRewards, setDailyScanRewards] = useState<number | null>(null);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(() => localStorage.getItem("rw_sound") !== "off");
  const [reveal, setReveal] = useState<{ emoji: string; label: string; points: number } | null>(null);
  const checkedIn = useRef(false);

  const claimed = useCallback(
    (kind: string, key = "") => claims.some((c) => c.kind === kind && c.claim_key === key),
    [claims],
  );

  const refresh = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const [pointsRes, claimsRes, scanRewardsRes] = await Promise.all([
      supabase.from("user_points").select("points, streak_days, total_scans").eq("user_id", user.id).maybeSingle(),
      supabase.from("reward_claims").select("kind, claim_key, points_awarded").eq("user_id", user.id).eq("claim_date", today),
      supabase.from("scan_reward_events").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("reward_date", today),
    ]);
    setPoints(pointsRes.data?.points ?? 0);
    setStreak(pointsRes.data?.streak_days ?? 0);
    setTotalScans(pointsRes.data?.total_scans ?? 0);
    setClaims((claimsRes.data as Claim[]) ?? []);
    setDailyScanRewards(scanRewardsRes.error ? null : (scanRewardsRes.count ?? 0));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (accountLoading) return;
    refresh();
  }, [accountLoading, refresh]);

  // Daily check-in — server-side, once per day
  useEffect(() => {
    if (!user || loading || checkedIn.current) return;
    checkedIn.current = true;
    (async () => {
      const { data } = await supabase.rpc("claim_daily_checkin");
      const res = data as any;
      if (res?.awarded) {
        toast.success(`🎁 ${T.checkin} +${res.points}`);
        await refresh();
      }
    })();
  }, [user, loading]); // eslint-disable-line react-hooks/exhaustive-deps

  // Live sync of the points row across devices
  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel("rewards-points")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "user_points", filter: `user_id=eq.${user.id}` },
        (payload) => {
          const row = payload.new as any;
          if (row?.points != null) setPoints(row.points);
          if (row?.streak_days != null) setStreak(row.streak_days);
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const celebrate = (emoji: string, label: string, pts: number) => {
    setReveal({ emoji, label, points: pts });
    try {
      navigator.vibrate?.([40, 40, 90]);
    } catch {
      /* no haptics */
    }
    if (soundOn) {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        [523, 659, 784, 1047].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.value = f;
          gain.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.1);
          gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.1 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.1 + 0.35);
          osc.connect(gain).connect(ctx.destination);
          osc.start(ctx.currentTime + i * 0.1);
          osc.stop(ctx.currentTime + i * 0.1 + 0.4);
        });
      } catch {
        /* audio unavailable */
      }
    }
  };

  const spin = async () => {
    if (spinning || !user) return;
    if (claimed("spin")) return toast.error(T.wheelUsed);
    setSpinning(true);
    const { data, error } = await supabase.rpc("claim_daily_spin");
    const res = data as any;
    if (error || !res?.awarded) {
      setSpinning(false);
      return toast.error(res?.reason === "already_claimed" ? T.wheelUsed : (error?.message ?? "Error"));
    }
    const idx = Number(res.prize_index);
    const awardedPoints = Number(res.points);
    if (!Number.isInteger(idx) || idx < 0 || idx >= PRIZES.length || !Number.isFinite(awardedPoints) || awardedPoints < 0 || awardedPoints > 1000) {
      setSpinning(false);
      await refresh();
      return toast.error(isAr ? "تعذّر قراءة المكافأة. تم تحديث رصيدك." : isFr ? "Récompense invalide. Votre solde a été actualisé." : "The reward response was invalid. Your balance has been refreshed.");
    }
    const slice = 360 / PRIZES.length;
    const target = (360 - (idx + 0.5) * slice) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = (target - currentMod + 360) % 360;
    setRotation(rotation + 360 * 8 + delta);
    window.setTimeout(async () => {
      setSpinning(false);
      celebrate(PRIZES[idx].emoji, PRIZES[idx].label, awardedPoints);
      await refresh();
    }, SPIN_MS + 120);
  };

  const runClaim = async (rpc: "claim_challenge" | "claim_quiz", arg: string, emoji: string, label: string, answerIdx?: number) => {
    if (!user || busy) return;
    setBusy(arg);
    try {
      const args = rpc === "claim_challenge" ? { _challenge_id: arg } : { _quiz_id: arg, _answer: answerIdx };
      const { data, error } = await supabase.rpc(rpc as any, args as any);
      if (error) {
        toast.error(isAr ? "تعذّر تسجيل المكافأة. حاول مجدداً." : isFr ? "Impossible d’enregistrer la récompense. Réessayez." : "Could not record the reward. Please try again.");
        return;
      }
      const res = data as any;
      if (!res?.awarded) {
        const message = res?.reason === "not_completed"
          ? (isAr ? "أكمل التحدي أولاً ثم استلم المكافأة." : isFr ? "Terminez d’abord le défi." : "Complete the challenge first.")
          : T.already;
        toast.error(message);
        return;
      }
      const awarded = Number(res.points);
      if (!Number.isFinite(awarded) || awarded < 0 || awarded > 1000) {
        toast.error(isAr ? "استجابة المكافأة غير صالحة." : isFr ? "Réponse de récompense invalide." : "Invalid reward response.");
        await refresh();
        return;
      }
      celebrate(emoji, label, awarded);
      await refresh();
    } catch {
      toast.error(isAr ? "حدث خطأ في الاتصال بنظام المكافآت." : isFr ? "Erreur de connexion au système de récompenses." : "Could not connect to the rewards service.");
    } finally {
      setBusy(null);
    }
  };

  const answer = (i: number) => {
    const q = QUIZ[quizIdx];
    if (i !== q.correct) {
      toast.error(T.wrong);
      setQuizIdx((v) => (v + 1) % QUIZ.length);
      return;
    }
    runClaim("claim_quiz", q.id, "🎓", T.correct, i).then(() => setQuizIdx((v) => (v + 1) % QUIZ.length));
  };

  const rank = Math.max(1, Math.floor(points / 100) + 1);
  const progress = points % 100;
  const confetti = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => ({
        left: `${(i * 4.1) % 100}%`,
        dx: `${((i % 7) - 3) * 18}px`,
        rot: `${(i % 5) * 140}deg`,
        delay: `${(i % 6) * 0.06}s`,
        color: PRIZES[i % PRIZES.length].color,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reveal],
  );

  const spinUsed = claimed("spin");

  return (
    <div className="min-h-screen pb-24" dir={dir}>
      <Helmet>
        <title>{T.title} | HalalCheck AI</title>
        <meta name="description" content={isAr ? "اربح النقاط يومياً عبر عجلة الحظ والتحديات والمسابقات في HalalCheck AI." : "Earn daily points with the lucky wheel, challenges and quizzes on HalalCheck AI."} />
      </Helmet>
      <AppHeader />

      <main className="container max-w-lg p-4 space-y-4">
        {/* Points header */}
        <Card className="relative overflow-hidden p-5 border-0 bg-gradient-to-br from-primary via-primary/80 to-emerald-600 text-primary-foreground">
          <div className="absolute -top-10 -end-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide opacity-80">{T.yourPoints}</p>
              <p className="text-4xl font-black tabular-nums">{loading ? "—" : points}</p>
              <Badge variant="secondary" className="mt-2 text-xs">
                {T.rank} {rank} · {levelNames[Math.min(rank - 1, levelNames.length - 1)]}
              </Badge>
            </div>
            <div className="text-center">
              <Flame className="w-7 h-7 mx-auto" />
              <p className="text-sm font-bold mt-1">{streak}</p>
              <p className="text-[11px] opacity-80">{T.streak}</p>
            </div>
          </div>
          <div className="relative mt-4">
            <Progress value={progress} className="h-2 bg-white/25" />
            <p className="text-[11px] mt-1 opacity-90">{100 - progress} {T.nextRank}</p>
          </div>
        </Card>

        {user && (
          <Card className="border-emerald-500/25 bg-gradient-to-r from-emerald-500/10 via-card to-cyan-500/10 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-sm">{isAr ? "مكافأة الفحص الذكي" : isFr ? "Bonus d’analyse intelligente" : "Smart scan bonus"}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {isAr ? "اربح 5 نقاط عن كل منتج مختلف تنجح في فحصه، حتى 3 منتجات يومياً. تكرار المنتج نفسه لا يمنح نقاطاً إضافية." : isFr ? "Gagnez 5 points par produit distinct analysé avec succès, jusqu’à 3 par jour. Les doublons ne rapportent rien." : "Earn 5 points for each distinct product scanned successfully, up to 3 per day. Re-scanning the same product earns no extra points."}
                </p>
              </div>
              <div className="shrink-0 rounded-xl bg-emerald-500/15 px-3 py-2 text-center">
                <p className="text-xl font-black text-emerald-600">{dailyScanRewards === null ? "—" : dailyScanRewards + "/3"}</p>
                <p className="text-[10px] text-muted-foreground">{isAr ? "اليوم" : isFr ? "Aujourd’hui" : "Today"}</p>
              </div>
            </div>
          </Card>
        )}

        {!user && !accountLoading && (
          <Card className="p-4 text-center space-y-2">
            <p className="font-bold">{T.signInTitle}</p>
            <p className="text-sm text-muted-foreground">{T.signInBody}</p>
            <Button asChild className="w-full"><Link to="/تسجيل-الدخول">{T.signIn}</Link></Button>
          </Card>
        )}

        {/* Wheel */}
        <Card className="p-5 text-center space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <h2 className="font-bold flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" />
              {T.wheelTitle}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              aria-label="sound"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                localStorage.setItem("rw_sound", next ? "on" : "off");
              }}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </Button>
          </div>

          <LuckyWheel prizes={PRIZES} rotation={rotation} spinning={spinning} durationMs={SPIN_MS} soundOn={soundOn} />

          <Button
            onClick={spin}
            disabled={spinning || !user || spinUsed}
            size="lg"
            className={`w-full text-base font-bold ${!spinning && !spinUsed && user ? "animate-rw-pop" : ""}`}
          >
            {spinning ? (
              <><Loader2 className="w-4 h-4 me-2 animate-spin" />{T.spinning}</>
            ) : spinUsed ? (
              T.wheelUsed
            ) : (
              T.spin
            )}
          </Button>
        </Card>

        {/* Challenges */}
        <Card className="p-4 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Target className="w-5 h-5 text-primary" />{T.challenges}</h2>
          {CHALLENGES.map((c) => {
            const isDone = claimed("challenge", c.id);
            return (
              <div key={c.id} className="flex items-center justify-between bg-secondary p-3 rounded-xl">
                <div>
                  <p className="font-medium text-sm">{c.title}</p>
                  <p className="text-xs text-primary font-semibold">+{c.reward} {T.points}</p>
                </div>
                <Button
                  size="sm"
                  disabled={isDone || !user || busy === c.id}
                  onClick={() => runClaim("claim_challenge", c.id, "🎯", c.title)}
                >
                  {busy === c.id ? <Loader2 className="w-4 h-4 animate-spin" /> : isDone ? T.done : T.doIt}
                </Button>
              </div>
            );
          })}
        </Card>

        {/* Quiz */}
        <Card className="p-4 space-y-3">
          <h2 className="font-bold flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary" />{T.quiz}</h2>
          <p className="font-medium">{QUIZ[quizIdx].q}</p>
          {claimed("quiz", QUIZ[quizIdx].id) && <p className="text-xs text-muted-foreground">{T.quizDone}</p>}
          <div className="space-y-2">
            {QUIZ[quizIdx].choices.map((ch, i) => (
              <Button
                key={i}
                variant="outline"
                className="w-full justify-start"
                disabled={!user || busy === QUIZ[quizIdx].id}
                onClick={() => answer(i)}
              >
                {ch}
              </Button>
            ))}
          </div>
        </Card>

        {/* Achievements */}
        <Card className="p-4 space-y-2">
          <h2 className="font-bold flex items-center gap-2"><Award className="w-5 h-5 text-primary" />{T.achievements}</h2>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            <li className={`p-2 rounded-lg ${totalScans > 0 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>{T.firstScan}</li>
            <li className={`p-2 rounded-lg ${points >= 100 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>{T.hundred}</li>
            <li className={`p-2 rounded-lg ${points >= 500 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>{T.fiveHundred}</li>
            <li className={`p-2 rounded-lg ${streak >= 7 ? "bg-primary/10" : "bg-secondary opacity-50"}`}>{T.sevenDays}</li>
          </ul>
        </Card>
<OfflineModePack />
        <Button
          variant="outline"
          className="w-full"
          onClick={async () => {
            try {
              if (navigator.share) {
                await navigator.share({ title: "HalalCheck AI", url: location.origin });
              } else {
                await navigator.clipboard.writeText(location.origin);
                toast.success(isAr ? "تم نسخ رابط التطبيق" : isFr ? "Lien de l’application copié" : "App link copied");
              }
            } catch (shareError) {
              if ((shareError as Error)?.name !== "AbortError") {
                toast.error(isAr ? "تعذّرت مشاركة الرابط." : isFr ? "Impossible de partager le lien." : "Could not share the link.");
              }
            }
          }}
        >
          <Share2 className="w-4 h-4 me-2" />{T.invite}
        </Button>
      </main>

      {/* Reward reveal */}
      <Dialog open={!!reveal} onOpenChange={(o) => !o && setReveal(null)}>
        <DialogContent className="max-w-xs text-center overflow-hidden" dir={dir}>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40">
            {confetti.map((c, i) => (
              <span
                key={i}
                className="rw-confetti-piece absolute top-0 w-2 h-3 rounded-[2px]"
                style={{ left: c.left, background: c.color, ["--dx" as any]: c.dx, ["--rot" as any]: c.rot, animationDelay: c.delay }}
              />
            ))}
          </div>
          <div className="relative py-4 animate-rw-reveal">
            <div className="text-6xl mb-2">{reveal?.emoji}</div>
            <p className="text-sm text-muted-foreground">{T.won}</p>
            <p className="text-4xl font-black text-primary">+{reveal?.points}</p>
            <p className="text-sm font-medium mt-1">{reveal?.label}</p>
            <Button className="w-full mt-4" onClick={() => setReveal(null)}>{T.nice}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DailyRewards;
