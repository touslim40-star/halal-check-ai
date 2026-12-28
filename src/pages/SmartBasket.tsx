import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  ArrowUpRight, BadgeCheck, CheckCircle2, Circle, ClipboardList, Crown,
  Download, FlaskConical, ListPlus, Lock, Package, Plus, ScanLine, Search,
  Share2, ShoppingBasket, Sparkles, Trash2, Utensils, Wallet, X, Store, Route, Check, MapPin, TrendingDown,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePremium } from "@/hooks/usePremium";

type BasketCategory = "food" | "cosmetic" | "other";
type BasketStatus = "pending" | "reviewed";
type StoreOffer = { store: string; priceDzd: number; updatedAt: number };
type BasketItem = {
  id: string;
  name: string;
  brand: string;
  category: BasketCategory;
  status: BasketStatus;
  createdAt: number;
  quantity?: number;
  priceDzd?: number;
  note?: string;
  aisle?: string;
  purchased?: boolean;
  offers?: StoreOffer[];
};
type ShoppingList = {
  id: string;
  name: string;
  createdAt: number;
  items: BasketItem[];
  budgetDzd?: number;
  tripActive?: boolean;
  tripStartedAt?: number;
};
type BasketState = { lists: ShoppingList[]; activeListId: string };
type FilterType = "all" | "pending" | "reviewed";
const STORAGE_KEY = "halalcheck-smart-basket-v1";
const FREE_ITEM_LIMIT = 10;
const PAID_ITEM_LIMIT = 100;
const PREMIUM_LIST_LIMIT = 5;
const VIP_LIST_LIMIT = 20;

const makeId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const cleanString = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

function isBasketCategory(value: unknown): value is BasketCategory {
  return value === "food" || value === "cosmetic" || value === "other";
}

function cleanItems(value: unknown): BasketItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is BasketItem =>
    Boolean(
      item && typeof item === "object" &&
      typeof (item as BasketItem).id === "string" &&
      typeof (item as BasketItem).name === "string" &&
      typeof (item as BasketItem).brand === "string" &&
      isBasketCategory((item as BasketItem).category) &&
      ["pending", "reviewed"].includes((item as BasketItem).status) &&
      typeof (item as BasketItem).createdAt === "number"
    )
  ).slice(0, PAID_ITEM_LIMIT).map((item) => ({
    ...item,
    name: cleanString(item.name, 100),
    brand: cleanString(item.brand, 80),
    quantity: Number.isInteger(item.quantity) ? Math.min(99, Math.max(1, Number(item.quantity))) : 1,
    priceDzd: Number.isFinite(item.priceDzd) && Number(item.priceDzd) >= 0 ? Math.min(1_000_000_000, Number(item.priceDzd)) : undefined,
    note: cleanString(item.note, 240),
    aisle: cleanString(item.aisle, 60),
    purchased: item.purchased === true,
    offers: Array.isArray(item.offers)
      ? item.offers.filter((offer): offer is StoreOffer =>
          Boolean(offer && typeof offer.store === "string" && Number.isFinite(offer.priceDzd) && Number(offer.priceDzd) >= 0)
        ).slice(0, 20).map((offer) => ({
          store: cleanString(offer.store, 60),
          priceDzd: Math.min(1_000_000_000, Number(offer.priceDzd)),
          updatedAt: Number.isFinite(offer.updatedAt) ? Number(offer.updatedAt) : Date.now(),
        }))
      : [],
  }));
}

function createDefaultList(items: BasketItem[] = []): ShoppingList {
  return { id: makeId(), name: "قائمة مشترياتي", createdAt: Date.now(), items };
}

function loadBasket(): BasketState {
  const fallback = createDefaultList();
  if (typeof window === "undefined") return { lists: [fallback], activeListId: fallback.id };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { lists: [fallback], activeListId: fallback.id };
    const parsed: unknown = JSON.parse(raw);

    // Migrate the original v1 single-list array without losing existing items.
    if (Array.isArray(parsed)) {
      const migrated = createDefaultList(cleanItems(parsed));
      return { lists: [migrated], activeListId: migrated.id };
    }

    if (parsed && typeof parsed === "object" && Array.isArray((parsed as BasketState).lists)) {
      const source = (parsed as BasketState).lists;
      const lists = source.slice(0, VIP_LIST_LIMIT).filter((list): list is ShoppingList =>
        Boolean(
          list && typeof list.id === "string" && typeof list.name === "string" &&
          typeof list.createdAt === "number" && Array.isArray(list.items)
        )
      ).map((list) => ({
        id: list.id,
        name: cleanString(list.name, 50) || "Shopping list",
        createdAt: list.createdAt,
        items: cleanItems(list.items),
        budgetDzd: Number.isFinite(list.budgetDzd) && Number(list.budgetDzd) > 0
          ? Math.min(1_000_000_000, Number(list.budgetDzd))
          : undefined,
        tripActive: list.tripActive === true,
        tripStartedAt: Number.isFinite(list.tripStartedAt) ? Number(list.tripStartedAt) : undefined,
      }));
      const safeLists = lists.length ? lists : [fallback];
      const savedActiveId = cleanString((parsed as BasketState).activeListId, 80);
      return {
        lists: safeLists,
        activeListId: safeLists.some((list) => list.id === savedActiveId) ? savedActiveId : safeLists[0].id,
      };
    }
  } catch {
    // Corrupt or unavailable local storage must not prevent opening the page.
  }
  return { lists: [fallback], activeListId: fallback.id };
}

function formatDzd(value: number, locale: string) {
  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value) + " دج";
  } catch {
    return `${Math.round(value)} DZD`;
  }
}

export default function SmartBasket() {
  const { lang } = useLanguage();
  const { tier, isPremium, loading: subscriptionLoading } = usePremium();
  const ar = lang === "ar";
  const fr = lang === "fr";
  const rtl = ar || lang === "ur" || lang === "fa" || lang === "he";
  const locale = ar ? "ar-DZ" : fr ? "fr-DZ" : "en";
  const tr = (a: string, f: string, e: string) => ar ? a : fr ? f : e;
  const isVip = tier === "vip";
  const listLimit = isVip ? VIP_LIST_LIMIT : PREMIUM_LIST_LIMIT;
  const [basket, setBasket] = useState<BasketState>(loadBasket);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<BasketCategory>("food");
  const [quantity, setQuantity] = useState("1");
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [aisle, setAisle] = useState("");
  const [offerForItem, setOfferForItem] = useState<string | null>(null);
  const [offerStore, setOfferStore] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [newListName, setNewListName] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(basket));
    } catch {
      // Local-only storage is optional; keep this session usable if it is full or disabled.
    }
  }, [basket]);

  const activeList = basket.lists.find((list) => list.id === basket.activeListId) ?? basket.lists[0];
  const items = activeList?.items ?? [];
  const reviewedCount = items.filter((item) => item.status === "reviewed").length;
  const pendingCount = items.length - reviewedCount;
  const progress = items.length ? Math.round((reviewedCount / items.length) * 100) : 0;
  const purchasedCount = items.filter((item) => item.purchased).length;
  const tripProgress = items.length ? Math.round((purchasedCount / items.length) * 100) : 0;
  const comparedProductsCount = items.filter((item) => (item.offers?.length ?? 0) > 0).length;
  const pricedItems = items.filter((item) => typeof item.priceDzd === "number");
  const estimatedTotal = items.reduce((sum, item) => sum + (item.priceDzd ?? 0) * (item.quantity ?? 1), 0);
  const remainingBudget = activeList?.budgetDzd ? activeList.budgetDzd - estimatedTotal : null;
  const itemLimit = isPremium ? PAID_ITEM_LIMIT : FREE_ITEM_LIMIT;
  const canAddItem = items.length < itemLimit;
  const canCreateList = isPremium && basket.lists.length < listLimit;

  const visibleItems = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return items.filter((item) => {
      const matchesFilter = filter === "all" || item.status === filter;
      const matchesQuery = !needle || `${item.name} ${item.brand} ${item.note ?? ""}`.toLocaleLowerCase().includes(needle);
      return matchesFilter && matchesQuery;
    }).sort((a, b) => {
      if (activeList?.tripActive && Boolean(a.purchased) !== Boolean(b.purchased)) return a.purchased ? 1 : -1;
      if (activeList?.tripActive) {
        const aisleOrder = (a.aisle || categoryName(a.category)).localeCompare(b.aisle || categoryName(b.category), locale);
        if (aisleOrder !== 0) return aisleOrder;
      }
      return b.createdAt - a.createdAt;
    });
  }, [items, filter, query, activeList?.tripActive, locale]);

  const updateActiveList = (updater: (list: ShoppingList) => ShoppingList) => {
    setBasket((current) => ({
      ...current,
      lists: current.lists.map((list) => list.id === current.activeListId ? updater(list) : list),
    }));
  };

  const addItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    if (!canAddItem) return;
    const parsedQuantity = Number(quantity);
    const parsedPrice = price.trim() === "" ? undefined : Number(price);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1 || parsedQuantity > 99) return;
    if (isPremium && parsedPrice !== undefined && (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > 1_000_000_000)) return;

    const item: BasketItem = {
      id: makeId(),
      name: cleanName.slice(0, 100),
      brand: brand.trim().slice(0, 80),
      category,
      status: "pending",
      createdAt: Date.now(),
      ...(isPremium ? {
        quantity: parsedQuantity,
        priceDzd: parsedPrice,
        note: note.trim().slice(0, 240),
        aisle: aisle.trim().slice(0, 60),
      } : {}),
    };
    updateActiveList((list) => ({ ...list, items: [item, ...list.items].slice(0, PAID_ITEM_LIMIT) }));
    setName("");
    setBrand("");
    setCategory("food");
    setQuantity("1");
    setPrice("");
    setNote("");
    setAisle("");
  };

  const toggleReviewed = (id: string) => updateActiveList((list) => ({
    ...list,
    items: list.items.map((item) =>
      item.id === id ? { ...item, status: item.status === "reviewed" ? "pending" : "reviewed" } : item
    ),
  }));

  const removeItem = (id: string) => updateActiveList((list) => ({
    ...list,
    items: list.items.filter((item) => item.id !== id),
  }));

  const togglePurchased = (id: string) => updateActiveList((list) => ({
    ...list,
    items: list.items.map((item) => item.id === id ? { ...item, purchased: !item.purchased } : item),
  }));

  const toggleShoppingTrip = () => updateActiveList((list) => ({
    ...list,
    tripActive: !list.tripActive,
    tripStartedAt: !list.tripActive ? Date.now() : undefined,
  }));

  const addStoreOffer = (event: FormEvent<HTMLFormElement>, itemId: string) => {
    event.preventDefault();
    if (!isVip) return;
    const store = offerStore.trim().slice(0, 60);
    const amount = Number(offerPrice);
    if (!store || !Number.isFinite(amount) || amount < 0 || amount > 1_000_000_000) return;
    updateActiveList((list) => ({
      ...list,
      items: list.items.map((item) => {
        if (item.id !== itemId) return item;
        const offers = [...(item.offers ?? [])];
        const existing = offers.findIndex((offer) => offer.store.toLocaleLowerCase() === store.toLocaleLowerCase());
        const nextOffer = { store, priceDzd: amount, updatedAt: Date.now() };
        if (existing >= 0) offers[existing] = nextOffer;
        else offers.push(nextOffer);
        return { ...item, offers: offers.slice(0, 20) };
      }),
    }));
    setOfferStore("");
    setOfferPrice("");
    setOfferForItem(null);
  };

  const getBestOffer = (item: BasketItem) =>
    [...(item.offers ?? [])].sort((a, b) => a.priceDzd - b.priceDzd)[0] ?? null;

  const storeSavings = (item: BasketItem) => {
    const prices = (item.offers ?? []).map((offer) => offer.priceDzd);
    return prices.length > 1 ? Math.max(...prices) - Math.min(...prices) : 0;
  };

  const clearItems = () => {
    if (!items.length) return;
    if (window.confirm(tr("هل تريد مسح منتجات هذه القائمة فقط؟", "Vider uniquement cette liste ?", "Clear only this list?"))) {
      updateActiveList((list) => ({ ...list, items: [] }));
    }
  };

  const createList = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = newListName.trim();
    if (!isPremium || !cleanName || !canCreateList) return;
    const newList: ShoppingList = { id: makeId(), name: cleanName.slice(0, 50), createdAt: Date.now(), items: [] };
    setBasket((current) => ({
      lists: [...current.lists, newList].slice(0, VIP_LIST_LIMIT),
      activeListId: newList.id,
    }));
    setNewListName("");
    setFilter("all");
    setQuery("");
  };

  const removeList = (id: string) => {
    if (basket.lists.length <= 1) return;
    if (!window.confirm(tr("هل تريد حذف هذه القائمة وكل منتجاتها؟", "Supprimer cette liste et ses produits ?", "Delete this list and all its items?"))) return;
    setBasket((current) => {
      const remaining = current.lists.filter((list) => list.id !== id);
      const nextActive = current.activeListId === id ? remaining[0].id : current.activeListId;
      return { lists: remaining, activeListId: nextActive };
    });
  };

  const setActiveList = (id: string) => {
    setBasket((current) => ({ ...current, activeListId: id }));
    setFilter("all");
    setQuery("");
  };

  const updateBudget = (value: string) => {
    const amount = value.trim() === "" ? undefined : Number(value);
    if (amount !== undefined && (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000_000)) return;
    updateActiveList((list) => ({ ...list, budgetDzd: amount }));
  };

  const exportCsv = () => {
    if (!isPremium || !activeList) return;
    const rows = [
      [tr("المنتج", "Produit", "Product"), tr("العلامة", "Marque", "Brand"), tr("الفئة", "Catégorie", "Category"), tr("القسم", "Rayon", "Aisle"), tr("الكمية", "Quantité", "Quantity"), tr("سعر الوحدة بالدينار", "Prix unitaire DZD", "Unit price DZD"), tr("ملاحظة", "Note", "Note"), tr("تم شراؤه", "Acheté", "Purchased"), tr("الحالة", "Statut", "Status")],
      ...items.map((item) => [
        item.name,
        item.brand,
        categoryName(item.category),
        item.aisle ?? "",
        String(item.quantity ?? 1),
        item.priceDzd == null ? "" : String(item.priceDzd),
        item.note ?? "",
        item.purchased ? tr("نعم", "Oui", "Yes") : tr("لا", "Non", "No"),
        item.status === "reviewed" ? tr("تمت المراجعة", "Examiné", "Reviewed") : tr("بانتظار الفحص", "À analyser", "To review"),
      ]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `halalcheck-${activeList.name.replace(/[^a-z0-9\u0600-\u06FF_-]/gi, "-").slice(0, 40) || "basket"}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const shareList = async () => {
    if (!isPremium || !activeList) return;
    const lines = [
      `HalalCheck AI — ${activeList.name}`,
      ...items.map((item) => `• ${item.name}${item.brand ? ` — ${item.brand}` : ""} ×${item.quantity ?? 1}${item.priceDzd != null ? ` — ${formatDzd(item.priceDzd * (item.quantity ?? 1), locale)}` : ""}`),
      tr(`الإجمالي التقديري: ${formatDzd(estimatedTotal, locale)}`, `Total estimé : ${formatDzd(estimatedTotal, locale)}`, `Estimated total: ${formatDzd(estimatedTotal, locale)}`),
    ];
    const text = lines.join("\n");
    try {
      if (navigator.share) await navigator.share({ title: activeList.name, text });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        window.alert(tr("تم نسخ القائمة.", "Liste copiée.", "List copied."));
      } else {
        exportCsv();
      }
    } catch {
      // Sharing can be dismissed by the user; no error action is needed.
    }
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
      <main className="container max-w-4xl px-4 pb-28 pt-5 sm:pt-8" dir={rtl ? "rtl" : "ltr"}>
        <section className="relative isolate mb-5 overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950 p-5 text-white shadow-xl sm:p-7">
          <div aria-hidden="true" className="pointer-events-none absolute -end-12 -top-16 -z-10 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 start-1/3 -z-10 h-52 w-52 rounded-full bg-cyan-400/20 blur-3xl" />
          <div className="mb-5 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold tracking-wide text-emerald-100">
              <Sparkles className="h-3.5 w-3.5" />
              {tr("مساعد التسوق الشخصي", "ASSISTANT D’ACHAT PERSONNEL", "PERSONAL SHOPPING ASSISTANT")}
            </span>
            {isPremium ? <Crown className="h-8 w-8 text-amber-300" /> : <ShoppingBasket className="h-8 w-8 text-emerald-200" />}
          </div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-black leading-tight sm:text-3xl">{tr("سلة الحلال الذكية", "Mon panier halal intelligent", "My Smart Halal Basket")}</h1>
              <p className="mt-2 max-w-xl text-sm leading-7 text-emerald-50/85">{tr("قوائم مرتّبة لمشترياتك، مع متابعة الفحص والميزانية والأسعار في مكان واحد.", "Des listes organisées avec suivi des analyses, des prix et du budget au même endroit.", "Organize shopping lists and track reviews, prices, and budgets in one place.")}</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white">
              {subscriptionLoading ? tr("جارٍ التحقق من الخطة…", "Vérification du forfait…", "Checking plan…") : isVip ? "VIP" : isPremium ? "PREMIUM" : tr("الخطة المجانية", "Offre gratuite", "Free plan")}
              {isPremium && <BadgeCheck className="h-4 w-4 text-emerald-300" />}
            </span>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/?scan=photo" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-emerald-950 shadow transition hover:-translate-y-0.5 hover:bg-emerald-50">
              <ScanLine className="h-4 w-4" />{tr("افحص منتجاً", "Analyser un produit", "Scan a product")}<ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link to="/search" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/15">
              <Search className="h-4 w-4" />{tr("ابحث عن منتج", "Rechercher un produit", "Find a product")}
            </Link>
          </div>
        </section>

        {!isPremium && (
          <Link to="/الاشتراك" className="group mb-5 flex items-center gap-3 overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-transparent p-4 transition hover:border-amber-400/70">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-yellow-600 text-amber-950 shadow"><Crown className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-black">{tr("افتح قوة سلة Premium", "Débloquez le panier Premium", "Unlock Smart Basket Premium")}</span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">{tr("قوائم متعددة، متابعة الأسعار والميزانية، ملاحظات وتصدير ومشاركة.", "Listes multiples, prix, budget, notes, export et partage.", "Multiple lists, price and budget tracking, notes, export, and sharing.")}</span>
            </span>
            <ArrowUpRight className="h-5 w-5 shrink-0 text-amber-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        )}

        <section className="mb-5 grid grid-cols-3 gap-2 sm:gap-3" aria-label={tr("ملخص القائمة", "Résumé de la liste", "List summary")}>
          <div className="rounded-2xl border bg-card p-3 shadow-sm sm:p-4">
            <div className="mb-2 flex items-center gap-1.5 text-muted-foreground"><ClipboardList className="h-4 w-4" /><span className="text-[10px] font-semibold sm:text-xs">{tr("الإجمالي", "Total", "Total")}</span></div>
            <p className="text-2xl font-black tabular-nums">{items.length}<span className="text-xs font-medium text-muted-foreground">/{itemLimit}</span></p>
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

        {isPremium && (
          <section className="mb-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 to-card p-4 shadow-sm">
              <div className="flex items-center gap-2 text-primary"><Wallet className="h-5 w-5" /><span className="text-xs font-bold">{tr("الإجمالي السعري التقديري", "Total estimé", "Estimated total")}</span></div>
              <p className="mt-2 text-2xl font-black tabular-nums">{formatDzd(estimatedTotal, locale)}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{tr(`${pricedItems.length} منتجاً له سعر مسجّل`, `${pricedItems.length} produit(s) avec prix`, `${pricedItems.length} item(s) with a saved price`)}</p>
            </div>
            <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-card p-4 shadow-sm">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300"><Wallet className="h-5 w-5" /><span className="text-xs font-bold">{tr("ميزانية القائمة", "Budget de la liste", "List budget")}</span></div>
              <input type="number" min="0" max="1000000000" step="1" value={activeList?.budgetDzd ?? ""} onChange={(event) => updateBudget(event.target.value)} placeholder={tr("أدخل الميزانية بالدينار", "Budget en DZD", "Set budget in DZD")} className="mt-2 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />
              {remainingBudget !== null && <p className={`mt-1 text-[11px] font-bold ${remainingBudget < 0 ? "text-destructive" : "text-emerald-600"}`}>{remainingBudget < 0 ? tr("تجاوزت الميزانية بـ ", "Dépassement de ", "Over budget by ") : tr("المتبقي: ", "Restant : ", "Remaining: ")}{formatDzd(Math.abs(remainingBudget), locale)}</p>}
              {!activeList?.budgetDzd && <p className="mt-1 text-[11px] text-muted-foreground">{tr("أدخل سقفاً تقديرياً لمشتريات هذه القائمة.", "Définissez un budget indicatif pour cette liste.", "Set an optional spending target for this list.")}</p>}
            </div>
          </section>
        )}

        {isPremium && (
          <section className="mb-5 rounded-2xl border border-primary/20 bg-card p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div><h2 className="font-black">{tr("قوائمك المتعددة", "Vos listes", "Your lists")}</h2><p className="text-xs text-muted-foreground">{tr(`Premium: حتى 5 قوائم · VIP: حتى 20 قائمة`, `Premium : 5 listes · VIP : 20 listes`, `Premium: up to 5 lists · VIP: up to 20 lists`)}</p></div>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-black text-primary">{basket.lists.length}/{listLimit}</span>
            </div>
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
              {basket.lists.map((list) => (
                <button key={list.id} type="button" onClick={() => setActiveList(list.id)} className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${list.id === activeList?.id ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:border-primary/40"}`}>
                  <ClipboardList className="h-3.5 w-3.5" />{list.name}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <form onSubmit={createList} className="flex min-w-0 flex-1 gap-2">
                <input value={newListName} onChange={(event) => setNewListName(event.target.value)} maxLength={50} placeholder={tr("اسم قائمة جديدة…", "Nom de la nouvelle liste…", "Name a new list…")} className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary" />
                <button type="submit" disabled={!newListName.trim() || !canCreateList} className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-primary px-3 text-xs font-bold text-primary-foreground disabled:opacity-40"><ListPlus className="h-4 w-4" />{tr("إنشاء", "Créer", "Create")}</button>
              </form>
              {basket.lists.length > 1 && <button type="button" onClick={() => removeList(activeList.id)} className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-destructive/20 px-3 text-xs font-bold text-destructive hover:bg-destructive/5"><Trash2 className="h-3.5 w-3.5" />{tr("حذف القائمة الحالية", "Supprimer la liste", "Delete current list")}</button>}
            </div>
            {!canCreateList && <p className="mt-2 text-[11px] text-muted-foreground">{tr("وصلت إلى حد القوائم في خطتك الحالية.", "Vous avez atteint la limite de listes de votre formule.", "You've reached the list limit for your current plan.")}</p>}
          </section>
        )}

        {isPremium && (
          <section className="mb-5 overflow-hidden rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/10 via-card to-emerald-500/5 p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Route className="h-5 w-5" /></span>
                <div>
                  <h2 className="font-black">{tr("وضع رحلة التسوق", "Mode course", "Shopping trip mode")}</h2>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{tr("رتّب المنتجات حسب الأقسام، وعلّم ما وضعته في عربة التسوق أثناء جولتك.", "Classez les produits par rayon et cochez ceux placés dans votre chariot.", "Group items by aisle and tick them off as you put them in your cart.")}</p>
                </div>
              </div>
              <button type="button" onClick={toggleShoppingTrip} className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-extrabold transition ${activeList?.tripActive ? "border border-primary/30 bg-background text-primary" : "bg-primary text-primary-foreground"}`}>
                <ShoppingBasket className="h-4 w-4" />{activeList?.tripActive ? tr("إنهاء الرحلة", "Terminer la course", "Finish trip") : tr("ابدأ التسوق", "Commencer", "Start shopping")}
              </button>
            </div>
            {activeList?.tripActive && (
              <div className="mt-4 rounded-xl border border-primary/15 bg-background/70 p-3">
                <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold">{tr("تقدم جمع المنتجات", "Progression des achats", "Shopping progress")}</span>
                  <span className="font-black text-primary">{purchasedCount}/{items.length} · {tripProgress}%</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-500" style={{ width: `${tripProgress}%` }} /></div>
                <p className="mt-2 text-[11px] text-muted-foreground">{tr("تظهر العناصر غير المجمّعة أولاً، ثم تُرتب حسب القسم الذي أدخلته.", "Les articles restants apparaissent d’abord, puis par rayon.", "Uncollected items appear first, grouped by the aisle you entered.")}</p>
              </div>
            )}
          </section>
        )}

        <section className="mb-5 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><Plus className="h-5 w-5" /></span>
            <div><h2 className="font-black">{tr("أضف منتجاً إلى قائمتك", "Ajouter un produit", "Add an item")}</h2><p className="text-xs text-muted-foreground">{tr("سجّل ما تريد فحصه أو تذكّر شراءه.", "Ajoutez un produit à examiner ou à acheter.", "Add a product you want to review or remember to buy.")}</p></div>
          </div>
          {!canAddItem && (
            <div className="mb-3 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 p-3 text-xs leading-5">
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span className="flex-1">{tr("وصلت إلى الحد المجاني وهو 10 منتجات في القائمة. افتح Premium لرفع الحد إلى 100 منتج.", "Limite gratuite atteinte : 10 produits. Passez à Premium pour 100 produits.", "Free limit reached: 10 items. Upgrade to Premium for up to 100 items.")}</span>
              <Link to="/الاشتراك" className="shrink-0 font-black text-primary">{tr("ترقية", "Offre", "Upgrade")}</Link>
            </div>
          )}
          <form onSubmit={addItem} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-xs font-bold">{tr("اسم المنتج", "Nom du produit", "Product name")} *</span><input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} required placeholder={tr("مثلاً: شوكولاتة...", "Ex. : chocolat...", "e.g. Chocolate...")} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-bold">{tr("العلامة التجارية", "Marque", "Brand")} <span className="font-normal text-muted-foreground">({tr("اختياري", "facultatif", "optional")})</span></span><input value={brand} onChange={(event) => setBrand(event.target.value)} maxLength={80} placeholder={tr("اسم الشركة أو العلامة", "Nom de la marque", "Brand or company")} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" /></label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-xs font-bold">{tr("نوع المنتج", "Catégorie", "Category")}</span><select value={category} onChange={(event) => setCategory(event.target.value as BasketCategory)} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"><option value="food">{tr("منتج غذائي", "Produit alimentaire", "Food product")}</option><option value="cosmetic">{tr("منتج تجميلي", "Produit cosmétique", "Cosmetic product")}</option><option value="other">{tr("منتج آخر", "Autre produit", "Other product")}</option></select></label>
              {isPremium ? (
                <div className="grid grid-cols-2 gap-2">
                  <label className="block"><span className="mb-1.5 block text-xs font-bold">{tr("الكمية", "Quantité", "Quantity")}</span><input type="number" min="1" max="99" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary" /></label>
                  <label className="block"><span className="mb-1.5 block text-xs font-bold">{tr("سعر الوحدة (دج)", "Prix unitaire (DZD)", "Unit price (DZD)")}</span><input type="number" min="0" max="1000000000" step="1" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="0" className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary" /></label>
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-dashed border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-muted-foreground"><Lock className="h-4 w-4 shrink-0 text-amber-600" />{tr("الكمية والأسعار والملاحظات من مزايا Premium.", "Quantité, prix et notes sont réservés à Premium.", "Quantity, pricing, and notes are Premium features.")}</div>
              )}
            </div>
            {isPremium && (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block"><span className="mb-1.5 block text-xs font-bold">{tr("القسم داخل المتجر", "Rayon du magasin", "Store aisle")}</span><input value={aisle} onChange={(event) => setAisle(event.target.value)} maxLength={60} placeholder={tr("مثلاً: الألبان، المنظفات…", "Ex. : produits laitiers…", "e.g. Dairy, cleaning…")} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary" /></label>
                <label className="block"><span className="mb-1.5 block text-xs font-bold">{tr("ملاحظات خاصة بالمنتج", "Notes sur le produit", "Item notes")}</span><input value={note} onChange={(event) => setNote(event.target.value)} maxLength={240} placeholder={tr("مثلاً: تحقق من مصدر الجيلاتين…", "Ex. : vérifier la source de la gélatine…", "e.g. Check the gelatin source…")} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary" /></label>
              </div>
            )}
            <button type="submit" disabled={!name.trim() || !canAddItem || (isPremium && (!Number.isInteger(Number(quantity)) || Number(quantity) < 1 || Number(quantity) > 99))} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"><Plus className="h-4 w-4" />{tr("إضافة للقائمة", "Ajouter à la liste", "Add to list")}</button>
          </form>
        </section>

        <section>
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div><h2 className="text-lg font-black">{activeList?.name ?? tr("قائمة مشترياتك", "Votre liste d’achats", "Your shopping list")}</h2><p className="text-xs text-muted-foreground">{tr("رتّب المنتجات وتابع حالة مراجعتها.", "Organisez vos produits et suivez leur examen.", "Organize products and track their review status.")}</p></div>
            <div className="flex flex-wrap gap-2">
              {isPremium && <><button type="button" onClick={() => void shareList()} className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold hover:border-primary/40"><Share2 className="h-3.5 w-3.5" />{tr("مشاركة", "Partager", "Share")}</button><button type="button" onClick={exportCsv} className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold hover:border-primary/40"><Download className="h-3.5 w-3.5" />CSV</button></>}
              {items.length > 0 && <button type="button" onClick={clearItems} className="inline-flex items-center gap-1 self-start rounded-xl px-2 py-2 text-xs font-bold text-destructive hover:bg-destructive/5"><Trash2 className="h-3.5 w-3.5" />{tr("مسح المنتجات", "Vider", "Clear items")}</button>}
            </div>
          </div>
          <div className="mb-3 flex flex-col gap-3 rounded-2xl border bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1"><div className="mb-1 flex items-center justify-between gap-2"><span className="text-xs font-bold">{tr("تقدم مراجعة القائمة", "Progression de la liste", "Review progress")}</span><span className="text-xs font-black text-primary">{progress}%</span></div><div className="h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-500" style={{ width: `${progress}%` }} /></div></div>
            <div className="flex gap-2 text-[11px] font-semibold"><span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-amber-700 dark:text-amber-300">{pendingCount} {tr("متبقي", "à voir", "to review")}</span><span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-emerald-700 dark:text-emerald-300">{reviewedCount} {tr("مكتمل", "faits", "done")}</span></div>
          </div>

          {isVip && (
            <div className="mb-3 flex flex-col gap-2 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300">
                <Store className="h-5 w-5" />
                <div>
                  <p className="text-xs font-black">{tr("مختبر أسعار VIP", "Laboratoire de prix VIP", "VIP Price Lab")}</p>
                  <p className="text-[11px] text-muted-foreground">{tr("قارن أسعار المنتج نفسه بين المتاجر التي تسجلها يدوياً.", "Comparez les prix saisis pour un même produit entre magasins.", "Compare manually recorded prices for the same product across stores.")}</p>
                </div>
              </div>
              <span className="rounded-full bg-background px-3 py-1.5 text-[11px] font-black text-violet-700 dark:text-violet-300">{comparedProductsCount} {tr("منتج بأسعار مقارنة", "produit(s) comparé(s)", "product(s) compared")}</span>
            </div>
          )}

          <div className="mb-3 flex flex-wrap gap-2">
            {filters.map((item) => <button key={item.id} type="button" onClick={() => setFilter(item.id)} className={`rounded-full border px-3 py-2 text-xs font-bold transition ${filter === item.id ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:border-primary/40"}`}>{item.label} <span className="ms-1 opacity-75">{item.count}</span></button>)}
          </div>
          {items.length > 0 && <label className="relative mb-3 block"><Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr("ابحث في قائمتك...", "Rechercher dans la liste...", "Search your list...")} className="h-11 w-full rounded-xl border border-input bg-card ps-10 pe-3 text-sm outline-none focus:border-primary" />{query && <button type="button" onClick={() => setQuery("")} aria-label={tr("مسح البحث", "Effacer la recherche", "Clear search")} className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground"><X className="h-4 w-4" /></button>}</label>}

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
                const lineTotal = (item.priceDzd ?? 0) * (item.quantity ?? 1);
                return (
                  <article key={item.id} className={`flex items-start gap-3 rounded-2xl border bg-card p-3 shadow-sm transition hover:border-primary/30 sm:p-4 ${done ? "opacity-80" : ""}`}>
                    <button type="button" onClick={() => toggleReviewed(item.id)} aria-label={done ? tr("إعادته إلى قائمة الانتظار", "Remettre à vérifier", "Mark as pending") : tr("وضع علامة تمت المراجعة", "Marquer comme examiné", "Mark as reviewed")} className={`mt-1 shrink-0 rounded-full transition ${done ? "text-emerald-600" : "text-muted-foreground hover:text-primary"}`}>{done ? <CheckCircle2 className="h-6 w-6" /> : <Circle className="h-6 w-6" />}</button>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground"><Icon className="h-5 w-5" /></span>
                    <div className="min-w-0 flex-1">
                      <h3 className={`break-words text-sm font-bold ${done ? "text-muted-foreground line-through" : ""}`}>{item.name}</h3>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{item.brand ? `${item.brand} · ` : ""}{categoryName(item.category)}{isPremium ? ` · ${tr("الكمية", "Qté", "Qty")} ${item.quantity ?? 1}` : ""}</p>
                      {isPremium && item.aisle && <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"><MapPin className="h-3 w-3" />{item.aisle}</p>}
                      {isPremium && item.note && <p className="mt-1 break-words text-xs leading-5 text-muted-foreground">{item.note}</p>}
                      {isPremium && item.priceDzd != null && <p className="mt-1 text-xs font-bold text-primary">{formatDzd(lineTotal, locale)}{(item.quantity ?? 1) > 1 ? ` · ${formatDzd(item.priceDzd, locale)} ${tr("للوحدة", "par unité", "each")}` : ""}</p>}
                      {activeList?.tripActive && (
                        <button type="button" onClick={() => togglePurchased(item.id)} className={`mt-2 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${item.purchased ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border border-primary/20 text-primary hover:bg-primary/5"}`}>
                          {item.purchased ? <Check className="h-3.5 w-3.5" /> : <ShoppingBasket className="h-3.5 w-3.5" />}
                          {item.purchased ? tr("تم وضعه في العربة", "Ajouté au chariot", "Added to cart") : tr("علّم كمجمّع", "Marquer comme pris", "Mark as collected")}
                        </button>
                      )}
                      {isVip && (
                        <div className="mt-2 rounded-xl border border-violet-500/15 bg-violet-500/5 p-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-violet-700 dark:text-violet-300"><Store className="h-3.5 w-3.5" />{tr("مقارنة أسعار المتاجر", "Comparaison des magasins", "Store price comparison")}</span>
                            <button type="button" onClick={() => { setOfferForItem(offerForItem === item.id ? null : item.id); setOfferStore(""); setOfferPrice(""); }} className="rounded-lg border border-violet-500/20 bg-background px-2.5 py-1.5 text-[10px] font-bold text-violet-700 dark:text-violet-300">{offerForItem === item.id ? tr("إغلاق", "Fermer", "Close") : tr("تسجيل سعر", "Ajouter un prix", "Add a price")}</button>
                          </div>
                          {item.offers && item.offers.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {[...item.offers].sort((a, b) => a.priceDzd - b.priceDzd).map((offer) => (
                                <span key={offer.store} className="rounded-lg border border-violet-500/15 bg-background px-2 py-1 text-[10px]"><strong>{offer.store}</strong> · {formatDzd(offer.priceDzd, locale)}</span>
                              ))}
                            </div>
                          )}
                          {getBestOffer(item) && (
                            <p className="mt-2 flex flex-wrap items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                              <TrendingDown className="h-3.5 w-3.5" />{tr("أقل سعر مسجّل:", "Prix le plus bas saisi :", "Lowest entered price:")} {getBestOffer(item)?.store} · {formatDzd((getBestOffer(item)?.priceDzd ?? 0) * (item.quantity ?? 1), locale)}
                              {storeSavings(item) > 0 && <span className="font-medium text-muted-foreground"> · {tr("فرق يصل إلى", "Écart jusqu’à", "Difference up to")} {formatDzd(storeSavings(item) * (item.quantity ?? 1), locale)}</span>}
                            </p>
                          )}
                          {offerForItem === item.id && (
                            <form onSubmit={(event) => addStoreOffer(event, item.id)} className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                              <input value={offerStore} onChange={(event) => setOfferStore(event.target.value)} required maxLength={60} placeholder={tr("اسم المتجر", "Nom du magasin", "Store name")} className="h-9 min-w-0 rounded-lg border border-input bg-background px-2 text-xs outline-none focus:border-primary" />
                              <input type="number" min="0" max="1000000000" step="1" value={offerPrice} onChange={(event) => setOfferPrice(event.target.value)} required placeholder={tr("السعر بالدينار", "Prix en DZD", "Price in DZD")} className="h-9 min-w-0 rounded-lg border border-input bg-background px-2 text-xs outline-none focus:border-primary" />
                              <button type="submit" disabled={!offerStore.trim() || offerPrice.trim() === "" || !Number.isFinite(Number(offerPrice)) || Number(offerPrice) < 0} className="h-9 rounded-lg bg-violet-600 px-3 text-xs font-bold text-white disabled:opacity-50">{tr("حفظ السعر", "Enregistrer", "Save price")}</button>
                            </form>
                          )}
                          <p className="mt-1 text-[10px] text-muted-foreground">{tr("الأسعار تدخلها أنت يدوياً؛ ليست عروضاً مباشرة أو أسعاراً مؤكدة من المتاجر.", "Les prix sont saisis manuellement ; ce ne sont pas des offres en direct.", "Prices are entered manually; these are not live or store-verified offers.")}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {activeList?.tripActive && item.purchased && <BadgeCheck className="h-4 w-4 text-emerald-600" />}
                      <span className={`hidden rounded-full px-2.5 py-1 text-[10px] font-bold sm:inline-flex ${done ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{done ? tr("تمت المراجعة", "Examiné", "Reviewed") : tr("بانتظار الفحص", "À analyser", "To review")}</span>
                      <button type="button" onClick={() => removeItem(item.id)} aria-label={tr("حذف المنتج", "Supprimer le produit", "Delete item")} className="rounded-lg p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside className="mt-5 flex gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 text-xs leading-6 text-muted-foreground">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>{tr("تنبيه: القائمة أداة لتنظيم المشتريات فقط. علامة «تمت المراجعة» لا تعني أن المنتج حاصل على شهادة حلال. راجع نتيجة الفحص ومصادرها وتحقق من الشهادات الرسمية عند الحاجة.", "Attention : cette liste organise vos achats. « Examiné » ne signifie pas certifié halal. Consultez les preuves et certificats officiels si nécessaire.", "Note: this list only organizes your shopping. “Reviewed” does not mean a product is halal-certified. Check scan evidence and official certificates when needed.")}</p>
        </aside>
        <p className="mt-4 text-center text-[11px] text-muted-foreground">{tr("بيانات القوائم وأسعار المتاجر تحفظ محلياً على جهازك فقط. أسعار المتاجر تسجلها يدوياً وقد تتغير؛ تحقق منها قبل الشراء. لا توجد مزامنة سحابية في هذه النسخة.", "Les listes et les prix sont enregistrés uniquement sur cet appareil. Les prix sont saisis manuellement et peuvent changer ; vérifiez-les avant achat. Pas de synchronisation cloud dans cette version.", "Lists and store prices stay on this device only. Store prices are entered manually and may change; verify them before purchase. Cloud sync is not available in this version.")}</p>
      </main>
    </div>
  );
}
