import { useState } from "react";
import AppHeader from "@/components/AppHeader";
import ImageUpload from "@/components/ImageUpload";
import AnalyzingState from "@/components/AnalyzingState";
import AnalysisResults, { AnalysisResult } from "@/components/AnalysisResults";
import { toast } from "sonner";

type AppState = "idle" | "preview" | "analyzing" | "results";

// Mock analysis for demo - will be replaced with real Gemini API via Lovable Cloud
const mockAnalysis: AnalysisResult = {
  product_name: "كريم ترطيب البشرة",
  overall_score: 58,
  summary: "منتج متوسط الجودة يحتوي على بعض المكونات المثيرة للقلق مع وجود مكونات مفيدة",
  safe_ingredients: [
    { name: "زبدة الشيا", description: "مرطب طبيعي غني بالفيتامينات، آمن تماماً للبشرة", severity: "safe" },
    { name: "فيتامين E", description: "مضاد أكسدة طبيعي يحمي البشرة من التلف", severity: "safe" },
    { name: "زيت الجوجوبا", description: "زيت طبيعي يشبه زيوت البشرة، ممتاز للترطيب", severity: "safe" },
  ],
  harmful_ingredients: [
    { name: "بارابين (Paraben)", description: "مادة حافظة مرتبطة باضطرابات هرمونية، يُنصح بتجنبها", severity: "harmful" },
    { name: "SLS - كبريتات لوريل الصوديوم", description: "منظف قوي قد يسبب تهيج البشرة وجفافها", severity: "harmful" },
  ],
  suspicious_ingredients: [
    { name: "عطر صناعي (Fragrance)", description: "مصطلح غامض قد يخفي عشرات المواد الكيميائية غير المُفصح عنها", severity: "suspicious" },
    { name: "فينوكسي إيثانول", description: "مادة حافظة بديلة، آمنة بتركيزات منخفضة لكن قد تسبب حساسية", severity: "suspicious" },
  ],
  marketing_notes: [
    "يدّعي المنتج أنه \"طبيعي 100%\" رغم احتوائه على مواد كيميائية صناعية",
    "عبارة \"خالٍ من البارابين\" غير دقيقة - تم اكتشاف Methylparaben في المكونات",
  ],
};

const Index = () => {
  const [appState, setAppState] = useState<AppState>("idle");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleImageSelected = async (file: File, preview: string) => {
    setImagePreview(preview);
    setAppState("analyzing");

    // Simulate API call - replace with real Gemini analysis via Lovable Cloud
    setTimeout(() => {
      setResult(mockAnalysis);
      setAppState("results");
      toast.success("تم تحليل المنتج بنجاح");
    }, 2500);
  };

  const handleReset = () => {
    setAppState("idle");
    setImagePreview("");
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="container max-w-lg pb-8 pt-6">
        {appState === "idle" && (
          <ImageUpload onImageSelected={handleImageSelected} isAnalyzing={false} />
        )}
        {appState === "analyzing" && <AnalyzingState />}
        {appState === "results" && result && (
          <AnalysisResults
            result={result}
            imagePreview={imagePreview}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
};

export default Index;
