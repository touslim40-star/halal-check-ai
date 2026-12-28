import { useEffect, useRef, useState, useCallback } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { X, ScanBarcode, Camera, ImagePlus, Zap, ZapOff } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { prepareImage, cameraFrameCrop } from "@/lib/imagePrep";
import { isValidGtin } from "@/lib/gtin";

type Mode = "barcode" | "photo";

interface ScanScreenProps {
  initialMode?: Mode;
  onBarcode: (barcode: string) => void;
  onPhoto: (file: File, preview: string) => void;
  onClose: () => void;
  lockMode?: boolean;
  purpose?: "ingredients" | "plate";
}

const labels = {
  ar: {
    torch: "الكشاف",
    close: "إغلاق",
    barcode: "باركود",
    photo: "صورة",
    hintBarcode: "ضع الباركود داخل الإطار",
    hintPhoto: "صوّر قائمة المكونات داخل الإطار",
    hintPlate: "صوّر طبق الطعام كاملاً من الأعلى قدر الإمكان",
    blurryPlate: "الصورة غير واضحة. أبعد الهاتف قليلاً حتى يظهر الطبق كاملاً وثبّت التصوير.",
    capturePlate: "حلّل الطبق",
    scanNow: "SCAN NOW",
    gallery: "المعرض",
    permError: "تعذّر الوصول إلى الكاميرا. تحقق من الأذونات.",
    detecting: "جاري التعرف…",
    blurry: "الصورة غير واضحة. ثبّت الهاتف وقرّب على قائمة المكونات ثم أعد التصوير.",
    tooDark: "الإضاءة ضعيفة. أضف إضاءة ثم أعد التصوير.",
  },
  fr: {
    torch: "Lampe",
    close: "Fermer",
    barcode: "Code-barres",
    photo: "Photo",
    hintBarcode: "Placez le code-barres dans le cadre",
    hintPhoto: "Cadrez la liste des ingrédients",
    hintPlate: "Photographiez le plat entier, de préférence du dessus",
    blurryPlate: "Photo floue. Reculez pour cadrer tout le plat et stabilisez le téléphone.",
    capturePlate: "Analyser le plat",
    scanNow: "SCAN NOW",
    gallery: "Galerie",
    permError: "Accès caméra refusé. Vérifiez les permissions.",
    detecting: "Détection…",
    blurry: "Photo floue. Stabilisez et rapprochez-vous des ingrédients.",
    tooDark: "Éclairage insuffisant. Ajoutez de la lumière.",
  },
  en: {
    torch: "Flashlight",
    close: "Close",
    barcode: "Barcode",
    photo: "Photo",
    hintBarcode: "Place the barcode inside the frame",
    hintPhoto: "Frame the ingredients list",
    hintPlate: "Photograph the whole meal, preferably from above",
    blurryPlate: "Blurry photo. Move back until the whole plate fits and hold the camera steady.",
    capturePlate: "Analyze plate",
    scanNow: "SCAN NOW",
    gallery: "Gallery",
    permError: "Camera access denied. Check permissions.",
    detecting: "Detecting…",
    blurry: "Blurry photo. Hold steady and get closer to the ingredients.",
    tooDark: "Too dark. Add more light and retake.",
  },
};

const ScanScreen = ({ initialMode = "barcode", onBarcode, onPhoto, onClose, lockMode = false, purpose = "ingredients" }: ScanScreenProps) => {
  const { lang } = useLanguage();
  const l = labels[lang as keyof typeof labels] ?? labels.en;
  const [mode, setMode] = useState<Mode>(initialMode);
  const [error, setError] = useState("");
  const [detecting, setDetecting] = useState(false);

  const [cameraReady, setCameraReady] = useState(false);
  const [torchAvailable, setTorchAvailable] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);

  // Barcode scanner refs
  const qrRef = useRef<Html5Qrcode | null>(null);
  const qrRunning = useRef(false);
  const lastCodeRef = useRef<string>("");
  const hitsRef = useRef(0);
  const handledRef = useRef<Set<string>>(new Set());


  // Photo mode refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopAll = useCallback(async () => {
    if (qrRunning.current && qrRef.current) {
      qrRunning.current = false;
      try { await qrRef.current.stop(); } catch {}
      try { qrRef.current.clear(); } catch {}
      qrRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  // Start barcode mode
  useEffect(() => {
    if (mode !== "barcode") return;
    let cancelled = false;
    setError("");
    const scannerId = "scan-barcode-reader";
    const scanner = new Html5Qrcode(scannerId, {
      verbose: false,
      // Retail product codes only; ignoring QR and unrelated formats reduces false detections.
      formatsToSupport: [
        Html5QrcodeSupportedFormats.EAN_13,
        Html5QrcodeSupportedFormats.EAN_8,
        Html5QrcodeSupportedFormats.UPC_A,
        Html5QrcodeSupportedFormats.ITF,
      ],
    });
    qrRef.current = scanner;
    scanner
      .start(
        { facingMode: "environment" },
        { fps: 15, qrbox: { width: 280, height: 180 } },
        (decodedText) => {
          if (cancelled || !qrRunning.current) return;
          const code = decodedText.trim();
          // Ignore QR payloads and invalid GTINs before accepting a barcode.
          if (!isValidGtin(code)) {
            lastCodeRef.current = "";
            hitsRef.current = 0;
            return;
          }
          // Require two consecutive identical reads → no misreads
          if (lastCodeRef.current !== code) {
            lastCodeRef.current = code;
            hitsRef.current = 1;
            return;
          }
          hitsRef.current += 1;
          if (hitsRef.current < 2) return;
          // Never re-fire the same product twice in a session
          if (handledRef.current.has(code)) return;
          handledRef.current.add(code);
          qrRunning.current = false;
          setDetecting(true);
          if (navigator.vibrate) navigator.vibrate(80);
          scanner.stop().then(() => onBarcode(code)).catch(() => onBarcode(code));
        },
        () => {},
      )
      .then(() => {
        if (cancelled) { scanner.stop().catch(() => {}); return; }
        qrRunning.current = true;
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Barcode start error", err);
        setError(l.permError);
      });


    return () => {
      cancelled = true;
      if (qrRunning.current) {
        qrRunning.current = false;
        scanner.stop().catch(() => {});
      }
    };
  }, [mode, onBarcode, l.permError]);

  // Start photo mode (live <video> stream)
  useEffect(() => {
    if (mode !== "photo") return;
    setCameraReady(false);
    setTorchAvailable(false);
    setTorchOn(false);
    let cancelled = false;
    setError("");
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const capabilities = stream.getVideoTracks()[0]?.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
        setTorchAvailable(capabilities?.torch === true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (e) {
        if (cancelled) return;
        console.error("Camera error", e);
        setError(l.permError);
      }
    })();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [mode, l.permError]);

  useEffect(() => () => { stopAll(); }, [stopAll]);

  const switchMode = async (next: Mode) => {
    if (next === mode || busyRef.current) return;
    await stopAll();
    setCameraReady(false);
    setDetecting(false);
    setMode(next);
  };

  const handleClose = async () => {
    await stopAll();
    onClose();
  };

  const capturePhoto = useCallback(async () => {
    const video = videoRef.current;
    const frame = frameRef.current;
    if (!video || !frame || !cameraReady || !video.videoWidth || busyRef.current) return;
    busyRef.current = true;
    setDetecting(true);
    setError("");
    if (navigator.vibrate) navigator.vibrate(40);
    try {
      // Ingredient mode frames the label tightly; VIP plate mode uses a wider frame
      // and a little more image detail to keep the entire meal visible.
      const crop = cameraFrameCrop({ width: video.videoWidth, height: video.videoHeight },
        video.getBoundingClientRect(), frame.getBoundingClientRect());
      const prepared = await prepareImage(video, {
        crop,
        maxEdge: purpose === "plate" ? 1800 : 1400,
        quality: purpose === "plate" ? 0.88 : 0.85,
      });
      if (prepared.blurry || prepared.tooDark) {
        setDetecting(false);
        setError(prepared.tooDark ? l.tooDark : purpose === "plate" ? l.blurryPlate : l.blurry);
        return;
      }
      const blob = await (await fetch(prepared.dataUrl)).blob();
      const file = new File([blob], `scan-${Date.now()}.jpg`, { type: "image/jpeg" });
      await stopAll();
      onPhoto(file, prepared.dataUrl);
    } catch {
      setDetecting(false);
      setError(purpose === "plate" ? l.blurryPlate : l.blurry);
    } finally {
      busyRef.current = false;
    }
  }, [onPhoto, stopAll, cameraReady, purpose, l.blurry, l.blurryPlate, l.tooDark]);

  const onGalleryPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || busyRef.current) return;
    busyRef.current = true;
    setError("");
    setDetecting(true);
    try {
      const prepared = await prepareImage(file);
      if (prepared.tooDark || prepared.blurry) {
        setDetecting(false);
        setError(prepared.tooDark ? l.tooDark : purpose === "plate" ? l.blurryPlate : l.blurry);
        return;
      }
      const blob = await (await fetch(prepared.dataUrl)).blob();
      const prepFile = new File([blob], file.name, { type: "image/jpeg" });
      await stopAll();
      onPhoto(prepFile, prepared.dataUrl);
    } catch {
      setDetecting(false);
      setError(purpose === "plate" ? l.blurryPlate : l.blurry);
    } finally {
      busyRef.current = false;
    }
  };

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      await track.applyConstraints({ advanced: [{ torch: !torchOn } as MediaTrackConstraintSet] });
      setTorchOn(!torchOn);
    } catch { setTorchAvailable(false); }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black text-white overflow-hidden">
      {/* Camera surface */}
      <div className="absolute inset-0">
        {mode === "barcode" ? (
          <div id="scan-barcode-reader" className="w-full h-full [&_video]:!w-full [&_video]:!h-full [&_video]:!object-cover" />
        ) : (
          <video
            ref={videoRef}
            playsInline
            muted
            onLoadedData={() => setCameraReady(true)}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Dim overlay with cut-out frame */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          ref={frameRef}
          data-testid="camera-frame"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-3xl"
          style={{
            width: purpose === "plate" ? "min(92vw, 520px)" : "min(82vw, 360px)",
            height: mode === "barcode" ? "min(200px, 32vh)" : purpose === "plate" ? "min(52vh, 430px)" : "min(320px, 40vh)",
            boxShadow: "0 0 0 9999px rgba(0,0,0,0.55)",
          }}
        >
          {/* Frame corners */}
          {["tl", "tr", "bl", "br"].map((c) => (
            <span
              key={c}
              className={`absolute w-8 h-8 border-emerald-400 ${
                c === "tl" ? "top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-3xl" :
                c === "tr" ? "top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-3xl" :
                c === "bl" ? "bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-3xl" :
                "bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-3xl"
              }`}
            />
          ))}
          {/* Scanning line is for label photos, not full-meal photography. */}
          {purpose !== "plate" && (
            <div className="absolute inset-x-3 top-0 h-full overflow-hidden rounded-3xl">
              <div className="animate-scanline h-[3px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_18px_4px_rgba(52,211,153,0.7)]" />
            </div>
          )}
        </div>
      </div>

      {/* Top bar */}
      <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-3 bg-gradient-to-b from-black/70 to-transparent">
        <button
          onClick={handleClose}
          className="w-11 h-11 rounded-full bg-white/15 backdrop-blur flex items-center justify-center active:scale-95 transition"
          aria-label={l.close}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Mode toggle pill */}
        {!lockMode && <div className="flex bg-white/15 backdrop-blur rounded-full p-1">
          <button
            onClick={() => switchMode("barcode")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all ${
              mode === "barcode" ? "bg-emerald-500 text-white shadow-lg" : "text-white/80"
            }`}
          >
            <ScanBarcode className="w-4 h-4" />
            {l.barcode}
          </button>
          <button
            onClick={() => switchMode("photo")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-all ${
              mode === "photo" ? "bg-emerald-500 text-white shadow-lg" : "text-white/80"
            }`}
          >
            <Camera className="w-4 h-4" />
            {l.photo}
          </button>
        </div>}

        <div className="w-11" />
      </div>

      {/* Hint text */}
      <div className="absolute left-0 right-0 z-10 text-center px-6" style={{ top: "max(85px, calc(50% - min(160px, 20vh) - 48px))" }}>
        <p className="inline-block text-sm font-semibold bg-black/55 backdrop-blur px-4 py-2 rounded-full">
          {detecting ? l.detecting : (mode === "photo" && purpose === "plate" ? l.hintPlate : mode === "barcode" ? l.hintBarcode : l.hintPhoto)}
        </p>
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-0 inset-x-0 z-10 pb-[max(env(safe-area-inset-bottom),1.25rem)] pt-6 bg-gradient-to-t from-black/80 to-transparent">
        {error && (
          <p role="alert" className="text-center text-red-400 text-sm mb-3 px-6">{error}</p>
        )}

        <div className="flex items-center justify-around max-w-md mx-auto px-6">
          {/* Gallery */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={detecting}
            className="flex flex-col items-center gap-1 text-white/80 active:scale-95 transition"
          >
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center">
              <ImagePlus className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold">{l.gallery}</span>
          </button>

          {/* SCAN NOW button */}
          <button
            onClick={mode === "photo" ? capturePhoto : undefined}
            disabled={mode === "barcode" || !cameraReady || detecting}
            className={`relative w-20 h-20 rounded-full flex items-center justify-center active:scale-95 transition-transform shadow-[0_10px_40px_-5px_rgba(16,185,129,0.7)] ${
              mode === "photo"
                ? "bg-emerald-500"
                : "bg-emerald-500/70 cursor-default"
            }`}
            aria-label={purpose === "plate" ? l.capturePlate : l.hintPhoto}
          >
            <span className="absolute inset-1 rounded-full border-[3px] border-white/90" />
            {mode === "photo" ? (
              <Camera className="w-7 h-7 text-white relative z-10" />
            ) : (
              <ScanBarcode className="w-7 h-7 text-white relative z-10 animate-pulse-soft" />
            )}
          </button>

          {/* Flashlight appears only when the active camera supports it. */}
          {mode === "photo" && torchAvailable ? (
            <button onClick={toggleTorch} aria-label={l.torch} aria-pressed={torchOn}
              disabled={detecting} className="flex flex-col items-center gap-1 text-white/80">
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
                {torchOn ? <Zap className="w-5 h-5" /> : <ZapOff className="w-5 h-5" />}
              </div>
              <span className="text-[11px] font-semibold">{l.torch}</span>
            </button>
          ) : <div className="flex flex-col items-center gap-1 text-white/80">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center">
              {mode === "barcode" ? <Zap className="w-5 h-5" /> : <ZapOff className="w-5 h-5" />}
            </div>
            <span className="text-[11px] font-semibold">{mode === "barcode" ? "AUTO" : "TAP"}</span>
          </div>}
        </div>

        <p className="text-center text-[11px] text-white/50 mt-3 px-6">
          HalalCheck AI · {purpose === "plate" ? "VIP Plate Lens" : mode === "barcode" ? l.barcode : l.photo} Mode
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={onGalleryPick}
        className="hidden"
      />
    </div>
  );
};

export default ScanScreen;
