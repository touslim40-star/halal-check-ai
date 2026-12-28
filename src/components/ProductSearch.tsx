import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { isValidGtin } from "@/lib/gtin";

interface ProductSearchProps {
  onProductFound: (product: any) => void;
}

const ProductSearch = ({ onProductFound }: ProductSearchProps) => {
  const { t, lang } = useLanguage();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const displayLang = lang === "ar" || lang === "fr" ? lang : "en";
  const copy = {
    ar: {
      empty: "لم نعثر على منتج مطابق. جرّب اسماً آخر أو امسح الباركود.",
      error: "تعذّر البحث الآن. تحقق من الاتصال وأعد المحاولة.",
      min: "أدخل حرفين على الأقل أو باركود المنتج.",
      invalidBarcode: "رقم الباركود غير صحيح أو رقم التحقق الأخير غير مطابق. أعد قراءة الرمز من العبوة.",
    },
    fr: {
      empty: "Aucun produit trouvé. Essayez un autre nom ou scannez le code-barres.",
      error: "Recherche indisponible. Vérifiez votre connexion et réessayez.",
      min: "Saisissez au moins deux caractères ou un code-barres.",
      invalidBarcode: "Code-barres invalide ou chiffre de contrôle incorrect. Scannez à nouveau l’emballage.",
    },
    en: {
      empty: "No matching product found. Try another name or scan the barcode.",
      error: "Search is unavailable. Check your connection and try again.",
      min: "Enter at least two characters or a product barcode.",
      invalidBarcode: "The barcode or its check digit is invalid. Scan the package again.",
    },
  }[displayLang];

  const handleSearch = async () => {
    const raw = query.trim().slice(0, 100);
    if (raw.length < 2) {
      setError(copy.min);
      setResults([]);
      setSearched(false);
      return;
    }

    // Treat input as a value, never as a raw PostgREST filter expression.
    const nameTerm = raw.replace(/[%_\\]/g, " ").replace(/\s+/g, " ").trim();
    const normalizedBarcode = raw.replace(/[\s-]/g, "");
    const validBarcode = isValidGtin(normalizedBarcode);
    const looksLikeBarcode = /^[0-9\s-]{8,20}$/.test(raw);
    if (looksLikeBarcode && !validBarcode) {
      setError(copy.invalidBarcode);
      setResults([]);
      setSearched(false);
      return;
    }

    setLoading(true);
    setError("");
    setSearched(false);

    try {
      const requests: Array<PromiseLike<any>> = [
        supabase
          .from("products")
          .select("id,name,brand,barcode,image_url,analysis_cache")
          .ilike("name", "%" + nameTerm + "%")
          .limit(5),
      ];

      if (validBarcode) {
        requests.push(
          supabase
            .from("products")
            .select("id,name,brand,barcode,image_url,analysis_cache")
            .eq("barcode", normalizedBarcode)
            .limit(2),
        );
      }

      const responses = await Promise.all(requests);
      const failed = responses.find((response) => response.error);
      if (failed?.error) throw failed.error;

      const unique = new Map<string, any>();
      responses.forEach((response) => {
        (response.data || []).forEach((product: any) => {
          const key = String(product.id ?? product.barcode ?? product.name);
          if (!unique.has(key)) unique.set(key, product);
        });
      });

      setResults(Array.from(unique.values()).slice(0, 7));
      setSearched(true);
    } catch {
      setResults([]);
      setError(copy.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-up" style={{ animationDelay: "0.05s" }}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            maxLength={100}
            onChange={(event) => {
              setQuery(event.target.value);
              setError("");
              setSearched(false);
            }}
            onKeyDown={(event) => event.key === "Enter" && void handleSearch()}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="w-full rounded-xl border bg-card py-2.5 ps-9 pe-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <button
          type="button"
          onClick={() => void handleSearch()}
          disabled={loading}
          className="flex min-w-20 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90 active:scale-[0.97] disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t("searchBtn")}
        </button>
      </div>

      {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}

      {results.length > 0 && (
        <div className="mt-2 overflow-hidden rounded-xl border bg-card" aria-live="polite">
          {results.map((product) => (
            <button
              type="button"
              key={product.id ?? product.barcode ?? product.name}
              onClick={() => {
                onProductFound(product);
                setResults([]);
                setQuery("");
                setSearched(false);
              }}
              className="flex w-full items-center gap-2 border-b px-3 py-3 text-start text-sm transition-colors last:border-b-0 hover:bg-secondary"
            >
              <span className="min-w-0 flex-1 truncate font-medium text-foreground">{product.name}</span>
              {product.brand && <span className="max-w-[38%] truncate text-xs text-muted-foreground">{product.brand}</span>}
            </button>
          ))}
        </div>
      )}

      {searched && results.length === 0 && !error && (
        <p className="mt-2 rounded-xl border border-dashed p-3 text-center text-xs text-muted-foreground" role="status">
          {copy.empty}
        </p>
      )}
    </div>
  );
};

export default ProductSearch;
