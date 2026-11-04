import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePremium } from "@/hooks/usePremium";
import AppHeader from "@/components/AppHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Helmet } from "react-helmet-async";
import { History, Heart, Trash2, FileDown, Crown, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import jsPDF from "jspdf";
import CertificateQR from "@/components/CertificateQR";

const ScanHistory = () => {
  const { lang } = useLanguage();
  const { isPremium } = usePremium();
  const [scans, setScans] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [tab, setTab] = useState<"history" | "favorites">("history");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const [scansRes, favsRes] = await Promise.all([
      supabase.from("scan_history").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50),
      supabase.from("favorites").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
    ]);
    setScans(scansRes.data || []);
    setFavorites(favsRes.data || []);
    setLoading(false);
  };

  const deleteScan = async (id: string) => {
    await supabase.from("scan_history").delete().eq("id", id);
    setScans(scans.filter(s => s.id !== id));
    toast.success(lang === "ar" ? "تم الحذف" : "Deleted");
  };

  const removeFav = async (id: string) => {
    await supabase.from("favorites").delete().eq("id", id);
    setFavorites(favorites.filter(f => f.id !== id));
    toast.success(lang === "ar" ? "تم الإزالة" : "Removed");
  };

  const statusColor = (s: string) =>
    s === "حلال" ? "bg-safe text-safe-foreground" :
    s === "حرام" ? "bg-harmful text-harmful-foreground" :
    "bg-suspicious text-suspicious-foreground";

  const exportPDF = async () => {
    if (!isPremium) return;
    setExporting(true);
    setExported(false);
    try {
      const rows = tab === "history" ? scans : favorites;
      const doc = new jsPDF();
      const title = lang === "ar"
        ? (tab === "history" ? "Sijil Fahs — HalalCheck AI" : "Mufaddalati — HalalCheck AI")
        : (tab === "history" ? "Scan History — HalalCheck AI" : "Favorites — HalalCheck AI");
      doc.setFontSize(16);
      doc.text(title, 14, 18);
      doc.setFontSize(10);
      doc.text(new Date().toLocaleString(), 14, 26);
      let y = 36;
      rows.forEach((it, i) => {
        if (y > 275) { doc.addPage(); y = 20; }
        doc.setFontSize(11);
        doc.text(`${i + 1}. ${(it.product_name || "").slice(0, 70)}`, 14, y);
        doc.setFontSize(9);
        const meta = [
          it.halal_status || "-",
          it.overall_score != null ? `${it.overall_score}/100` : "",
          new Date(it.created_at).toLocaleDateString(),
        ].filter(Boolean).join("  •  ");
        doc.text(meta, 14, y + 5);
        y += 12;
      });
      doc.save(`halalcheck-${tab}-${Date.now()}.pdf`);
      setExported(true);
      toast.success(lang === "ar" ? "✅ تم تصدير التقرير" : "✅ Export complete");
    } catch (e: any) {
      toast.error(e?.message || "Export failed");
    } finally {
      setExporting(false);
    }
  };

  const items = tab === "history" ? scans : favorites;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{lang === "ar" ? "سجل الفحوصات - HalalCheck" : "Scan History - HalalCheck"}</title>
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg py-6 px-4 pb-24">
        <h1 className="text-2xl font-bold text-center mb-4">
          {lang === "ar" ? "📋 سجل الفحوصات" : "📋 Scan History"}
        </h1>

        <div className="flex gap-2 mb-4">
          <Button variant={tab === "history" ? "default" : "outline"} className="flex-1 gap-2" onClick={() => setTab("history")}>
            <History className="h-4 w-4" /> {lang === "ar" ? "السجل" : "History"}
          </Button>
          <Button variant={tab === "favorites" ? "default" : "outline"} className="flex-1 gap-2" onClick={() => setTab("favorites")}>
            <Heart className="h-4 w-4" /> {lang === "ar" ? "المفضلة" : "Favorites"}
          </Button>
        </div>

        {/* Premium PDF export */}
        {items.length > 0 && (
          isPremium ? (
            <Button
              onClick={exportPDF}
              disabled={exporting}
              className="w-full gap-2 mb-4 bg-gradient-to-r from-yellow-500 to-amber-500 text-white hover:opacity-90"
            >
              {exporting ? <Loader2 className="h-4 w-4 animate-spin" />
                : exported ? <CheckCircle2 className="h-4 w-4" />
                : <FileDown className="h-4 w-4" />}
              {exporting
                ? (lang === "ar" ? "جارٍ التصدير..." : "Exporting...")
                : exported
                  ? (lang === "ar" ? "تم التصدير — تصدير مرة أخرى" : "Exported — export again")
                  : (lang === "ar" ? "📄 تصدير PDF" : "📄 Export PDF")}
            </Button>
          ) : (
            <Link to="/pricing" className="block mb-4">
              <div className="rounded-2xl border-2 border-dashed border-yellow-500/50 bg-yellow-500/5 p-4 flex items-center gap-3 hover:bg-yellow-500/10 transition">
                <Crown className="h-6 w-6 text-yellow-500 shrink-0" />
                <div className="flex-1 text-sm">
                  <div className="font-semibold">
                    {lang === "ar" ? "📄 تصدير PDF — Premium" : "📄 PDF Export — Premium"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {lang === "ar" ? "احفظ سجلك كملف PDF منسّق. ترقية لتفعيل الميزة." : "Save your history as a PDF. Upgrade to unlock."}
                  </div>
                </div>
              </div>
            </Link>
          )
        )}

        {!loading && items.length === 0 && (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              {lang === "ar" ? "لا توجد عناصر بعد" : "No items yet"}
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="flex-1">
                  <div className="font-medium">{item.product_name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    {item.halal_status && (
                      <Badge className={statusColor(item.halal_status)}>{item.halal_status}</Badge>
                    )}
                    {item.overall_score != null && (
                      <span className="text-xs text-muted-foreground">{item.overall_score}/100</span>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {new Date(item.created_at).toLocaleDateString(lang === "ar" ? "ar" : "en")}
                  </div>
                </div>
                {tab === "history" && <CertificateQR scanId={item.id} productName={item.product_name} lang={lang} />}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => tab === "history" ? deleteScan(item.id) : removeFav(item.id)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
};

export default ScanHistory;
