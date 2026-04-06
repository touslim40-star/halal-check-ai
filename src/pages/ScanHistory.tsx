import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Helmet } from "react-helmet-async";
import { History, Heart, Trash2 } from "lucide-react";
import { toast } from "sonner";

const ScanHistory = () => {
  const { lang } = useLanguage();
  const [scans, setScans] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [tab, setTab] = useState<"history" | "favorites">("history");
  const [loading, setLoading] = useState(true);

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
