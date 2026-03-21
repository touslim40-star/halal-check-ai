import { ShieldCheck, ShieldAlert, ShieldQuestion, AlertTriangle, CheckCircle2, HelpCircle, RotateCcw } from "lucide-react";

export interface Ingredient {
  name: string;
  description: string;
  severity?: "safe" | "harmful" | "suspicious";
}

export interface AnalysisResult {
  product_name: string;
  overall_score: number;
  summary: string;
  safe_ingredients: Ingredient[];
  harmful_ingredients: Ingredient[];
  suspicious_ingredients: Ingredient[];
  marketing_notes?: string[];
}

interface AnalysisResultsProps {
  result: AnalysisResult;
  imagePreview: string;
  onReset: () => void;
}

const scoreColor = (score: number) => {
  if (score >= 70) return "text-safe";
  if (score >= 40) return "text-suspicious";
  return "text-harmful";
};

const scoreBg = (score: number) => {
  if (score >= 70) return "bg-safe/10";
  if (score >= 40) return "bg-suspicious/10";
  return "bg-harmful/10";
};

const IngredientCard = ({ ingredient, type }: { ingredient: Ingredient; type: "safe" | "harmful" | "suspicious" }) => {
  const config = {
    safe: { icon: CheckCircle2, bg: "bg-safe/8", border: "border-safe/20", text: "text-safe" },
    harmful: { icon: AlertTriangle, bg: "bg-harmful/8", border: "border-harmful/20", text: "text-harmful" },
    suspicious: { icon: HelpCircle, bg: "bg-suspicious/8", border: "border-suspicious/20", text: "text-suspicious" },
  }[type];

  const Icon = config.icon;

  return (
    <div className={`rounded-xl p-3 ${config.bg} border ${config.border} transition-all`}>
      <div className="flex items-start gap-2">
        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${config.text}`} />
        <div className="min-w-0">
          <p className="font-semibold text-sm text-foreground">{ingredient.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{ingredient.description}</p>
        </div>
      </div>
    </div>
  );
};

const AnalysisResults = ({ result, imagePreview, onReset }: AnalysisResultsProps) => {
  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header with image and score */}
      <div className="rounded-2xl bg-card border overflow-hidden">
        <div className="flex items-center gap-4 p-4">
          <img
            src={imagePreview}
            alt="المنتج"
            className="w-16 h-16 rounded-xl object-cover border"
          />
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-foreground truncate">{result.product_name}</h2>
            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{result.summary}</p>
          </div>
          <div className={`w-14 h-14 rounded-xl ${scoreBg(result.overall_score)} flex items-center justify-center shrink-0`}>
            <span className={`text-xl font-bold ${scoreColor(result.overall_score)}`}>
              {result.overall_score}
            </span>
          </div>
        </div>
      </div>

      {/* Harmful - shown first and prominently */}
      {result.harmful_ingredients.length > 0 && (
        <div className="animate-fade-up" style={{ animationDelay: "0.1s" }}>
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-4 h-4 text-harmful" />
            <h3 className="font-bold text-sm text-harmful">مكونات ضارة ({result.harmful_ingredients.length})</h3>
          </div>
          <div className="space-y-2">
            {result.harmful_ingredients.map((ing, i) => (
              <IngredientCard key={i} ingredient={ing} type="harmful" />
            ))}
          </div>
        </div>
      )}

      {/* Suspicious */}
      {result.suspicious_ingredients.length > 0 && (
        <div className="animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <div className="flex items-center gap-2 mb-2">
            <ShieldQuestion className="w-4 h-4 text-suspicious" />
            <h3 className="font-bold text-sm text-suspicious">مكونات مشكوك فيها ({result.suspicious_ingredients.length})</h3>
          </div>
          <div className="space-y-2">
            {result.suspicious_ingredients.map((ing, i) => (
              <IngredientCard key={i} ingredient={ing} type="suspicious" />
            ))}
          </div>
        </div>
      )}

      {/* Safe */}
      {result.safe_ingredients.length > 0 && (
        <div className="animate-fade-up" style={{ animationDelay: "0.3s" }}>
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-4 h-4 text-safe" />
            <h3 className="font-bold text-sm text-safe">مكونات آمنة ({result.safe_ingredients.length})</h3>
          </div>
          <div className="space-y-2">
            {result.safe_ingredients.map((ing, i) => (
              <IngredientCard key={i} ingredient={ing} type="safe" />
            ))}
          </div>
        </div>
      )}

      {/* Marketing notes */}
      {result.marketing_notes && result.marketing_notes.length > 0 && (
        <div className="animate-fade-up rounded-2xl bg-suspicious/5 border border-suspicious/20 p-4" style={{ animationDelay: "0.4s" }}>
          <h3 className="font-bold text-sm text-suspicious mb-2">⚠️ ملاحظات تسويقية خادعة</h3>
          <ul className="space-y-1">
            {result.marketing_notes.map((note, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-suspicious mt-1">•</span>
                {note}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Reset button */}
      <button
        onClick={onReset}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-secondary text-secondary-foreground font-medium text-sm transition-all hover:bg-secondary/80 active:scale-[0.98]"
      >
        <RotateCcw className="w-4 h-4" />
        تحليل منتج آخر
      </button>
    </div>
  );
};

export default AnalysisResults;
