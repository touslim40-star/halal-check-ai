import { useEffect, useState } from "react";
import { ArrowLeftRight, ArrowUpRight, Info, PackageSearch, Scale, Trash2, X } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import AppHeader from "@/components/AppHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { clearComparisonProducts, getComparisonProducts, removeComparisonProduct, type ComparableProduct } from "@/lib/productCompare";

export default function ProductCompare() {
  const { lang } = useLanguage();
  const [products, setProducts] = useState<ComparableProduct[]>([]);
  const ar = lang === "ar";
  const fr = lang === "fr";
  const tr = (a: string, f: string, e: string) => ar ? a : fr ? f : e;

  useEffect(() => {
    const refresh = () => setProducts(getComparisonProducts());
    refresh();
    window.addEventListener("halalcheck:compare-updated", refresh);
    return () => window.removeEventListener("halalcheck:compare-updated", refresh);
  }, []);

  const statusLabel = (status: string) => {
    const value = status.toLocaleLowerCase();
    if (value.includes("حلال") || value === "halal") return tr("حلال", "Halal", "Halal");
    if (value.includes("حرام") || value === "haram") return tr("حرام", "Haram", "Haram");
    if (value.includes("unknown") || value.includes("غير معروف")) return tr("غير معروف", "Inconnu", "Unknown");
    return tr("يحتاج إلى تحقق", "À vérifier", "Needs verification");
  };
  const statusClass = (status: string) => {
    const value = status.toLocaleLowerCase();
    if (value.includes("حلال") || value === "halal") return "border-safe/30 bg-safe/10 text-safe";
    if (value.includes("حرام") || value === "haram") return "border-harmful/30 bg-harmful/10 text-harmful";
    return "border-suspicious/30 bg-suspicious/10 text-suspicious";
  };

  const summaryRows = [
    { key: "score", label: tr("جودة الأدلة", "Qualité des preuves", "Evidence quality"), render: (p: ComparableProduct) => <span className="font-black text-lg">{p.overall_score}/100</span> },
    { key: "confidence", label: tr("جودة الأدلة", "Qualité des preuves", "Evidence quality"), render: (p: ComparableProduct) => <span className="font-bold">{p.confidence == null ? "—" : `${p.confidence}%`}</span> },
    { key: "status", label: tr("الحالة المعروضة", "Statut affiché", "Displayed status"), render: (p: ComparableProduct) => <Badge variant="outline" className={statusClass(p.halal_status)}>{statusLabel(p.halal_status)}</Badge> },
    { key: "verification", label: tr("التحقق", "Vérification", "Verification"), render: (p: ComparableProduct) => <span className="text-xs font-semibold">{p.verification_status === "verified" ? tr("مصادر متوافقة", "Sources cohérentes", "Sources agree") : p.verification_status === "conflict" ? tr("تعارض", "Conflit", "Conflict") : tr("يحتاج مراجعة", "À revoir", "Needs review")}</span> },
    { key: "harmful", label: tr("مكونات صُنفت ضارة", "Ingrédients signalés", "Ingredients flagged as harmful"), render: (p: ComparableProduct) => <span className="text-sm">{p.harmful_ingredients.length ? p.harmful_ingredients.join("، ") : "—"}</span> },
    { key: "suspicious", label: tr("مكونات تحتاج تحققاً", "Ingrédients à vérifier", "Ingredients needing review"), render: (p: ComparableProduct) => <span className="text-sm">{p.suspicious_ingredients.length ? p.suspicious_ingredients.join("، ") : "—"}</span> },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>{tr("مقارنة المنتجات | HalalCheck AI", "Comparaison | HalalCheck AI", "Product comparison | HalalCheck AI")}</title></Helmet>
      <AppHeader />
      <main className="container max-w-7xl px-4 pb-24 pt-7" dir={ar ? "rtl" : "ltr"}>
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="secondary" className="mb-3 gap-1"><Scale className="h-3.5 w-3.5" />SMART COMPARE LAB</Badge>
            <h1 className="text-3xl font-black sm:text-4xl">{tr("مختبر المقارنة الذكية", "Laboratoire de comparaison", "Smart comparison lab")}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">{tr("قارن حتى 4 منتجات فحصتها، جنباً إلى جنب، قبل اتخاذ قرار الشراء.", "Comparez jusqu’à 4 produits analysés côte à côte avant de choisir.", "Compare up to four products you have scanned, side by side, before choosing.")}</p>
          </div>
          <div className="flex gap-2">
            <Link to="/"><Button variant="outline" className="gap-2"><ArrowLeftRight className="h-4 w-4" />{tr("افحص منتجاً", "Analyser un produit", "Scan a product")}</Button></Link>
            {products.length > 0 && <Button variant="ghost" className="gap-2 text-destructive" onClick={() => setProducts(clearComparisonProducts())}><Trash2 className="h-4 w-4" />{tr("مسح الكل", "Tout effacer", "Clear all")}</Button>}
          </div>
        </div>

        {products.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-primary/30 bg-gradient-to-br from-card to-primary/5 p-8 text-center">
            <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary"><PackageSearch className="h-8 w-8" /></span>
            <h2 className="text-xl font-black">{tr("لم تحفظ أي منتج للمقارنة بعد", "Aucun produit enregistré", "No products saved yet")}</h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{tr("افحص منتجاً، ثم اضغط «أضف إلى المقارنة» في صفحة النتيجة. يمكنك الاحتفاظ بأربعة منتجات.", "Analysez un produit puis choisissez « Ajouter à la comparaison ». Quatre produits maximum.", "Scan a product, then tap “Add to comparison” on its results. You can keep up to four products.")}</p>
            <Link to="/" className="mt-5 inline-flex"><Button className="gap-2">{tr("ابدأ الفحص", "Commencer", "Start scanning")}<ArrowUpRight className="h-4 w-4" /></Button></Link>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-start gap-2 rounded-2xl border border-primary/20 bg-primary/5 p-3 text-xs leading-6 text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {tr("هذه مقارنة لنتائج التحليل المحفوظة وليست شهادة حلال أو ترتيباً قاطعاً للمنتجات. راجع مصادر التحقق عند وجود تعارض أو نقص في المعلومات.", "Cette comparaison résume les analyses enregistrées ; ce n’est ni une certification halal ni un classement définitif.", "This compares saved analysis outputs. It is not halal certification or a definitive product ranking. Review the evidence when information is incomplete or conflicting.")}
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {products.map((product) => (
                <article key={product.id} className="relative overflow-hidden rounded-2xl border border-primary/15 bg-card/90 p-4 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:shadow-xl">
                  <button type="button" onClick={() => setProducts(removeComparisonProduct(product.id))} aria-label={tr("إزالة المنتج", "Retirer le produit", "Remove product")} className="absolute end-3 top-3 rounded-full bg-muted p-1.5 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><X className="h-4 w-4" /></button>
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-cyan-500/10 text-primary"><PackageSearch className="h-5 w-5" /></div>
                  <h2 className="pe-7 text-base font-black">{product.product_name}</h2>
                  {product.brand && <p className="mt-1 text-xs text-muted-foreground">{product.brand}</p>}
                  <div className="mt-4 flex items-end justify-between gap-2">
                    <div><div className="text-3xl font-black tabular-nums">{product.overall_score}<span className="text-sm text-muted-foreground">/100</span></div><div className="text-[10px] text-muted-foreground">{tr("جودة الأدلة المسجلة", "Qualité des preuves enregistrée", "Recorded evidence quality")}</div></div>
                    <Badge variant="outline" className={statusClass(product.halal_status)}>{statusLabel(product.halal_status)}</Badge>
                  </div>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-to-r from-primary to-cyan-500" style={{ width: `${product.overall_score}%` }} /></div>
                  <p className="mt-3 text-xs text-muted-foreground">{tr("جودة الأدلة", "Qualité des preuves", "Evidence quality")}: {product.confidence == null ? "—" : `${product.confidence}%`}</p>
                </article>
              ))}
            </div>
            <section className="mt-7 overflow-hidden rounded-2xl border bg-card">
              <div className="border-b bg-muted/40 p-4"><h2 className="font-black">{tr("جدول المقارنة", "Tableau comparatif", "Comparison table")}</h2><p className="mt-1 text-xs text-muted-foreground">{tr("التمرير الأفقي متاح على الهاتف.", "Défilement horizontal sur mobile.", "Swipe horizontally on mobile.")}</p></div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-start text-sm">
                  <thead><tr className="border-b"><th className="w-44 p-3 text-start text-xs font-bold text-muted-foreground">{tr("المعيار", "Critère", "Metric")}</th>{products.map((p) => <th key={p.id} className="p-3 text-start font-bold">{p.product_name}</th>)}</tr></thead>
                  <tbody>{summaryRows.map((row) => <tr key={row.key} className="border-b last:border-0"><th className="w-44 bg-muted/30 p-3 text-start text-xs font-bold text-muted-foreground">{row.label}</th>{products.map((p) => <td key={p.id} className="max-w-[260px] p-3 align-top">{row.render(p)}</td>)}</tr>)}</tbody>
                </table>
              </div>
            </section>
          </>
        )}
        <div className="mt-6 text-center text-[11px] text-muted-foreground">{tr("تُحفظ عناصر المقارنة محلياً على هذا الجهاز فقط، ويمكنك حذفها في أي وقت.", "Les comparaisons restent sur cet appareil et peuvent être supprimées à tout moment.", "Comparison items are stored locally on this device and can be deleted at any time.")}</div>
      </main>
    </div>
  );
}
