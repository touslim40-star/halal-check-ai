import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart3, CheckCircle2, AlertTriangle, XCircle, Loader2,
  ScanLine, Star, Flame, Trophy, Gift, History,
} from "lucide-react";
import { cn } from "@/lib/utils";

const L = {
  title: { ar: "تقاريري", fr: "Mes rapports", en: "My reports" },
  subtitle: {
    ar: "نظرة شاملة على كل فحوصاتك ونقاطك",
    fr: "Vue d'ensemble de vos analyses et points",
    en: "Overview of all your scans and points",
  },
  totalScans: { ar: "إجمالي الفحوصات", fr: "Analyses totales", en: "Total scans" },
  halal: { ar: "حلال", fr: "Halal", en: "Halal" },
  haram: { ar: "حرام", fr: "Haram", en: "Haram" },
  suspicious: { ar: "مشبوه", fr: "Douteux", en: "Suspicious" },
  points: { ar: "النقاط", fr: "Points", en: "Points" },
  level: { ar: "المستوى", fr: "Niveau", en: "Level" },
  streak: { ar: "أيام متتالية", fr: "Jours consécutifs", en: "Day streak" },
  recentScans: { ar: "آخر الفحوصات", fr: "Analyses récentes", en: "Recent scans" },
  pointsLog: { ar: "سجل النقاط", fr: "Journal des points", en: "Points log" },
  empty: {
    ar: "لا توجد فحوصات بعد — ابدأ بفحص منتجك الأول",
    fr: "Aucune analyse — commencez par scanner un produit",
    en: "No scans yet — start by scanning your first product",
  },
  noPoints: { ar: "لا توجد نقاط مسجلة بعد", fr: "Aucun point enregistré", en: "No points recorded yet" },
  viewAll: { ar: "عرض السجل الكامل", fr: "Voir tout l'historique", en: "View full history" },
  scanNow: { ar: "افحص الآن", fr: "Scanner", en: "Scan now" },
  score: { ar: "النتيجة", fr: "Score", en: "Score" },
} as const;

type Scan = {
  id: string;
  product_name: string;
  halal_status: string | null;
  overall_score: number | null;
  created_at: string;
};

type Claim = {
  id: string;
  kind: string;
  label: string | null;
  points_awarded: number;
  created_at: string;
};

const Reports = () => {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const tr = (k: keyof typeof L) => L[k][(lang as "ar" | "fr" | "en")] ?? L[k].en;

  const [loading, setLoading] = useState(true);
  const [scans, setScans] = useState<Scan[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [points, setPoints] = useState<{ points: number; level: number; streak_days: number } | null>(null);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/تسجيل-الدخول", { replace: true });
        return;
      }
      const [scansRes, claimsRes, pointsRes] = await Promise.all([
        supabase.from("scan_history").select("id, product_name, halal_status, overall_score, created_at")
          .eq("user_id", user.id).order("created_at", { ascending: false }).limit(100),
        supabase.from("reward_claims").select("id, kind, label, points_awarded, created_at")
          .eq("user_id", user.id).order("created_at", { ascending: false }).limit(30),
        supabase.from("user_points").select("points, level, streak_days")
          .eq("user_id", user.id).maybeSingle(),
      ]);
      setScans(scansRes.data || []);
      setClaims(claimsRes.data || []);
      setPoints(pointsRes.data);
      setLoading(false);
    })();
  }, [navigate]);

  const stats = useMemo(() => {
    const count = (pred: (s: Scan) => boolean) => scans.filter(pred).length;
    return {
      total: scans.length,
      halal: count((s) => s.halal_status === "حلال"),
      haram: count((s) => s.halal_status === "حرام"),
      suspicious: count((s) => !!s.halal_status && s.halal_status !== "حلال" && s.halal_status !== "حرام"),
    };
  }, [scans]);

  const statusStyle = (s: string | null) =>
    s === "حلال"
      ? "bg-safe text-safe-foreground"
      : s === "حرام"
        ? "bg-harmful text-harmful-foreground"
        : "bg-suspicious text-suspicious-foreground";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const statCards = [
    { icon: ScanLine, label: tr("totalScans"), value: stats.total, cls: "text-primary" },
    { icon: CheckCircle2, label: tr("halal"), value: stats.halal, cls: "text-safe" },
    { icon: XCircle, label: tr("haram"), value: stats.haram, cls: "text-harmful" },
    { icon: AlertTriangle, label: tr("suspicious"), value: stats.suspicious, cls: "text-suspicious" },
  ];

  const pointCards = [
    { icon: Star, label: tr("points"), value: points?.points ?? 0 },
    { icon: Trophy, label: tr("level"), value: points?.level ?? 1 },
    { icon: Flame, label: tr("streak"), value: points?.streak_days ?? 0 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{`${tr("title")} — HalalCheck AI`}</title>
        <meta name="description" content={tr("subtitle")} />
        <meta name="robots" content="noindex" />
      </Helmet>
      <AppHeader />

      <main className="container max-w-2xl px-4 py-6 pb-28">
        <header className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <BarChart3 className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">{tr("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{tr("subtitle")}</p>
        </header>

        {/* Scan stats */}
        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {statCards.map((c) => (
            <Card key={c.label}>
              <CardContent className="flex flex-col items-center gap-1 p-4 text-center">
                <c.icon className={cn("h-5 w-5", c.cls)} />
                <div className="text-2xl font-bold text-foreground">{c.value}</div>
                <div className="text-[11px] text-muted-foreground">{c.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Points stats */}
        <div className="mb-6 grid grid-cols-3 gap-3">
          {pointCards.map((c) => (
            <Card key={c.label} className="border-amber-500/20 bg-amber-500/5">
              <CardContent className="flex flex-col items-center gap-1 p-4 text-center">
                <c.icon className="h-5 w-5 text-amber-500" />
                <div className="text-2xl font-bold text-foreground">{c.value}</div>
                <div className="text-[11px] text-muted-foreground">{c.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent scans */}
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4 text-primary" />
              {tr("recentScans")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {scans.length === 0 ? (
              <div className="py-6 text-center">
                <p className="mb-3 text-sm text-muted-foreground">{tr("empty")}</p>
                <Button onClick={() => navigate("/")} className="gap-2">
                  <ScanLine className="h-4 w-4" />
                  {tr("scanNow")}
                </Button>
              </div>
            ) : (
              <>
                {scans.slice(0, 10).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-3 rounded-xl border bg-card p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-foreground">{s.product_name}</div>
                      <div className="mt-0.5 text-[11px] text-muted-foreground">
                        {new Date(s.created_at).toLocaleDateString(lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en")}
                        {s.overall_score != null && ` • ${tr("score")}: ${s.overall_score}/100`}
                      </div>
                    </div>
                    {s.halal_status && (
                      <Badge className={statusStyle(s.halal_status)}>{s.halal_status}</Badge>
                    )}
                  </div>
                ))}
                {scans.length > 10 && (
                  <Button asChild variant="outline" className="w-full gap-2">
                    <Link to="/سجل-الفحص">
                      <History className="h-4 w-4" />
                      {tr("viewAll")}
                    </Link>
                  </Button>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Points log */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Gift className="h-4 w-4 text-amber-500" />
              {tr("pointsLog")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {claims.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">{tr("noPoints")}</p>
            ) : (
              claims.map((c) => (
                <div key={c.id} className="flex items-center gap-3 rounded-xl border bg-card p-3">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-foreground">
                      {c.label || c.kind}
                    </div>
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      {new Date(c.created_at).toLocaleDateString(lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en")}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                    +{c.points_awarded}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Reports;
