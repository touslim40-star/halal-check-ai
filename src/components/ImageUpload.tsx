import { useRef, useState } from "react";
import { Camera, Upload, Image as ImageIcon, ScanBarcode } from "lucide-react";
import { prepareImage } from "@/lib/imagePrep";
import { useLanguage } from "@/contexts/LanguageContext";

interface ImageUploadProps {
  onImageSelected: (file: File, preview: string) => void;
  onBarcodeClick: () => void;
  isAnalyzing: boolean;
}

const ImageUpload = ({ onImageSelected, onBarcodeClick, isAnalyzing }: ImageUploadProps) => {
  const { t, lang } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState("");
  const busyRef = useRef(false);
  const busy = isAnalyzing || preparing;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || busyRef.current || isAnalyzing) return;
    busyRef.current = true;
    setPreparing(true);
    setError("");
    try {
      const prepared = await prepareImage(file);
      if (prepared.tooDark || prepared.blurry) {
        setError(prepared.tooDark
          ? (lang === "ar" ? "الصورة مظلمة جداً. أضف إضاءة وأعد التصوير." : lang === "fr" ? "Photo trop sombre. Ajoutez de la lumière." : "Photo is too dark. Add light and retake.")
          : (lang === "ar" ? "الصورة غير واضحة. قرّب على قائمة المكونات وأعد التصوير." : lang === "fr" ? "Photo floue. Cadrez de près la liste des ingrédients." : "Photo is blurry. Frame the ingredient list closely and retake."));
        return;
      }
      const blob = await (await fetch(prepared.dataUrl)).blob();
      onImageSelected(new File([blob], "scan.jpg", { type: "image/jpeg" }), prepared.dataUrl);
    } catch {
      setError(lang === "ar" ? "تعذّر فتح الصورة. اختر صورة أخرى أو أعد التصوير."
        : lang === "fr" ? "Impossible d’ouvrir cette photo. Choisissez-en une autre."
        : "Unable to open this photo. Choose another or retake it.");
    } finally {
      busyRef.current = false;
      setPreparing(false);
    }
  };

  return (
    <div className="animate-fade-up" style={{ animationDelay: "0.1s" }}>
      <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-8 text-center transition-colors hover:border-primary/50">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
          <ImageIcon className="w-10 h-10 text-primary" />
        </div>
        <p className="text-lg text-foreground font-bold mb-1">{t("uploadTitle")}</p>
        <p className="text-muted-foreground text-base mb-6">{t("uploadDesc")}</p>

        {error && <p role="alert" className="text-destructive mb-4">{error}</p>}
        {preparing && <p role="status" className="text-primary mb-4">{lang === "ar" ? "جاري تجهيز الصورة…" : lang === "fr" ? "Préparation de la photo…" : "Preparing photo…"}</p>}
        <div className="flex flex-col gap-3">
          {/* Camera + Upload row */}
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => cameraInputRef.current?.click()}
              disabled={busy}
              className="flex items-center gap-2.5 px-6 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-base transition-all hover:opacity-90 active:scale-[0.97] disabled:opacity-50 shadow-lg"
            >
              <Camera className="w-5 h-5" />
              {t("takePhoto")}
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
              className="flex items-center gap-2.5 px-6 py-4 rounded-xl bg-secondary text-secondary-foreground font-bold text-base transition-all hover:bg-secondary/80 active:scale-[0.97] disabled:opacity-50 shadow-lg"
            >
              <Upload className="w-5 h-5" />
              {t("uploadImage")}
            </button>
          </div>
          {/* Barcode button - prominent */}
          <button
            onClick={onBarcodeClick}
            disabled={busy}
            className="flex items-center gap-2.5 px-6 py-4 rounded-xl border-2 border-primary/30 bg-primary/5 text-primary font-bold text-base transition-all hover:bg-primary/10 active:scale-[0.97] disabled:opacity-50 mx-auto shadow-md"
          >
            <ScanBarcode className="w-5 h-5" />
            {t("scanBarcode")}
          </button>
        </div>
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
      <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />
    </div>
  );
};

export default ImageUpload;
