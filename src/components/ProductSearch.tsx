import { useState } from "react";
import { Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

interface ProductSearchProps {
  onProductFound: (product: any) => void;
}

const ProductSearch = ({ onProductFound }: ProductSearchProps) => {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const { data } = await supabase
        .from("products")
        .select("*")
        .or(`name.ilike.%${query}%,barcode.eq.${query}`)
        .limit(5);
      setResults(data || []);
    } catch {
      setResults([]);
    }
    setLoading(false);
  };

  return (
    <div className="animate-fade-up" style={{ animationDelay: "0.05s" }}>
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder={t("searchPlaceholder")}
            className="w-full ps-9 pe-3 py-2.5 rounded-xl border bg-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 active:scale-[0.97] disabled:opacity-50"
        >
          {t("searchBtn")}
        </button>
      </div>
      {results.length > 0 && (
        <div className="mt-2 rounded-xl border bg-card overflow-hidden">
          {results.map((p) => (
            <button
              key={p.id}
              onClick={() => { onProductFound(p); setResults([]); setQuery(""); }}
              className="w-full text-start px-3 py-2.5 text-sm hover:bg-secondary transition-colors border-b last:border-b-0 flex items-center gap-2"
            >
              <span className="font-medium text-foreground">{p.name}</span>
              {p.brand && <span className="text-xs text-muted-foreground">({p.brand})</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductSearch;
