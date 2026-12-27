import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Helmet } from "react-helmet-async";
import { Trophy, Flame, Star, Medal, Users, ScanLine, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

type RewardEvent = { id: string; reward_date: string; points_awarded: number; created_at: string };
const Gamification = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const tr = (ar: string, fr: string, en: string) => isAr ? ar : isFr ? fr : en;
  const [userPoints, setUserPoints] = useState<any>(null);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [userAchievements, setUserAchievements] = useState<string[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [history, setHistory] = useState<RewardEvent[]>([]);
  const [dailyCount, setDailyCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      const [ach, board] = await Promise.all([
        supabase.from("achievements").select("*"),
        supabase.rpc("get_public_leaderboard"),
      ]);
      if (ach.error) throw ach.error;
      setAchievements(ach.data || []);
      setLeaderboard(board.data || []);
      if (auth.user) {
        const today = new Date().toISOString().slice(0, 10);
        const [points, earned, events, todayEvents] = await Promise.all([
          supabase.from("user_points").select("points, streak_days, total_scans, level").eq("user_id", auth.user.id).maybeSingle(),
          supabase.from("user_achievements").select("achievement_id").eq("user_id", auth.user.id),
          supabase.from("scan_reward_events").select("id,reward_date,points_awarded,created_at").eq("user_id", auth.user.id).order("created_at", { ascending: false }).limit(10),
          supabase.from("scan_reward_events").select("id", { count: "exact", head: true }).eq("user_id", auth.user.id).eq("reward_date", today),
        ]);
        if (points.error || earned.error || events.error || todayEvents.error) throw points.error || earned.error || events.error || todayEvents.error;
        setUserPoints(points.data);
        setUserAchievements((earned.data || []).map((a: any) => a.achievement_id));
        setHistory((events.data || []) as RewardEvent[]);
        setDailyCount(todayEvents.count || 0);
      } else {
        setUserPoints(null); setHistory([]); setDailyCount(0); setUserAchievements([]);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);
  useEffect(() => {
    let active = true;
    let channel: ReturnType<typeof supabase.channel> | undefined;
    void supabase.auth.getUser().then(({ data }) => {
      if (!active || !data.user) return;
      channel = supabase.channel("gamification-points-live")
        .on("postgres_changes", { event: "*", schema: "public", table: "user_points", filter: `user_id=eq.${data.user.id}` }, () => { void loadData(); })
        .subscribe();
    });
    return () => { active = false; if (channel) void supabase.removeChannel(channel); };
  }, [loadData]);

  const points = Number(userPoints?.points || 0);
  const level = Math.max(1, Number(userPoints?.level || Math.floor(points / 100) + 1));
  const levelProgress = points % 100;
  const remaining = 100 - levelProgress;

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>{tr("النقاط والإنجازات - HalalCheck", "Points et réussites - HalalCheck", "Points & Achievements - HalalCheck")}</title></Helmet>
      <AppHeader />
      <main className="container max-w-2xl py-6 px-4 pb-24 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-black">{tr("🏆 النقاط والإنجازات", "🏆 Points et réussites", "🏆 Points & Achievements")}</h1>
          <Button variant="outline" size="icon" onClick={() => void loadData()} disabled={loading} aria-label={tr("تحديث", "Actualiser", "Refresh")}><RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /></Button>
        </div>
        {error && <Card><CardContent className="p-4 text-sm text-destructive">{tr("تعذر تحميل بيانات المكافآت. تحقق من الاتصال وحاول التحديث.", "Impossible de charger les récompenses. Vérifiez la connexion et réessayez.", "Could not load rewards. Check your connection and try again.")}</CardContent></Card>}
        {loading ? <Card><CardContent className="p-6 text-center text-muted-foreground">{tr("جارٍ تحميل رصيدك...", "Chargement de votre solde...", "Loading your balance...")}</CardContent></Card> : userPoints ? (
          <Card className="overflow-hidden border-primary/25 bg-gradient-to-br from-primary/15 via-card to-amber-500/10">
            <CardContent className="p-5 sm:p-6">
              <div className="text-center">
                <div className="text-5xl font-black tracking-tight text-primary">{points.toLocaleString()}</div>
                <div className="mt-1 text-sm text-muted-foreground">{tr("إجمالي نقاطك", "Total de vos points", "Your total points")}</div>
              </div>
              <div className="my-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-background/70 p-3"><Star className="mx-auto h-5 w-5 text-yellow-500" /><div className="mt-1 text-xl font-bold">{level}</div><div className="text-xs text-muted-foreground">{tr("المستوى", "Niveau", "Level")}</div></div>
                <div className="rounded-xl bg-background/70 p-3"><Flame className="mx-auto h-5 w-5 text-orange-500" /><div className="mt-1 text-xl font-bold">{userPoints.streak_days || 0}</div><div className="text-xs text-muted-foreground">{tr("أيام متتالية", "Série", "Day streak")}</div></div>
                <div className="rounded-xl bg-background/70 p-3"><Trophy className="mx-auto h-5 w-5 text-primary" /><div className="mt-1 text-xl font-bold">{userPoints.total_scans || 0}</div><div className="text-xs text-muted-foreground">{tr("فحوصات", "Analyses", "Scans")}</div></div>
              </div>
              <div className="flex justify-between text-xs mb-2"><span>{tr(`المستوى ${level}`, `Niveau ${level}`, `Level ${level}`)}</span><span>{tr(`بقي ${remaining} نقطة للمستوى التالي`, `${remaining} points avant le niveau suivant`, `${remaining} points to next level`)}</span></div>
              <Progress value={levelProgress} />
              <div className="mt-4 rounded-xl bg-background/70 p-3 text-sm">
                <div className="flex items-center justify-between"><span>{tr("مكافآت الفحص اليوم", "Récompenses de scan aujourd’hui", "Scan rewards today")}</span><Badge variant="secondary">{dailyCount}/3</Badge></div>
                <p className="mt-1 text-xs text-muted-foreground">{tr("5 نقاط لكل منتج مختلف ناجح، حتى 3 منتجات يومياً. إعادة فحص المنتج نفسه لا تمنح نقاطاً إضافية.", "5 points par produit distinct analysé, jusqu’à 3 par jour. Refaire le même scan ne rapporte pas de points supplémentaires.", "5 points per distinct successful product scan, up to 3 per day. Re-scanning the same product earns no extra points.")}</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card><CardContent className="p-6 text-center"><p className="mb-3 text-muted-foreground">{tr("سجّل الدخول لحفظ نقاطك ومزامنتها بين أجهزتك.", "Connectez-vous pour sauvegarder et synchroniser vos points.", "Sign in to save and sync your points across devices.")}</p><a href="/تسجيل-الدخول" className="font-semibold text-primary hover:underline">{tr("تسجيل الدخول", "Se connecter", "Sign in")}</a></CardContent></Card>
        )}

        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-lg"><ScanLine className="h-5 w-5 text-primary" />{tr("سجل مكافآت الفحص", "Historique des récompenses", "Scan reward history")}</CardTitle></CardHeader><CardContent>
          {!userPoints ? <p className="text-sm text-muted-foreground">{tr("سجّل الدخول لعرض السجل.", "Connectez-vous pour voir l’historique.", "Sign in to view your history.")}</p> : history.length === 0 ? <p className="text-sm text-muted-foreground">{tr("لا توجد مكافآت فحص مسجلة بعد.", "Aucune récompense de scan pour le moment.", "No scan rewards recorded yet.")}</p> : <div className="space-y-2">{history.map((event) => <div key={event.id} className="flex items-center justify-between rounded-lg border p-3 text-sm"><span className="text-muted-foreground">{new Date(event.created_at).toLocaleString(lang === "ar" ? "ar-DZ" : lang === "fr" ? "fr-FR" : "en-US", { dateStyle: "medium", timeStyle: "short" })}</span><Badge variant="secondary">+{event.points_awarded} {tr("نقاط", "points", "points")}</Badge></div>)}</div>}
        </CardContent></Card>

        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Medal className="h-5 w-5 text-yellow-500" />{tr("الشارات والإنجازات", "Badges et réussites", "Badges & Achievements")}</CardTitle></CardHeader><CardContent>
          {achievements.length === 0 ? <p className="text-sm text-muted-foreground">{tr("لا توجد شارات متاحة حالياً.", "Aucun badge disponible pour le moment.", "No badges are available yet.")}</p> : <div className="grid grid-cols-2 gap-3">{achievements.map((a) => { const earned = userAchievements.includes(a.id); return <div key={a.id} className={`rounded-xl border p-3 text-center transition-all ${earned ? "border-primary bg-primary/10" : "opacity-60"}`}><div className="mb-1 text-2xl">{a.icon}</div><div className="text-sm font-semibold">{isAr ? a.name_ar : a.name}</div><div className="mt-1 text-xs text-muted-foreground">{isAr ? a.description_ar : a.description}</div><Badge variant={earned ? "default" : "secondary"} className="mt-2 text-xs">{earned ? tr("مكتسبة", "Obtenu", "Earned") : tr("غير مكتسبة", "À débloquer", "Locked")} · +{a.points_reward}</Badge></div>; })}</div>}
        </CardContent></Card>

        <Card><CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Users className="h-5 w-5 text-primary" />{tr("لوحة الصدارة", "Classement", "Leaderboard")}</CardTitle></CardHeader><CardContent>
          {leaderboard.length === 0 ? <p className="text-center text-sm text-muted-foreground">{tr("لا يوجد ترتيب متاح حالياً.", "Aucun classement disponible.", "Leaderboard is currently unavailable.")}</p> : <div className="space-y-2">{leaderboard.map((u, i) => <div key={u.rank ?? i} className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted/50"><span className="w-8 text-center text-lg font-bold">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}</span><div className="flex-1"><div className="text-sm font-medium">{tr(`مشارك ${u.rank}`, `Participant ${u.rank}`, `Participant ${u.rank}`)}</div><div className="text-xs text-muted-foreground">{tr(`المستوى ${u.level}`, `Niveau ${u.level}`, `Level ${u.level}`)}</div></div><Badge variant="secondary">{u.points} {tr("نقطة", "pts", "pts")}</Badge></div>)}</div>}
        </CardContent></Card>
      </main>
    </div>
  );
};
export default Gamification;
