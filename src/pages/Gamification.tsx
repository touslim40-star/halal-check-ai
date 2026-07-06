import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Helmet } from "react-helmet-async";
import { Trophy, Flame, Star, Medal, Users } from "lucide-react";

const Gamification = () => {
  const { lang } = useLanguage();
  const [userPoints, setUserPoints] = useState<any>(null);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [userAchievements, setUserAchievements] = useState<string[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    const [achievementsRes, leaderboardRes] = await Promise.all([
      supabase.from("achievements").select("*"),
      supabase.from("user_points").select("*").order("points", { ascending: false }).limit(10),
    ]);

    setAchievements(achievementsRes.data || []);

    const lb = leaderboardRes.data || [];
    const ids = lb.map((u: any) => u.user_id).filter(Boolean);
    let nameMap: Record<string, string> = {};
    if (ids.length) {
      const { data: profs } = await supabase
        .from("public_profiles")
        .select("user_id, display_name")
        .in("user_id", ids);
      (profs || []).forEach((p: any) => { if (p.user_id) nameMap[p.user_id] = p.display_name; });
    }
    setLeaderboard(lb.map((u: any) => ({ ...u, profiles: { display_name: nameMap[u.user_id] } })));

    if (user) {
      const [pointsRes, userAchRes] = await Promise.all([
        supabase.from("user_points").select("*").eq("user_id", user.id).single(),
        supabase.from("user_achievements").select("achievement_id").eq("user_id", user.id),
      ]);
      setUserPoints(pointsRes.data);
      setUserAchievements((userAchRes.data || []).map((a: any) => a.achievement_id));
    }
    setLoading(false);
  };

  const levelProgress = userPoints ? ((userPoints.points % 100) / 100) * 100 : 0;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{lang === "ar" ? "النقاط والإنجازات - HalalCheck" : "Points & Achievements - HalalCheck"}</title>
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg py-6 px-4 pb-24 space-y-6">
        <h1 className="text-2xl font-bold text-center">
          {lang === "ar" ? "🏆 النقاط والإنجازات" : "🏆 Points & Achievements"}
        </h1>

        {/* User Stats */}
        {userPoints ? (
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
            <CardContent className="pt-6">
              <div className="text-center mb-4">
                <div className="text-4xl font-bold text-primary">{userPoints.points}</div>
                <div className="text-sm text-muted-foreground">{lang === "ar" ? "نقطة" : "points"}</div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-center mb-4">
                <div>
                  <Star className="h-5 w-5 mx-auto text-yellow-500" />
                  <div className="font-bold">{userPoints.level}</div>
                  <div className="text-xs text-muted-foreground">{lang === "ar" ? "الرتبة" : "HalalCheck Rank"}</div>
                </div>
                <div>
                  <Flame className="h-5 w-5 mx-auto text-orange-500" />
                  <div className="font-bold">{userPoints.streak_days}</div>
                  <div className="text-xs text-muted-foreground">{lang === "ar" ? "أيام متتالية" : "Streak"}</div>
                </div>
                <div>
                  <Trophy className="h-5 w-5 mx-auto text-primary" />
                  <div className="font-bold">{userPoints.total_scans}</div>
                  <div className="text-xs text-muted-foreground">{lang === "ar" ? "فحوصات" : "Scans"}</div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>{lang === "ar" ? `الرتبة ${userPoints.level}` : `Rank ${userPoints.level}`}</span>
                  <span>{lang === "ar" ? `الرتبة ${userPoints.level + 1}` : `Rank ${userPoints.level + 1}`}</span>
                </div>
                <Progress value={levelProgress} />
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground mb-3">
                {lang === "ar" ? "سجل دخول لبدء كسب النقاط!" : "Sign in to start earning points!"}
              </p>
              <a href="/تسجيل-الدخول" className="text-primary font-medium hover:underline">
                {lang === "ar" ? "تسجيل الدخول" : "Sign In"}
              </a>
            </CardContent>
          </Card>
        )}

        {/* Achievements */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Medal className="h-5 w-5 text-yellow-500" />
              {lang === "ar" ? "الشارات والإنجازات" : "Badges & Achievements"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {achievements.map((a) => {
                const earned = userAchievements.includes(a.id);
                return (
                  <div
                    key={a.id}
                    className={`p-3 rounded-lg border text-center transition-all ${
                      earned ? "bg-primary/10 border-primary" : "opacity-50"
                    }`}
                  >
                    <div className="text-2xl mb-1">{a.icon}</div>
                    <div className="text-sm font-medium">{lang === "ar" ? a.name_ar : a.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {lang === "ar" ? a.description_ar : a.description}
                    </div>
                    <Badge variant={earned ? "default" : "secondary"} className="mt-2 text-xs">
                      +{a.points_reward} {lang === "ar" ? "نقطة" : "pts"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              {lang === "ar" ? "لوحة الصدارة" : "Leaderboard"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {leaderboard.length === 0 ? (
              <p className="text-center text-muted-foreground text-sm">
                {lang === "ar" ? "لا يوجد مستخدمين بعد" : "No users yet"}
              </p>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((u, i) => (
                  <div key={u.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                    <span className="text-lg font-bold w-8 text-center">
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                    </span>
                    <div className="flex-1">
                      <div className="font-medium text-sm">
                        {(u as any).profiles?.display_name || (lang === "ar" ? "مستخدم" : "User")}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {lang === "ar" ? `الرتبة ${u.level}` : `Rank ${u.level}`}
                      </div>
                    </div>
                    <Badge variant="secondary">{u.points} {lang === "ar" ? "نقطة" : "pts"}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Gamification;
