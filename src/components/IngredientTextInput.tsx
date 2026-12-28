import { useState } from "react";
import { Keyboard, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  onAnalyze: (text: string, productName: string) => void;
  disabled?: boolean;
}

const IngredientTextInput = ({ onAnalyze, disabled }: Props) => {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [name, setName] = useState("");

  const labels = {
    ar: {
      title: "💻 لا تملك كاميرا؟",
      desc: "الصق قائمة المكونات نصياً وسنحللها بالذكاء الاصطناعي",
      open: "أدخل المكونات يدوياً",
      productName: "اسم المنتج (اختياري)",
      placeholder: "مثال: سكر، حليب مجفف، ليسيثين الصويا، E471، فانيلين...",
      analyze: "تحليل المكونات",
      cancel: "إلغاء",
    },
    fr: {
      title: "💻 Pas de caméra ?",
      desc: "Collez la liste des ingrédients pour analyse IA",
      open: "Saisir manuellement",
      productName: "Nom du produit (optionnel)",
      placeholder: "Ex: sucre, lait en poudre, lécithine de soja, E471...",
      analyze: "Analyser",
      cancel: "Annuler",
    },
    en: {
      title: "💻 No camera?",
      desc: "Paste the ingredients list for AI analysis",
      open: "Type ingredients manually",
      productName: "Product name (optional)",
      placeholder: "e.g.: sugar, milk powder, soy lecithin, E471, vanillin...",
      analyze: "Analyze",
      cancel: "Cancel",
    },
  }[lang as "ar" | "fr" | "en"] ?? {
    title: "💻 No camera?",
    desc: "Paste the ingredients list for AI analysis",
    open: "Type ingredients manually",
    productName: "Product name (optional)",
    placeholder: "e.g.: sugar, milk powder, soy lecithin, E471, vanillin...",
    analyze: "Analyze",
    cancel: "Cancel",
  };

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (trimmed.length < 5) return;
    onAnalyze(trimmed, name.trim());
    setText("");
    setName("");
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        disabled={disabled}
        className="w-full rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 p-4 transition-all active:scale-[0.98]"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
            <Keyboard className="w-6 h-6 text-primary" />
          </div>
          <div className="text-start flex-1">
            <div className="font-bold text-sm">{labels.title}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{labels.desc}</div>
          </div>
        </div>
      </button>
    );
  }

  return (
    <div className="rounded-2xl border border-primary/30 bg-card p-4 space-y-3">
      <div className="flex items-center gap-2 text-primary font-bold">
        <Keyboard className="w-5 h-5" />
        <span>{labels.open}</span>
      </div>
      <Input
        placeholder={labels.productName}
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={120}
      />
      <Textarea
        placeholder={labels.placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        maxLength={3000}
        className="resize-none"
      />
      <div className="flex justify-between items-center text-xs text-muted-foreground">
        <span>{text.length}/3000</span>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">
          {labels.cancel}
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={disabled || text.trim().length < 5}
          className="flex-1 gap-2"
        >
          <Sparkles className="w-4 h-4" />
          {labels.analyze}
        </Button>
      </div>
    </div>
  );
};

export default IngredientTextInput;
