import { ShieldCheck, ShieldAlert, ShieldQuestion, AlertTriangle, CheckCircle2, HelpCircle, RotateCcw, Leaf, FlaskConical, Bug, Heart, Lightbulb, Info } from "lucide-react";
import { useState } from "react";

export interface Ingredient {
  name: string;
  original_name?: string;
  description: string;
  origin?: string;
  severity?: "safe" | "harmful" | "suspicious";
  health_warnings?: string[];
}

export interface HealthAlert {
  type: string;
  message: string;
}

export interface AnalysisResult {
  product_name: string;
  overall_score: number;
  summary: string;
  confidence?: number;
  safe_ingredients: Ingredient[];
  harmful_ingredients: Ingredient[];
  suspicious_ingredients: Ingredient[];
  marketing_notes?: string[];
  health_alerts?: HealthAlert[];
  alternatives?: string[];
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

const scoreRing = (score: number) => {
  if (score >= 70) return "ring-safe/30";
  if (score >= 40) return "ring-suspicious/30";
  return "ring-harmful/30";
};

const originIcon = (origin?: string) => {
  if (!origin) return null;
  if (origin === "نباتي") return <Leaf className="w-3 h-3 text-safe" />;
  if (origin === "حيواني") return <Bug className="w-3 h-3 text-suspicious" />;
  return <FlaskConical className="w-3 h-3 text-muted-foreground" />;
};

const IngredientCard = ({ ingredient, type }: { ingredient: Ingredient; type: "safe" | "harmful" | "suspicious" }) => {
  const [expanded, setExpanded] = useState(false);

  const config = {
    safe: { icon: CheckCircle2, bg: "bg-safe/8", border: "border-safe/20", text: "text-safe" },
    harmful: { icon: AlertTriangle, bg: "bg-harmful/8", border: "border-harmful/20", text: "text-harmful" },
    suspicious: { icon: HelpCircle, bg: "bg-suspicious/8", border: "border-suspicious/20", text: "text-suspicious" },
  }[type];

  const Icon = config.icon;

  return (
    <div
      className={`rounded-xl p-3 ${config.bg} border ${config.border} transition-all cursor-pointer active:scale-[0.98]`}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start gap-2">
        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${config.text}`} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-sm text-foreground">{ingredient.name}</p>
            {originIcon(ingredient.origin)}
          </div>
          {ingredient.original_name && (
            <p className="text-[11px] text-muted-foreground/70 font-mono">{ingredient.original_name}</p>
          )}
          <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{ingredient.description}</p>

          {expanded && (
            <div className="mt-2 space-y-1 animate-fade-up">
              {ingredient.origin && (
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  {originIcon(ingredient.origin)}
                  <span>المصدر: {ingredient.origin}</span>
                </div>
              )}
              {ingredient.health_warnings && ingredient.health_warnings.length > 0 && (
                <div className="mt-1 space-y-0.5">
                  {ingredient.health_warnings.map((w, i) => (
                    <p key={i} className="text-[11px] text-harmful flex items-start gap-1">
                      <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                      {w}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <button className={`text-[10px] ${config.text} opacity-70 shrink-0 mt-0.5`}>
          {expanded ? "أقل" : "المزيد"}
        </button>
      </div>
    </div>
  );
};

const AnalysisResults = ({ result, imagePreview, onReset }: AnalysisResultsProps) => {
  return (
    <div className="space-y-4 animate-fade-up">
      {/* Disclaimer */}
      <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border">
        <Info className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          هذا التحليل يعتمد على الذكاء الاصطناعي وقد يحتوي على أخطاء. يُنصح بالتحقق من مصادر موثوقة.
        </p>
      </div>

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
          <div className={`w-14 h-14 rounded-xl ${scoreBg(result.overall_score)} ring-2 ${scoreRing(result.overall_score)} flex flex-col items-center justify-center shrink-0`}>
            <span className={`text-xl font-bold ${scoreColor(result.overall_score)} leading-none`}>
              {result.overall_score}
            </span>
            {result.confidence && (
              <span className="text-[9px] text-muted-foreground mt-0.5">
                ثقة {result.confidence}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Health Alerts */}
      {result.health_alerts && result.health_alerts.length > 0 && (
        <div className="animate-fade-up space-y-2" style={{ animationDelay: "0.05s" }}>
          {result.health_alerts.map((alert, i) => (
            <div key={i} className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-harmful/8 border border-harmful/20">
              <Heart className="w-4 h-4 text-harmful shrink-0" />
              <p className="text-sm text-foreground">{alert.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Harmful */}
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
            <h3 className="font-bold text-sm text-suspicious">مكونات مشبوهة ({result.suspicious_ingredients.length})</h3>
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
          <h3 className="font-bold text-sm text-suspicious mb-2">⚠️ خداع تسويقي مكتشف</h3>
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

      {/* Alternatives */}
      {result.alternatives && result.alternatives.length > 0 && (
        <div className="animate-fade-up rounded-2xl bg-safe/5 border border-safe/20 p-4" style={{ animationDelay: "0.5s" }}>
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-4 h-4 text-safe" />
            <h3 className="font-bold text-sm text-safe">بدائل مقترحة</h3>
          </div>
          <ul className="space-y-1">
            {result.alternatives.map((alt, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-safe mt-1">💡</span>
                {alt}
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
