import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { X, ScanBarcode, Camera } from "lucide-react";

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  onClose: () => void;
}

const BarcodeScanner = ({ onScan, onClose }: BarcodeScannerProps) => {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [error, setError] = useState<string>("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scannerId = "barcode-reader";
    const scanner = new Html5Qrcode(scannerId);
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 280, height: 160 },
          aspectRatio: 1.5,
        },
        (decodedText) => {
          scanner.stop().then(() => {
            onScan(decodedText);
          }).catch(console.error);
        },
        () => {} // ignore scan failures
      )
      .catch((err) => {
        console.error("Scanner error:", err);
        setError("تعذر الوصول إلى الكاميرا. تأكد من منح الإذن.");
      });

    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <ScanBarcode className="w-5 h-5 text-primary" />
          <h2 className="font-bold text-foreground">مسح الباركود</h2>
        </div>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center transition-all hover:bg-secondary/80 active:scale-[0.95]"
        >
          <X className="w-5 h-5 text-foreground" />
        </button>
      </div>

      {/* Scanner area */}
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
              رجوع
            </button>
          </div>
        ) : (
          <div className="w-full max-w-sm space-y-4">
            <div
              ref={containerRef}
              className="rounded-2xl overflow-hidden border-2 border-primary/30 bg-black"
            >
              <div id="barcode-reader" className="w-full" />
            </div>
            <p className="text-center text-sm text-muted-foreground">
              وجّه الكاميرا نحو الباركود الموجود على المنتج
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BarcodeScanner;
