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
      e.target.value = "";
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

        <div className="flex flex-col gap-3">
          {/* Camera + Upload row */}
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => cameraInputRef.current?.click()}
              disabled={isAnalyzing}
              className="flex items-center gap-2.5 px-6 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-base transition-all hover:opacity-90 active:scale-[0.97] disabled:opacity-50 shadow-lg"
            >
              <Camera className="w-5 h-5" />
              {t("takePhoto")}
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing}
              className="flex items-center gap-2.5 px-6 py-4 rounded-xl bg-secondary text-secondary-foreground font-bold text-base transition-all hover:bg-secondary/80 active:scale-[0.97] disabled:opacity-50 shadow-lg"
            >
              <Upload className="w-5 h-5" />
              {t("uploadImage")}
            </button>
          </div>
          {/* Barcode button - prominent */}
          <button
            onClick={onBarcodeClick}
            disabled={isAnalyzing}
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
