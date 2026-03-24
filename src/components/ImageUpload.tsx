import { useRef } from "react";
import { Camera, Upload, Image as ImageIcon, ScanBarcode } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ImageUploadProps {
  onImageSelected: (file: File, preview: string) => void;
  onBarcodeClick: () => void;
  isAnalyzing: boolean;
}

const ImageUpload = ({ onImageSelected, onBarcodeClick, isAnalyzing }: ImageUploadProps) => {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      onImageSelected(file, reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
      // Reset the input so the same file can be selected again
      e.target.value = "";
    }
  };

  return (
    <div className="animate-fade-up" style={{ animationDelay: "0.1s" }}>
      <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-8 text-center transition-colors hover:border-primary/50">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <ImageIcon className="w-8 h-8 text-primary" />
        </div>
        <p className="text-foreground font-semibold mb-1">{t("uploadTitle")}</p>
        <p className="text-muted-foreground text-sm mb-6">{t("uploadDesc")}</p>

        <div className="flex flex-col gap-3">
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => cameraInputRef.current?.click()}
              disabled={isAnalyzing}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm transition-all hover:opacity-90 active:scale-[0.97] disabled:opacity-50"
            >
              <Camera className="w-4 h-4" />
              {t("takePhoto")}
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-secondary text-secondary-foreground font-medium text-sm transition-all hover:bg-secondary/80 active:scale-[0.97] disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              {t("uploadImage")}
            </button>
          </div>
          <button
            onClick={onBarcodeClick}
            disabled={isAnalyzing}
            className="flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-primary/20 text-primary font-medium text-sm transition-all hover:bg-primary/5 active:scale-[0.97] disabled:opacity-50 mx-auto"
          >
            <ScanBarcode className="w-4 h-4" />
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
