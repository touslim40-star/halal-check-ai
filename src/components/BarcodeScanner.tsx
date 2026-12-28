import { useEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { isValidGtin } from "@/lib/gtin";

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

const BarcodeScanner = ({ onScan, onClose }: BarcodeScannerProps) => {
  const { t } = useLanguage();
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isRunningRef = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const scannerId = "barcode-reader";
    const scanner = new Html5Qrcode(scannerId, {
      verbose: false,
      formatsToSupport: [
        Html5QrcodeSupportedFormats.EAN_13,
        Html5QrcodeSupportedFormats.EAN_8,
        Html5QrcodeSupportedFormats.UPC_A,
        Html5QrcodeSupportedFormats.ITF,
      ],
    });
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 150 } },
        (decodedText) => {
          const barcode = decodedText.trim();
          if (!isValidGtin(barcode)) return;
          isRunningRef.current = false;
          scanner.stop().then(() => onScan(barcode)).catch(() => {});
        },
        () => {}
      )
      .then(() => {
        isRunningRef.current = true;
      })
      .catch((err) => {
        console.error("Scanner error:", err);
        setError("لا يمكن الوصول للكاميرا");
      });

    return () => {
      if (isRunningRef.current) {
        isRunningRef.current = false;
        scanner.stop().catch(() => {});
      }
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 z-50 bg-background/95 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-foreground">{t("barcodeTitle")}</h3>
          <button
            onClick={() => {
              if (isRunningRef.current && scannerRef.current) {
                isRunningRef.current = false;
                scannerRef.current.stop().catch(() => {});
              }
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="rounded-2xl overflow-hidden border bg-card">
          <div id="barcode-reader" className="w-full" />
        </div>
        {error && (
          <p className="text-harmful text-sm text-center mt-3">{error}</p>
        )}
        <p className="text-muted-foreground text-sm text-center mt-3">
          {t("barcodeDesc")}
        </p>
      </div>
    </div>
  );
};

export default BarcodeScanner;
