import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { X, ScanBarcode, Camera } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  onClose: () => void;
}

const BarcodeScanner = ({ onScan, onClose }: BarcodeScannerProps) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [error, setError] = useState<string>("");
  const containerRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const scannerId = "barcode-reader";
    const scanner = new Html5Qrcode(scannerId);
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 280, height: 160 }, aspectRatio: 1.5 },
        (decodedText) => {
          scanner.stop().then(() => onScan(decodedText)).catch(console.error);
        },
        () => {}
      )
      .catch((err) => {
        console.error("Scanner error:", err);
        setError(t.cameraError);
      });

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, [onScan, t]);

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col animate-fade-up">
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <ScanBarcode className="w-5 h-5 text-primary" />
          <h2 className="font-bold text-foreground">{t.scanBarcodeTitle}</h2>
        </div>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center transition-all hover:bg-secondary/80 active:scale-[0.95]"
        >
          <X className="w-5 h-5 text-foreground" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4">
        {error ? (
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-harmful/10 flex items-center justify-center mx-auto">
              <Camera className="w-8 h-8 text-harmful" />
            </div>
            <p className="text-sm text-harmful font-medium">{error}</p>
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium transition-all hover:bg-secondary/80 active:scale-[0.97]"
            >
              {t.back}
            </button>
          </div>
        ) : (
          <div className="w-full max-w-sm space-y-4">
            <div ref={containerRef} className="rounded-2xl overflow-hidden border-2 border-primary/30 bg-black">
              <div id="barcode-reader" className="w-full" />
            </div>
            <p className="text-center text-sm text-muted-foreground">{t.pointCamera}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BarcodeScanner;
