import { useRef } from "react";
import { Camera, Upload, Image as ImageIcon, ScanBarcode } from "lucide-react";

interface ImageUploadProps {
  onImageSelected: (file: File, preview: string) => void;
  onBarcodeScan?: () => void;
  isAnalyzing: boolean;
}

const ImageUpload = ({ onImageSelected, onBarcodeScan, isAnalyzing }: ImageUploadProps) => {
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
    if (file) handleFile(file);
  };

  return (
    <div className="animate-fade-up space-y-3" style={{ animationDelay: "0.1s" }}>
      <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-8 text-center transition-colors hover:border-primary/50">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <ImageIcon className="w-8 h-8 text-primary" />
        </div>
        <p className="text-foreground font-semibold mb-1">صوّر المنتج أو ارفع صورته</p>
        <p className="text-muted-foreground text-sm mb-6">التقط صورة لقائمة المكونات وسنحللها لك</p>

        <div className="flex gap-3 justify-center flex-wrap">
          <button
            onClick={() => cameraInputRef.current?.click()}
            disabled={isAnalyzing}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm transition-all hover:opacity-90 active:scale-[0.97] disabled:opacity-50"
          >
            <Camera className="w-4 h-4" />
            التقاط صورة
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isAnalyzing}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-secondary text-secondary-foreground font-medium text-sm transition-all hover:bg-secondary/80 active:scale-[0.97] disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            رفع صورة
          </button>
        </div>
      </div>

      {/* Barcode scan button */}
      {onBarcodeScan && (
        <button
          onClick={onBarcodeScan}
          disabled={isAnalyzing}
          className="w-full flex items-center justify-center gap-3 py-3.5 rounded-2xl bg-card border border-border font-medium text-sm text-foreground transition-all hover:border-primary/30 hover:bg-primary/5 active:scale-[0.98] disabled:opacity-50"
        >
          <ScanBarcode className="w-5 h-5 text-primary" />
          مسح الباركود
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
};

export default ImageUpload;
