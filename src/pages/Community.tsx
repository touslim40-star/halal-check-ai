import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import type { Tables } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Helmet } from "react-helmet-async";
import { Users, Plus, ThumbsUp, AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";

type CommunityProduct = Tables<"community_products">;\ntype VoteType = "halal" | "suspicious" | "haram";\n\nconst Community = () => {
  const { lang } = useLanguage();
  const [products, setProducts] = useState<CommunityProduct[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newBrand, setNewBrand] = useState("");
  const [newBarcode, setNewBarcode] = useState("");
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    loadProducts();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  const loadProducts = async () => {
    const { data } = await supabase
      .from("community_products")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    setProducts(data || []);
  };

  const addProduct = async () => {
    if (!user) { toast.error(lang === "ar" ? "سجل دخول أولاً" : "Sign in first"); return; }
    if (!newName.trim()) return;

    const { error } = await supabase.from("community_products").insert({
      user_id: user.id,
      product_name: newName,
      brand: newBrand || null,
      barcode: newBarcode || null,
    });
    if (error) { toast.error(error.message); return; }
    toast.success(lang === "ar" ? "تمت الإضافة! +10 نقاط" : "Added! +10 points");
    setNewName(""); setNewBrand(""); setNewBarcode(""); setShowAdd(false);
    loadProducts();
  };

  const vote = async (productId: string, voteType: VoteType) => {
    if (!user) { toast.error(lang === "ar" ? "سجل دخول أولاً" : "Sign in first"); return; }

    const { error } = await supabase.from("community_votes").upsert({
      user_id: user.id,
      product_id: productId,
      vote: voteType,
    }, { onConflict: "user_id,product_id" });
    
    if (error) { toast.error(error.message); return; }
    toast.success(lang === "ar" ? "تم التصويت! +5 نقاط" : "Voted! +5 points");
    loadProducts();
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{lang === "ar" ? "المجتمع - HalalCheck" : "Community - HalalCheck"}</title>
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg py-6 px-4 pb-24 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            {lang === "ar" ? "👥 المجتمع" : "👥 Community"}
          </h1>
          <Button size="sm" className="gap-1" onClick={() => setShowAdd(!showAdd)}>
            {showAdd ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showAdd ? (lang === "ar" ? "إلغاء" : "Cancel") : (lang === "ar" ? "أضف منتج" : "Add Product")}
          </Button>
        </div>

        {showAdd && (
          <Card>
            <CardContent className="pt-4 space-y-3">
              <Input placeholder={lang === "ar" ? "اسم المنتج *" : "Product name *"} value={newName} onChange={e => setNewName(e.target.value)} />
              <Input placeholder={lang === "ar" ? "العلامة التجارية" : "Brand"} value={newBrand} onChange={e => setNewBrand(e.target.value)} />
              <Input placeholder={lang === "ar" ? "الباركود" : "Barcode"} value={newBarcode} onChange={e => setNewBarcode(e.target.value)} />
              <Button className="w-full" onClick={addProduct}>{lang === "ar" ? "إضافة المنتج" : "Add Product"}</Button>
            </CardContent>
          </Card>
        )}

        <p className="text-sm text-muted-foreground text-center">
          {lang === "ar" ? "ساعد المجتمع بإضافة منتجات والتصويت عليها" : "Help the community by adding products and voting"}
        </p>

        {products.length === 0 && (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              {lang === "ar" ? "لا توجد منتجات بعد. كن أول من يضيف!" : "No products yet. Be the first!"}
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          {products.map((p) => (
            <Card key={p.id}>
              <CardContent className="p-4">
                <div className="font-medium">{p.product_name}</div>
                {p.brand && <div className="text-sm text-muted-foreground">{p.brand}</div>}
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" className="flex-1 gap-1 text-xs border-safe/50 text-safe hover:bg-safe/10"
                    onClick={() => vote(p.id, "halal")}>
                    <ThumbsUp className="h-3 w-3" /> {lang === "ar" ? "حلال" : "Halal"} ({p.halal_votes})
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 gap-1 text-xs border-suspicious/50 text-suspicious hover:bg-suspicious/10"
                    onClick={() => vote(p.id, "suspicious")}>
                    <AlertTriangle className="h-3 w-3" /> {lang === "ar" ? "مشكوك" : "Suspicious"} ({p.suspicious_votes})
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 gap-1 text-xs border-harmful/50 text-harmful hover:bg-harmful/10"
                    onClick={() => vote(p.id, "haram")}>
                    <X className="h-3 w-3" /> {lang === "ar" ? "حرام" : "Haram"} ({p.haram_votes})
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Community;
