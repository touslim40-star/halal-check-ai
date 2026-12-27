import { useMemo, useState, type FormEvent } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  ArrowUpRight, Check, CheckCircle2, Circle, ClipboardList, Package,
  Plus, ScanLine, Search, ShoppingBasket, Sparkles, Trash2, Utensils,
  FlaskConical, MoreHorizontal, X,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";

type BasketCategory = "food" | "cosmetic" | "other";
type BasketStatus = "pending" | "reviewed";
type BasketItem = {
  id: string;
  name: string;
  brand: string;
  category: BasketCategory;
  status: BasketStatus;
  createdAt: number;
};

type FilterType = "all" | "pending" | "reviewed";
const STORAGE_KEY = "halalcheck-smart-basket-v1";

function loadItems(): BasketItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is BasketItem =>
      Boolean(
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.brand === "string" &&
        ["food", "cosmetic", "other"].includes(item.category) &&
        ["pending", "reviewed"].includes(item.status) &&
        typeof item.createdAt === "number"
      )
    ).slice(0, 100);
  } catch {
    return [];
  }
}

const makeId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function SmartBasket() {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const fr = lang === "fr";
  const rtl = ar || lang === "ur" || lang === "fa" || lang === "he";
  const tr = (a: string, f: string, e: string) => ar ? a : fr ? f : e;

  const [items, setItems] = useState<BasketItem[]>(loadItems);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<BasketCategory>("food");
  const [filter, setFilter] = useState<FilterType>("all");
  const [query, setQuery] = useState("");

  // The list is intentionally stored on this device; no account or server is required.
  useState(() => {
    try {
      const initial = loadItems();
      return initial;
    } catch {
      return [];
    }
  });

  ReactUsePersist(items);

  const reviewedCount = items.filter((item) => item.status === "reviewed").length;
  const pendingCount = items.length - reviewedCount;
  const progress = items.length ? Math.round((reviewedCount / items.length) * 100) : 0;

  const visibleItems = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return items.filter((item) => {
      const matchesFilter = filter === "all" || item.status === filter;
      const matchesQuery = !needle || `${item.name} ${item.brand}`.toLocaleLowerCase().includes(needle);
      return matchesFilter && matchesQuery;
    }).sort((a, b) => b.createdAt - a.createdAt);
  }, [items, filter, query]);

  const addItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    if (items.length >= 100) {
      window.alert(tr("وصلت إلى الحد الأقصى: 100 منتج في القائمة.", "Limite atteinte : 100 produits maximum.", "You've reached the 100-item list limit."));
      return;
    }
    setItems((current) => [{
      id: makeId(),
      name: cleanName.slice(0, 100),
      brand: brand.trim().slice(0, 80),
      category,
      status: "pending",
      createdAt: Date.now(),
    }, ...current]);
    setName("");
    setBrand("");
    setCategory("food");
  };

  const toggleReviewed = (id: string) => {
    setItems((current) => current.map((item) =>
      item.id === id ? { ...item, status: item.status === "reviewed" ? "pending" : "reviewed" } : item
    ));
  };

  const removeItem = (id: string) => setItems((current) => current.filter((item) => item.id !== id));

  const clearItems = () => {
    if (!items.length) return;
    const confirmed = window.confirm(tr("هل تريد مسح جميع عناصر القائمة؟", "Supprimer tous les éléments de la liste ?", "Clear every item from your list?"));
    if (confirmed) setItems([]);
  };

  const categoryName = (value: BasketCategory) =>
    value === "food" ? tr("غذائي", "Alimentaire", "Food")
      : value === "cosmetic" ? tr("تجميل", "Cosmétique", "Cosmetics")
      : tr("أخرى", "Autre", "Other");

  const categoryIcon = (value: BasketCategory) =>
    value === "food" ? Utensils : value === "cosmetic" ? FlaskConical : Package;

  const filters: { id: FilterType; label: string; count: number }[] = [
    { id: "all", label: tr("الكل", "Tout", "All"), count: items.length },
    { id: "pending", label: tr("بانتظار الفحص", "À analyser", "To review"), count: pendingCount },
    { id: "reviewed", label: tr("تمت المراجعة", "Examinés", "Reviewed"), count: reviewedCount },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{tr("سلة الحلال الذكية | HalalCheck AI", "Panier halal intelligent | HalalCheck AI", "Smart Halal Basket | HalalCheck AI")}</title>
        <meta name="description" content={tr("نظّم مشترياتك وتابع المنتجات التي تحتاج إلى فحص قبل الشراء.", "Organisez vos achats et suivez les produits à analyser avant l'achat.", "Organize your shopping and track products you want to review before buying.")} />
      </Helmet>
      <AppHeader />
      <main className="container max-w-3xl px-4 pb-28 pt-5 sm:pt-8" dir={rtl ? "rtl" : "ltr"}>
        <section className="relative isolate mb-5 overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950 p-5 text-white shadow-xl sm:p-7">
          <div aria-hidden="true" className="pointer-events-none absolute -end-12 -top-16 -z-10 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 start-1/3 -z-10 h-52 w-52 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="mb-5 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold tracking-wide text-emerald-100">
              <Sparkles className="h-3.5 w-3.5" />
              {tr("رفيق التسوق الذكي", "VOTRE COMPAGNON D’ACHAT", "YOUR SMART SHOPPING COMPANION")}
            </span>
            <ShoppingBasket className="h-8 w-8 text-emerald-200" />
          </div>
          <h1 className="text-2xl font-black leading-tight sm:text-3xl">
            {tr("سلة الحلال الذكية", "Mon panier halal intelligent", "My Smart Halal Basket")}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-7 text-emerald-50/85">
            {tr("حضّر قائمة مشترياتك، وأضف ما تريد فحصه، وتابع ما راجعته قبل أن تضعه في سلتك.", "Préparez votre liste, ajoutez les produits à analyser et suivez ceux que vous avez examinés avant l’achat.", "Build your shopping list, add products to review, and keep track of what you've checked before buying.")}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/?scan=photo" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-emerald-950 shadow transition hover:-translate-y-0.5 hover:bg-emerald-50">
              <ScanLine className="h-4 w-4" />
              {tr("افحص منتجاً", "Analyser un produit", "Scan a product")}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link to="/search" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/15">
              <Search className="h-4 w-4" />
              {tr("ابحث عن منتج", "Rechercher un produit", "Find a product")}
            </Link>
          </div>
        </section>

        <section className="mb-5 grid grid-cols-3 gap-2 sm:gap-3" aria-label={tr("ملخص القائمة", "Résumé de la liste", "List summary")}>
          <div className="rounded-2xl border bg-card p-3 shadow-sm sm:p-4">
            <div className="mb-2 flex items-center gap-1.5 text-muted-foreground"><ClipboardList className="h-4 w-4" /><span className="text-[10px] font-semibold sm:text-xs">{tr("الإجمالي", "Total", "Total")}</span></div>
            <p className="text-2xl font-black tabular-nums">{items.length}</p>
          </div>
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-3 shadow-sm sm:p-4">
            <div className="mb-2 flex items-center gap-1.5 text-amber-700 dark:text-amber-300"><Circle className="h-4 w-4" /><span className="text-[10px] font-semibold sm:text-xs">{tr("بانتظارك", "À voir", "To review")}</span></div>
            <p className="text-2xl font-black tabular-nums">{pendingCount}</p>
          </div>
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3 shadow-sm sm:p-4">
            <div className="mb-2 flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="h-4 w-4" /><span className="text-[10px] font-semibold sm:text-xs">{tr("راجعتها", "Examinés", "Reviewed")}</span></div>
            <p className="text-2xl font-black tabular-nums">{reviewedCount}</p>
          </div>
        </section>

        <section className="mb-5 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-black">{tr("تقدّم مراجعة قائمتك", "Progression de votre liste", "Your review progress")}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{tr("علّم المنتجات التي راجعتها لتتابع ما تبقّى.", "Cochez les produits examinés pour voir ce qu’il reste.", "Mark reviewed items to keep track of what's left.")}</p>
            </div>
            <span className="text-lg font-black tabular-nums text-primary">{progress}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </section>

        <section className="mb-5 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><Plus className="h-5 w-5" /></span>
            <div>
              <h2 className="font-black">{tr("أضف منتجاً إلى قائمتك", "Ajouter un produit", "Add an item")}</h2>
              <p className="text-xs text-muted-foreground">{tr("اكتب الاسم، ويمكنك إضافة العلامة التجارية.", "Saisissez le nom et, si besoin, la marque.", "Enter a product name and optionally its brand.")}</p>
            </div>
          </div>
          <form onSubmit={addItem} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold">{tr("اسم المنتج", "Nom du produit", "Product name")} *</span>
                <input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required placeholder={tr("مثلاً: شوكولاتة...", "Ex. : chocolat...", "e.g. Chocolate...")} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold">{tr("العلامة التجارية", "Marque", "Brand")} <span className="font-normal text-muted-foreground">({tr("اختياري", "facultatif", "optional")})</span></span>
                <input value={brand} onChange={(event) => setBrand(event.target.value)} maxLength={80} placeholder={tr("اسم الشركة أو العلامة", "Nom de la marque", "Brand or company")} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" />
              </label>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="min-w-0 flex-1">
                <span className="mb-1.5 block text-xs font-bold">{tr("نوع المنتج", "Catégorie", "Category")}</span>
                <select value={category} onChange={(event) => setCategory(event.target.value as BasketCategory)} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15">
                  <option value="food">{tr("منتج غذائي", "Produit alimentaire", "Food product")}</option>
                  <option value="cosmetic">{tr("منتج تجميلي", "Produit cosmétique", "Cosmetic product")}</option>
                  <option value="other">{tr("منتج آخر", "Autre produit", "Other product")}</option>
                </select>
              </label>
              <button type="submit" disabled={!name.trim()} className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">
                <Plus className="h-4 w-4" />{tr("إضافة للقائمة", "Ajouter à la liste", "Add to list")}
              </button>
            </div>
          </form>
        </section>

        <section>
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-black">{tr("قائمة مشترياتك", "Votre liste d’achats", "Your shopping list")}</h2>
              <p className="text-xs text-muted-foreground">{tr("رتّب المنتجات وتابع حالة مراجعتها.", "Organisez vos produits et suivez leur examen.", "Organize products and track their review status.")}</p>
            </div>
            {items.length > 0 && <button type="button" onClick={clearItems} className="inline-flex items-center gap-1 self-start text-xs font-bold text-destructive hover:underline"><Trash2 className="h-3.5 w-3.5" />{tr("مسح القائمة", "Vider la liste", "Clear list")}</button>}
          </div>

          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {filters.map((item) => (
              <button key={item.id} type="button" onClick={() => setFilter(item.id)} className={`shrink-0 rounded-full border px-3 py-2 text-xs font-bold transition ${filter === item.id ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:border-primary/40"}`}>
                {item.label} <span className="ms-1 opacity-75">{item.count}</span>
              </button>
            ))}
          </div>

          {items.length > 0 && (
            <label className="relative mb-3 block">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr("ابحث في قائمتك...", "Rechercher dans la liste...", "Search your list...")} className="h-11 w-full rounded-xl border border-input bg-card ps-10 pe-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
              {query && <button type="button" onClick={() => setQuery("")} aria-label={tr("مسح البحث", "Effacer la recherche", "Clear search")} className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"><X className="h-4 w-4" /></button>}
            </label>
          )}

          {visibleItems.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-primary/25 bg-gradient-to-br from-card to-primary/5 px-5 py-9 text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><ShoppingBasket className="h-7 w-7" /></span>
              <h3 className="font-black">{items.length === 0 ? tr("قائمتك جاهزة للانطلاق", "Votre liste est prête", "Your basket is ready") : tr("لا توجد نتائج مطابقة", "Aucun résultat", "No matching items")}</h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{items.length === 0 ? tr("أضف أول منتج تفكر في شرائه، ثم راجعه قبل أن تختاره.", "Ajoutez le premier produit que vous envisagez d’acheter, puis examinez-le avant de choisir.", "Add the first product you're considering, then review it before you choose.") : tr("جرّب تغيير كلمة البحث أو الفلتر.", "Essayez un autre mot ou filtre.", "Try another search term or filter.")}</p>
              {items.length === 0 && <Link to="/?scan=photo" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground"><ScanLine className="h-4 w-4" />{tr("ابدأ بفحص منتج", "Analyser un produit", "Start with a scan")}</Link>}
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleItems.map((item) => {
                const Icon = categoryIcon(item.category);
                const done = item.status === "reviewed";
                return (
                  <article key={item.id} className={`flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-sm transition hover:border-primary/30 sm:p-4 ${done ? "opacity-80" : ""}`}>
                    <button type="button" onClick={() => toggleReviewed(item.id)} aria-label={done ? tr("إعادته إلى قائمة الانتظار", "Remettre à vérifier", "Mark as pending") : tr("وضع علامة تمت المراجعة", "Marquer comme examiné", "Mark as reviewed")} className={`shrink-0 rounded-full transition ${done ? "text-emerald-600" : "text-muted-foreground hover:text-primary"}`}>
                      {done ? <CheckCircle2 className="h-6 w-6" /> : <Circle className="h-6 w-6" />}
                    </button>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground"><Icon className="h-5 w-5" /></span>
                    <div className="min-w-0 flex-1">
                      <h3 className={`truncate text-sm font-bold ${done ? "text-muted-foreground line-through" : ""}`}>{item.name}</h3>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.brand ? `${item.brand} · ` : ""}{categoryName(item.category)}</p>
                    </div>
                    <span className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold sm:inline-flex ${done ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>
                      {done ? tr("تمت المراجعة", "Examiné", "Reviewed") : tr("بانتظار الفحص", "À analyser", "To review")}
                    </span>
                    <button type="button" onClick={() => removeItem(item.id)} aria-label={tr("حذف المنتج", "Supprimer le produit", "Delete item")} className="shrink-0 rounded-lg p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside className="mt-5 flex gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 text-xs leading-6 text-muted-foreground">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>{tr("مهم: علامة «تمت المراجعة» تعني أنك راجعت المنتج فقط، ولا تعني أنه حاصل على شهادة حلال أو أن التطبيق ضمن سلامته. اعتمد على نتيجة الفحص ومصادرها، وتحقق من الشهادات الرسمية عند الحاجة.", "Important : « Examiné » signifie seulement que vous avez consulté le produit. Cela ne constitue pas une certification halal. Vérifiez les preuves et les certificats officiels lorsque nécessaire.", "Important: “Reviewed” only means you have reviewed the product. It does not mean the product is halal-certified or guaranteed safe. Check the scan evidence and official certificates when needed.")}</p>
        </aside>
        <p className="mt-4 text-center text-[11px] text-muted-foreground">{tr("تُحفظ قائمتك محلياً على هذا الجهاز فقط، ولا تُرسل إلى الخادم.", "Votre liste est enregistrée localement sur cet appareil et n’est pas envoyée au serveur.", "Your list is stored locally on this device and is not sent to the server.")}</p>
      </main>
    </div>
  );
}

function ReactUsePersist(items: BasketItem[]) {
  usePersistEffect(items);
}

function usePersistEffect(items: BasketItem[]) {
  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Keep the current session usable if browser storage is unavailable.
    }
  }, [items]);
}

import React from "react";
