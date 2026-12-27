import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Search, ShieldCheck, ShieldAlert, ShieldQuestion, Package, Beaker, Building2, Loader2, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import AppHeader from "@/components/AppHeader";
import { ingredientPages } from "@/data/ingredientPages";

type Tab = "products" | "ingredients" | "companies";

interface ProductHit { id: string; name: string; brand?: string | null; barcode?: string | null; image_url?: string | null; source: "local" | "community" | "off"; status?: "halal" | "haram" | "suspicious" | "unknown"; }
interface CompanyHit { brand: string; count: number; }

const STR = {
  ar: {
    title: "محرك البحث الحلال العالمي",
    subtitle: "ابحث في ملايين المنتجات والمكونات والشركات",
    placeholder: "ابحث عن منتج، مكوّن (E471)، أو شركة...",
    tabs: { products: "المنتجات", ingredients: "المكونات", companies: "الشركات" },
    empty: "ابدأ البحث بكتابة اسم منتج أو مكوّن",
    noResults: "لا توجد نتائج. جرّب كلمات أخرى.",
    searching: "جاري البحث...",
    source: { local: "قاعدة بياناتنا", community: "المجتمع", off: "Open Food Facts" },
    status: { halal: "حلال", haram: "حرام", suspicious: "مشبوه", unknown: "غير معروف" },
    analyze: "تحليل",
    viewDetails: "عرض التفاصيل",
  },
  fr: {
    title: "Moteur de recherche Halal mondial",
    subtitle: "Cherchez parmi des millions de produits, ingrédients et marques",
    placeholder: "Cherchez un produit, ingrédient (E471) ou marque...",
    tabs: { products: "Produits", ingredients: "Ingrédients", companies: "Marques" },
    empty: "Commencez par taper un nom de produit ou ingrédient",
    noResults: "Aucun résultat. Essayez d'autres mots-clés.",
    searching: "Recherche...",
    source: { local: "Notre base", community: "Communauté", off: "Open Food Facts" },
    status: { halal: "Halal", haram: "Haram", suspicious: "Douteux", unknown: "Inconnu" },
    analyze: "Analyser",
    viewDetails: "Voir détails",
  },
  en: {
    title: "Global Halal Search Engine",
    subtitle: "Search millions of products, ingredients and brands",
    placeholder: "Search a product, ingredient (E471) or brand...",
    tabs: { products: "Products", ingredients: "Ingredients", companies: "Brands" },
    empty: "Start by typing a product or ingredient name",
    noResults: "No results. Try other keywords.",
    searching: "Searching...",
    source: { local: "Our database", community: "Community", off: "Open Food Facts" },
    status: { halal: "Halal", haram: "Haram", suspicious: "Doubtful", unknown: "Unknown" },
    analyze: "Analyze",
    viewDetails: "View details",
  },
};

const statusIcon = (s?: string) => s === "halal" ? ShieldCheck : s === "haram" ? ShieldAlert : ShieldQuestion;
const statusClr = (s?: string) => s === "halal" ? "text-safe bg-safe/10" : s === "haram" ? "text-harmful bg-harmful/10" : s === "suspicious" ? "text-suspicious bg-suspicious/10" : "text-muted-foreground bg-muted";

const HalalSearch = () => {
  const { lang } = useLanguage();
  const displayLang = lang === "ar" || lang === "fr" ? lang : "en";
  const t = STR[displayLang];
  const navigate = useNavigate();
  const [sp, setSp] = useSearchParams();
  const [tab, setTab] = useState<Tab>("products");
  const [q, setQ] = useState(sp.get("q") || "");
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<ProductHit[]>([]);
  const [companies, setCompanies] = useState<CompanyHit[]>([]);

  const ingredients = useMemo(() => {
    if (!q.trim()) return [];
    const needle = q.trim().toLowerCase();
    return ingredientPages.filter((i) =>
      i.code.toLowerCase().includes(needle) ||
      i.name.ar.toLowerCase().includes(needle) ||
      i.name.fr.toLowerCase().includes(needle) ||
      i.name.en.toLowerCase().includes(needle) ||
      i.slug.toLowerCase().includes(needle)
    );
  }, [q]);

  const runSearch = async (term: string) => {
    if (!term.trim()) { setProducts([]); setCompanies([]); return; }
    setLoading(true);
    try {
      const safe = term.replace(/[,()%]/g, " ").trim();
      const [{ data: local }, { data: community }] = await Promise.all([
        supabase.from("products").select("id,name,brand,barcode,image_url,analysis_cache").or(`name.ilike.%${safe}%,brand.ilike.%${safe}%,barcode.eq.${safe}`).limit(15),
        supabase.from("community_products").select("id,product_name,brand,barcode,image_url,halal_votes,haram_votes,suspicious_votes").or(`product_name.ilike.%${safe}%,brand.ilike.%${safe}%`).limit(15),
      ]);

      const localHits: ProductHit[] = (local || []).map((p: any) => ({
        id: p.id, name: p.name, brand: p.brand, barcode: p.barcode, image_url: p.image_url,
        source: "local",
        status: p.analysis_cache?.overall_status || "unknown",
      }));
      const commHits: ProductHit[] = (community || []).map((p: any) => {
        const h = p.halal_votes || 0, hr = p.haram_votes || 0, s = p.suspicious_votes || 0;
        const max = Math.max(h, hr, s);
        const status = max === 0 ? "unknown" : h === max ? "halal" : hr === max ? "haram" : "suspicious";
        return { id: p.id, name: p.product_name, brand: p.brand, barcode: p.barcode, image_url: p.image_url, source: "community" as const, status };
      });

      // Open Food Facts fallback
      let offHits: ProductHit[] = [];
      try {
        const r = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(safe)}&json=1&page_size=10`);
        const j = await r.json();
        offHits = (j.products || []).slice(0, 10).map((p: any) => ({
          id: `off-${p.code}`,
          name: p.product_name || p.generic_name || p.code,
          brand: p.brands,
          barcode: p.code,
          image_url: p.image_small_url,
          source: "off" as const,
          status: "unknown" as const,
        })).filter((p: ProductHit) => p.name);
      } catch { /* ignore */ }

      const all = [...localHits, ...commHits, ...offHits];
      setProducts(all);

      // Companies = unique brands
      const map = new Map<string, number>();
      all.forEach((p) => { if (p.brand) { const k = p.brand.split(",")[0].trim(); map.set(k, (map.get(k) || 0) + 1); } });
      setCompanies(Array.from(map.entries()).map(([brand, count]) => ({ brand, count })).sort((a, b) => b.count - a.count));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (q) { runSearch(q); setSp({ q }, { replace: true }); } else { setSp({}, { replace: true }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSp(q ? { q } : {}, { replace: true });
    runSearch(q);
  };

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": `${t.title} — ${q || ""}`.trim(),
    "itemListElement": products.slice(0, 10).map((p, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "item": { "@type": "Product", "name": p.name, "brand": p.brand || undefined, "gtin": p.barcode || undefined },
    })),
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{lang === "ar" ? "محرك البحث الحلال العالمي | HalalCheck AI" : lang === "fr" ? "Moteur de recherche Halal mondial | HalalCheck AI" : "Global Halal Search Engine | HalalCheck AI"}</title>
        <meta name="description" content={t.subtitle} />
        <link rel="canonical" href={`https://halal-check-insight.lovable.app/search${q ? `?q=${encodeURIComponent(q)}` : ""}`} />
        <meta property="og:title" content={`${t.title} | HalalCheck AI`} />
        <meta property="og:description" content={t.subtitle} />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "HalalCheck AI",
          "url": "https://halal-check-insight.lovable.app/",
          "potentialAction": {
            "@type": "SearchAction",
            "target": "https://halal-check-insight.lovable.app/search?q={search_term_string}",
            "query-input": "required name=search_term_string"
          }
        })}</script>
        {products.length > 0 && (
          <script type="application/ld+json">{JSON.stringify(itemListJsonLd)}</script>
        )}
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-4 space-y-4">
        <header className="text-center">
          <h1 className="text-xl font-bold text-foreground">🌍 {t.title}</h1>
          <p className="text-xs text-muted-foreground mt-1">{t.subtitle}</p>
        </header>

        <form onSubmit={onSubmit} className="flex gap-2 sticky top-14 z-10 bg-background/95 backdrop-blur py-2">
          <div className="flex-1 relative">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              autoFocus
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.placeholder}
              className="w-full ps-9 pe-3 py-3 rounded-xl border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <button type="submit" disabled={loading} className="px-4 rounded-xl bg-primary text-primary-foreground text-sm font-semibold active:scale-95 disabled:opacity-50">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </button>
        </form>

        <div className="grid grid-cols-3 gap-1 p-1 bg-muted rounded-xl">
          {(["products", "ingredients", "companies"] as Tab[]).map((k) => {
            const Icon = k === "products" ? Package : k === "ingredients" ? Beaker : Building2;
            return (
              <button key={k} onClick={() => setTab(k)} className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${tab === k ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
                <Icon className="w-3.5 h-3.5" />
                {t.tabs[k]}
              </button>
            );
          })}
        </div>

        {loading && <p className="text-center text-sm text-muted-foreground py-6">{t.searching}</p>}

        {!loading && !q && <p className="text-center text-sm text-muted-foreground py-10">{t.empty}</p>}

        {!loading && q && tab === "products" && (
          <div className="space-y-2">
            {products.length === 0 ? <p className="text-center text-sm text-muted-foreground py-6">{t.noResults}</p> : products.map((p) => {
              const Icon = statusIcon(p.status);
              return (
                <article key={`${p.source}-${p.id}`} className="rounded-xl border bg-card p-3 flex gap-3 items-center">
                  {p.image_url ? <img src={p.image_url} alt={p.name} loading="lazy" className="w-14 h-14 rounded-lg object-cover bg-muted" /> : <div className="w-14 h-14 rounded-lg bg-muted flex items-center justify-center"><Package className="w-6 h-6 text-muted-foreground" /></div>}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm text-foreground truncate">{p.name}</h3>
                    {p.brand && <p className="text-xs text-muted-foreground truncate">{p.brand}</p>}
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${statusClr(p.status)}`}>
                        <Icon className="w-3 h-3" />{t.status[p.status || "unknown"]}
                      </span>
                      <span className="text-[10px] text-muted-foreground">· {t.source[p.source]}</span>
                    </div>
                  </div>
                  <button onClick={() => navigate(`/?barcode=${p.barcode || ""}&name=${encodeURIComponent(p.name)}`)} className="text-xs font-semibold text-primary px-2 py-1 rounded-lg hover:bg-primary/10">{t.analyze}</button>
                </article>
              );
            })}
          </div>
        )}

        {!loading && q && tab === "ingredients" && (
          <div className="space-y-2">
            {ingredients.length === 0 ? <p className="text-center text-sm text-muted-foreground py-6">{t.noResults}</p> : ingredients.map((i) => {
              const Icon = statusIcon(i.status);
              return (
                <Link key={i.slug} to={`/${i.slug}`} className="rounded-xl border bg-card p-3 flex gap-3 items-center hover:bg-muted/40">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${statusClr(i.status)}`}><Icon className="w-5 h-5" /></div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm text-foreground">{i.code} — {i.name[displayLang]}</h3>
                    <p className="text-xs text-muted-foreground truncate">{i.origin[displayLang]}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground" />
                </Link>
              );
            })}
          </div>
        )}

        {!loading && q && tab === "companies" && (
          <div className="space-y-2">
            {companies.length === 0 ? <p className="text-center text-sm text-muted-foreground py-6">{t.noResults}</p> : companies.map((c) => (
              <button key={c.brand} onClick={() => { setQ(c.brand); setTab("products"); runSearch(c.brand); }} className="w-full rounded-xl border bg-card p-3 flex items-center gap-3 text-start hover:bg-muted/40">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center"><Building2 className="w-5 h-5 text-primary" /></div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm text-foreground">{c.brand}</h3>
                  <p className="text-xs text-muted-foreground">{c.count} {lang === "ar" ? "منتج" : lang === "fr" ? "produits" : "products"}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default HalalSearch;
