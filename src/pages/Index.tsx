import { useState } from "react";
import AppHeader from "@/components/AppHeader";
import ImageUpload from "@/components/ImageUpload";
import AnalyzingState from "@/components/AnalyzingState";
import AnalysisResults, { AnalysisResult } from "@/components/AnalysisResults";
import BarcodeScanner from "@/components/BarcodeScanner";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/i18n/LanguageContext";

type AppState = "idle" | "analyzing" | "results" | "barcode";

const Index = () => {
  const [appState, setAppState] = useState<AppState>("idle");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { t } = useLanguage();

  const handleImageSelected = async (file: File, preview: string) => {
    setImagePreview(preview);
    setAppState("analyzing");

    try {
      const { data, error } = await supabase.functions.invoke("analyze-product", {
        body: { image_base64: preview },
      });

      if (error) throw new Error(error.message || t.analysisError);
      if (data?.error) throw new Error(data.error);

      const analysisResult: AnalysisResult = {
        product_name: data.product_name || "Unknown",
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
        toast.success(t.productSafe);
      } else if (analysisResult.overall_score >= 40) {
        toast.warning(t.productWarning);
      } else {
        toast.error(t.productDanger);
      }
    } catch (err: any) {
      console.error("Analysis error:", err);
      toast.error(err.message || t.analysisError);
      setAppState("idle");
    }
  };

  const handleBarcodeScan = async (code: string) => {
    setAppState("analyzing");
    toast.info(`${t.barcodeScanned}: ${code}`, { description: t.searchingProduct });

    try {
      const { data, error } = await supabase.functions.invoke("lookup-barcode", {
        body: { barcode: code },
      });

      if (error) throw new Error(error.message);

      if (data?.found && data.product) {
        const product = data.product;

        if (product.ingredients_text) {
          // Analyze the ingredients text using AI
          const { data: analysisData, error: analysisError } = await supabase.functions.invoke("analyze-product", {
            body: { image_base64: null, ingredients_text: product.ingredients_text, product_name: product.name },
          });

          if (!analysisError && analysisData && !analysisData.error) {
            const analysisResult: AnalysisResult = {
              product_name: analysisData.product_name || product.name,
              overall_score: analysisData.overall_score ?? 50,
              summary: analysisData.summary || "",
              confidence: analysisData.confidence,
              safe_ingredients: analysisData.safe_ingredients || [],
              harmful_ingredients: analysisData.harmful_ingredients || [],
              suspicious_ingredients: analysisData.suspicious_ingredients || [],
              marketing_notes: analysisData.marketing_notes,
              health_alerts: analysisData.health_alerts,
              alternatives: analysisData.alternatives,
            };

            setImagePreview(product.image_url || "");
            setResult(analysisResult);
            setAppState("results");
            return;
          }
        }

        // No ingredients text or analysis failed — show basic info
        toast.info(`${product.name}${product.brand ? ` - ${product.brand}` : ""}`);
        setAppState("idle");
      } else {
        toast.warning(t.productNotFound);
        setAppState("idle");
      }
    } catch (err: any) {
      console.error("Barcode lookup error:", err);
      toast.error(err.message || t.analysisError);
      setAppState("idle");
    }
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
          <AnalysisResults result={result} imagePreview={imagePreview} onReset={handleReset} />
        )}
      </main>

      {appState === "barcode" && (
        <BarcodeScanner onScan={handleBarcodeScan} onClose={() => setAppState("idle")} />
      )}
    </div>
  );
};

export default Index;
