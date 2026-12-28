import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Trash2, Wifi, WifiOff, ScanSearch, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

type SavedPhoto = { id: number; blob: Blob; createdAt: number };
const DB_NAME = "halalcheck-offline-captures";
const STORE = "photos";

function openPhotoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function getPhotos(): Promise<SavedPhoto[]> {
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, "readonly").objectStore(STORE).getAll();
    request.onsuccess = () => { db.close(); resolve(request.result as SavedPhoto[]); };
    request.onerror = () => { db.close(); reject(request.error); };
  });
}
async function savePhoto(blob: Blob): Promise<void> {
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).add({ blob, createdAt: Date.now() });
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
async function deletePhoto(id: number): Promise<void> {
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

type Props = { onImageSelected: (file: File, preview: string) => void };

export default function OfflineCameraCapture({ onImageSelected }: Props) {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const fr = lang === "fr";
  const inputRef = useRef<HTMLInputElement>(null);
  const [online, setOnline] = useState(() => typeof navigator === "undefined" ? true : navigator.onLine);
  const [photos, setPhotos] = useState<SavedPhoto[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPhotos, setShowPhotos] = useState(false);
  const photoUrls = useMemo(() => showPhotos ? photos.map((photo) => ({ ...photo, url: URL.createObjectURL(photo.blob) })) : [], [photos, showPhotos]);
  useEffect(() => () => photoUrls.forEach((photo) => URL.revokeObjectURL(photo.url)), [photoUrls]);

  const refresh = async () => {
    try { setPhotos(await getPhotos()); setError(""); }
    catch { setError(ar ? "تعذّر فتح التخزين المحلي على هذا الجهاز." : fr ? "Stockage local indisponible sur cet appareil." : "Local storage is unavailable on this device."); }
  };
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    void refresh();
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  const handleCapture = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true); setError("");
    try { await savePhoto(file); await refresh(); }
    catch { setError(ar ? "لم نتمكن من حفظ الصورة. تحقق من مساحة التخزين." : fr ? "Impossible d’enregistrer la photo. Vérifiez l’espace disponible." : "Could not save the photo. Check available storage."); }
    finally { setBusy(false); }
  };

  const analyzeSavedPhoto = (photo: SavedPhoto) => {
    if (!online) return;
    const type = photo.blob.type || "image/jpeg";
    const extension = type.includes("png") ? "png" : type.includes("webp") ? "webp" : "jpg";
    const file = new File([photo.blob], `saved-ingredients-${photo.id}.${extension}`, { type });
    const preview = photoUrls.find((item) => item.id === photo.id)?.url;
    if (preview) onImageSelected(file, preview);
  };

  return (
    <Card id="offline-camera-studio" className="hc-camera-studio my-4 overflow-hidden border border-primary/25 bg-gradient-to-br from-primary/10 via-card to-cyan-500/[0.04] p-4 shadow-md">
      <div className="flex items-start gap-3">
        <div className="hc-camera-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary"><Camera className="h-5 w-5" /></div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-black text-foreground">{ar ? "كاميرا المنتجات — متاحة دائماً" : fr ? "Caméra produit — toujours disponible" : "Product camera — always available"}</h3>
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${online ? "bg-emerald-500/15 text-emerald-600" : "bg-amber-500/15 text-amber-600"}`}>
              {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {online ? (ar ? "متصل" : fr ? "En ligne" : "Online") : (ar ? "دون إنترنت" : fr ? "Hors ligne" : "Offline")}
            </span>
          </div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{ar ? "صوّر المكونات واحفظ الصورة على جهازك في أي وقت. عند توفر الإنترنت يمكنك اختيار الصورة المحفوظة وإرسالها للفحص." : fr ? "Photographiez et enregistrez les ingrédients à tout moment. Avec Internet, vous pourrez lancer l’analyse d’une photo enregistrée." : "Capture and save ingredient photos at any time. When online, choose a saved photo to submit it for AI analysis."}</p>
        </div>
      </div>
      <input ref={inputRef} type="file" accept="image/*" capture="environment" onChange={handleCapture} className="hidden" />
      <Button className="hc-camera-trigger mt-4 w-full gap-2" disabled={busy} onClick={() => inputRef.current?.click()}>
        <Camera className="h-4 w-4" />{busy ? (ar ? "جارٍ الحفظ..." : fr ? "Enregistrement..." : "Saving...") : (ar ? "افتح الكاميرا والتقط صورة" : fr ? "Ouvrir la caméra et prendre une photo" : "Open camera and take photo")}
      </Button>
      {error && <p role="alert" className="mt-3 text-xs text-destructive">{error}</p>}
      <Button
        type="button"
        variant="outline"
        className="mt-3 w-full justify-between"
        onClick={() => setShowPhotos((visible) => !visible)}
        aria-expanded={showPhotos}
      >
        <span>{ar ? "الصور المحفوظة على هذا الجهاز" : fr ? "Photos enregistrées sur cet appareil" : "Photos saved on this device"}</span>
        <span className="inline-flex items-center gap-2">
          <span className="min-w-6 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">{photos.length}</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${showPhotos ? "rotate-180" : ""}`} />
        </span>
      </Button>
      {showPhotos && photos.length > 0 && <div className="mt-3 space-y-2">
        {photoUrls.map((photo) => <div key={photo.id} className="hc-camera-photo-row flex items-center gap-3 rounded-xl border bg-background/70 p-2">
          <img src={photo.url} alt={ar ? "صورة مكونات محفوظة" : fr ? "Photo d’ingrédients enregistrée" : "Saved ingredient photo"} className="h-16 w-16 rounded-lg object-cover" />
          <span className="min-w-0 flex-1 text-xs text-muted-foreground">{new Date(photo.createdAt).toLocaleString()}</span>
          <Button variant="outline" size="sm" className="gap-1" disabled={!online} onClick={() => analyzeSavedPhoto(photo)}><ScanSearch className="h-3.5 w-3.5" />{ar ? "افحص" : fr ? "Analyser" : "Analyze"}</Button>
          <Button variant="ghost" size="icon" aria-label={ar ? "حذف الصورة" : fr ? "Supprimer la photo" : "Delete photo"} onClick={async () => { await deletePhoto(photo.id); await refresh(); }}><Trash2 className="h-4 w-4" /></Button>
        </div>)}
        {!online && <p className="text-[11px] leading-5 text-muted-foreground">{ar ? "الفحص بالذكاء الاصطناعي يتطلب الإنترنت. صورك تبقى محفوظة محلياً ولا تُرسل تلقائياً." : fr ? "L’analyse IA nécessite Internet. Vos photos restent stockées localement et ne sont jamais envoyées automatiquement." : "AI analysis requires internet. Photos stay on this device and are never uploaded automatically."}</p>}
      </div>}
    </Card>
  );
}
