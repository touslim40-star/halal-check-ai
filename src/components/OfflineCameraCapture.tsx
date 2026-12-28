import { useEffect, useRef, useState } from "react";
import { Camera, Trash2, WifiOff } from "lucide-react";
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

export default function OfflineCameraCapture() {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const fr = lang === "fr";
  const inputRef = useRef<HTMLInputElement>(null);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [photos, setPhotos] = useState<SavedPhoto[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    try { setPhotos(await getPhotos()); }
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

  useEffect(() => {
    const urls = photos.map((p) => URL.createObjectURL(p.blob));
    return () => urls.forEach(URL.revokeObjectURL);
  }, [photos]);

  const handleCapture = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      await savePhoto(file);
      await refresh();
    } catch {
      setError(ar ? "لم نتمكن من حفظ الصورة. تحقق من مساحة التخزين." : fr ? "Impossible d’enregistrer la photo. Vérifiez l’espace disponible." : "Could not save the photo. Check available storage.");
    } finally { setBusy(false); }
  };

  if (online) return null;

  return (
    <Card className="my-4 border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-card to-card p-4 shadow-md">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600"><WifiOff className="h-5 w-5" /></div>
        <div className="min-w-0 flex-1">
          <h3 className="font-black text-foreground">{ar ? "التصوير دون إنترنت" : fr ? "Photo hors ligne" : "Offline camera"}</h3>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{ar ? "التقط صورة لقائمة المكونات واحفظها على جهازك. ستبقى محفوظة محلياً حتى تعود للاتصال؛ لا يتم تحليلها بالذكاء الاصطناعي دون إنترنت." : fr ? "Photographiez la liste des ingrédients et gardez-la sur cet appareil. L’analyse IA nécessitera une connexion." : "Capture the ingredient list and keep it on this device. AI analysis will require an internet connection."}</p>
        </div>
      </div>
      <input ref={inputRef} type="file" accept="image/*" capture="environment" onChange={handleCapture} className="hidden" />
      <Button className="mt-4 w-full gap-2" disabled={busy} onClick={() => inputRef.current?.click()}>
        <Camera className="h-4 w-4" />{busy ? (ar ? "جارٍ الحفظ..." : fr ? "Enregistrement..." : "Saving...") : (ar ? "افتح الكاميرا والتقط صورة" : fr ? "Ouvrir la caméra" : "Open camera and capture")}
      </Button>
      {error && <p role="alert" className="mt-3 text-xs text-destructive">{error}</p>}
      {photos.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-xs font-bold text-foreground">{ar ? "الصور المحفوظة على هذا الجهاز" : fr ? "Photos enregistrées sur cet appareil" : "Photos saved on this device"} ({photos.length})</p>
          {photos.map((photo) => {
            const src = URL.createObjectURL(photo.blob);
            return <div key={photo.id} className="flex items-center gap-3 rounded-xl border bg-background/70 p-2">
              <img src={src} alt={ar ? "صورة مكونات محفوظة" : fr ? "Photo d’ingrédients enregistrée" : "Saved ingredient photo"} className="h-16 w-16 rounded-lg object-cover" />
              <span className="min-w-0 flex-1 text-xs text-muted-foreground">{new Date(photo.createdAt).toLocaleString()}</span>
              <Button variant="ghost" size="icon" aria-label={ar ? "حذف الصورة" : fr ? "Supprimer la photo" : "Delete photo"} onClick={async () => { await deletePhoto(photo.id); await refresh(); }}><Trash2 className="h-4 w-4" /></Button>
            </div>;
          })}
          <p className="text-[11px] leading-5 text-muted-foreground">{ar ? "عند عودة الإنترنت، افتح الصورة المحفوظة وارفعها للفحص. لا تُرسل الصور تلقائياً." : fr ? "Quand Internet revient, sélectionnez une photo enregistrée pour lancer l’analyse. Aucun envoi automatique." : "When internet returns, select a saved photo to submit it for analysis. Photos are never uploaded automatically."}</p>
        </div>
      )}
    </Card>
  );
}
