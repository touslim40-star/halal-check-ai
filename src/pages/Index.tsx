import { useState } from "react";
import AppHeader from "@/components/AppHeader";
import ImageUpload from "@/components/ImageUpload";
import AnalyzingState from "@/components/AnalyzingState";
import AnalysisResults, { AnalysisResult } from "@/components/AnalysisResults";
import BarcodeScanner from "@/components/BarcodeScanner";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

type AppState = "idle" | "analyzing" | "results" | "barcode";

const Index = () => {
  const [appState, setAppState] = useState<AppState>("idle");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleImageSelected = async (file: File, preview: string) => {
    setImagePreview(preview);
    setAppState("analyzing");

    try {
      const { data, error } = await supabase.functions.invoke("analyze-product", {
        body: { image_base64: preview },
      });

      if (error) throw new Error(error.message || "فشل التحليل");
      if (data?.error) throw new Error(data.error);

      const analysisResult: AnalysisResult = {
        product_name: data.product_name || "منتج غير معروف",
        overall_score: data.overall_score ?? 50,
        summary: data.summary || "",
        confidence: data.confidence,
        safe_ingredients: data.safe_ingredients || [],
        harmful_ingredients: data.harmful_ingredients || [],
        suspicious_ingredients: data.suspicious_ingredients || [],
        marketing_notes: data.marketing_notes,
        health_alerts: data.health_alerts,
        alternatives: data.alternatives,
      };

      setResult(analysisResult);
      setAppState("results");

      if (analysisResult.overall_score >= 70) {
        toast.success("المنتج آمن بشكل عام ✅");
      } else if (analysisResult.overall_score >= 40) {
        toast.warning("المنتج يحتاج انتباه ⚠️");
      } else {
        toast.error("تم اكتشاف مكونات خطرة 🚨");
      }
    } catch (err: any) {
      console.error("Analysis error:", err);
      toast.error(err.message || "حدث خطأ أثناء التحليل");
      setAppState("idle");
    }
  };

  const handleBarcodeScan = (code: string) => {
    setAppState("idle");
    toast.info(`تم مسح الباركود: ${code}`, {
      description: "سيتم البحث عن المنتج...",
    });
    // TODO: lookup product by barcode via API/database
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
          <ImageUpload
            onImageSelected={handleImageSelected}
            onBarcodeScan={() => setAppState("barcode")}
            isAnalyzing={false}
          />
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

      {appState === "barcode" && (
        <BarcodeScanner
          onScan={handleBarcodeScan}
          onClose={() => setAppState("idle")}
        />
      )}
    </div>
  );
};

export default Index;
