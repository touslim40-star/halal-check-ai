import { useState, useCallback } from "react";
import AppHeader from "@/components/AppHeader";
import HeroSection from "@/components/HeroSection";
import ImageUpload from "@/components/ImageUpload";
import ProductSearch from "@/components/ProductSearch";
import AnalyzingState from "@/components/AnalyzingState";
import AnalysisResults, { AnalysisResult } from "@/components/AnalysisResults";
import BarcodeScanner from "@/components/BarcodeScanner";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

type AppState = "idle" | "analyzing" | "results" | "barcode";

const Index = () => {
  const { t } = useLanguage();
  const [appState, setAppState] = useState<AppState>("idle");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const analyzeImage = useCallback(async (imageBase64: string) => {
    setAppState("analyzing");

    try {
      const { data, error } = await supabase.functions.invoke("analyze-product", {
        body: { image_base64: imageBase64 },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const analysis: AnalysisResult = {
        product_name: data.product_name || "منتج غير معروف",
        overall_score: data.overall_score ?? 0,
        halal_status: data.halal_status || "مشبوه",
        confidence: data.confidence,
        summary: data.summary || "",
        safe_ingredients: data.safe_ingredients || [],
        harmful_ingredients: data.harmful_ingredients || [],
        suspicious_ingredients: data.suspicious_ingredients || [],
        marketing_notes: data.marketing_notes || [],
        alternatives: data.alternatives || [],
        health_warnings: data.health_warnings || [],
      };

      setResult(analysis);
      setAppState("results");

      if (analysis.harmful_ingredients.length > 0 && navigator.vibrate) {
        navigator.vibrate([100, 50, 100]);
      }

      toast.success(t("analysisComplete"));
    } catch (err: any) {
      console.error("Analysis error:", err);
      toast.error(t("errorAnalysis"));
      setAppState("idle");
    }
  }, [t]);

  const handleImageSelected = useCallback(async (_file: File, preview: string) => {
    setImagePreview(preview);
    await analyzeImage(preview);
  }, [analyzeImage]);

  const handleBarcodeScan = useCallback((barcode: string) => {
    setAppState("idle");
    toast.info(`Barcode: ${barcode}`);
  }, []);

  const handleReset = useCallback(() => {
    setAppState("idle");
    setImagePreview("");
    setResult(null);
  }, []);

  const handleSearchResult = useCallback((product: any) => {
    if (product.analysis_cache) {
      setResult(product.analysis_cache as AnalysisResult);
      setImagePreview(product.image_url || "");
      setAppState("results");
    } else {
      toast.info(t("errorAnalysis"));
    }
  }, [t]);

  return (
    <div className="min-h-screen bg-background transition-colors">
      <AppHeader />
      <main className="container max-w-lg pb-20 pt-6">
        {appState === "idle" && (
          <div className="space-y-6">
            <HeroSection />
            <ProductSearch onProductFound={handleSearchResult} />
            <ImageUpload
              onImageSelected={handleImageSelected}
              onBarcodeClick={() => setAppState("barcode")}
              isAnalyzing={false}
            />
          </div>
        )}
        {appState === "barcode" && (
          <BarcodeScanner
            onScan={handleBarcodeScan}
            onClose={() => setAppState("idle")}
          />
        )}
        {appState === "analyzing" && <AnalyzingState />}
        {appState === "results" && result && (
          <AnalysisResults result={result} imagePreview={imagePreview} onReset={handleReset} />
        )}
      </main>
    </div>
  );
};

export default Index;
