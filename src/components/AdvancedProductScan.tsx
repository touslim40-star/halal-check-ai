import { useRef, useState } from "react";
import { Camera, Images, Loader2, Sparkles, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { prepareImage } from "@/lib/imagePrep";

type PreparedPhoto = {
  id: string;
  preview: string;
  name: string;
};

interface AdvancedProductScanProps {
  onAnalyze: (images: string[], productName: string) => void;
  onClose: () => void;
}

const COPY = {
  ar: {
    title: "الفحص المتقدم متعدد الصور",
    badge: "ADVANCED AI",
    intro: "صوّر المنتج من أكثر من زاوية حتى يقرأ الذكاء الاصطناعي الملصق والمكونات ويقارن المعلومات بدل الاعتماد على لقطة واحدة.",
    steps: "أفضل نتيجة: صورة الواجهة، صورة واضحة لقائمة المكونات، وصورة إضافية للبيانات أو الشهادة إن وُجدت.",
    camera: "التقط صورة",
    gallery: "اختر من المعرض",
    product: "اسم المنتج (اختياري)",
    placeholder: "مثال: اسم المنتج أو العلامة التجارية",
    count: "صور مضافة",
    analyze: "حلّل الصور بالذكاء الاصطناعي",
    preparing: "نجهّز الصور...",
    remove: "حذف الصورة",
    close: "رجوع",
    limit: "يمكن إضافة 3 صور كحد أقصى.",
    large: "حجم الصور كبير. احذف صورة أو التقطها بجودة/حجم أقل.",
    blurry: "إحدى الصور غير واضحة. أعد تصويرها مع إظهار قائمة المكونات بوضوح.",
    tooDark: "إحدى الصور مظلمة جداً. أضف إضاءة ثم أعد تصويرها.",
    invalid: "اختر صورًا بصيغة JPG أو PNG أو WebP.",
    privacy: "يتطلب هذا الفحص اتصالًا بالإنترنت؛ تُرسل الصور إلى خدمة التحليل لمعالجتها.",
    empty: "أضف صورة واحدة على الأقل للبدء.",
  },
  fr: {
    title: "Analyse avancée multi-photos",
    badge: "ADVANCED AI",
    intro: "Photographiez le produit sous plusieurs angles pour que l’IA lise l’étiquette et les ingrédients au lieu de dépendre d’une seule image.",
    steps: "Pour de meilleurs résultats : face avant, liste des ingrédients bien lisible et informations ou certificat si disponibles.",
    camera: "Prendre une photo",
    gallery: "Choisir dans la galerie",
    product: "Nom du produit (facultatif)",
    placeholder: "Nom du produit ou de la marque",
    count: "Photos ajoutées",
    analyze: "Analyser avec l’IA",
    preparing: "Préparation des photos...",
    remove: "Supprimer la photo",
    close: "Retour",
    limit: "Vous pouvez ajouter 3 photos maximum.",
    large: "Les images sont trop volumineuses. Supprimez-en une ou réduisez leur taille.",
    blurry: "Une photo est floue. Reprenez-la en cadrant clairement la liste des ingrédients.",
    tooDark: "Une photo est trop sombre. Ajoutez de la lumière puis reprenez-la.",
    invalid: "Choisissez des images JPG, PNG ou WebP.",
    privacy: "Cette analyse nécessite Internet ; les photos sont envoyées au service d’analyse.",
    empty: "Ajoutez au moins une photo pour commencer.",
  },
  en: {
    title: "Advanced multi-photo scan",
    badge: "ADVANCED AI",
    intro: "Capture the product from several angles so AI can read the label and ingredients instead of relying on a single image.",
    steps: "Best results: front of the pack, a clear ingredients list, and any extra product details or certificate if available.",
    camera: "Take a photo",
    gallery: "Choose from gallery",
    product: "Product name (optional)",
    placeholder: "Product name or brand",
    count: "Photos added",
    analyze: "Analyze photos with AI",
    preparing: "Preparing photos...",
    remove: "Remove photo",
    close: "Back",
    limit: "Add up to 3 photos.",
    large: "The images are too large. Remove one or capture smaller images.",
    blurry: "One photo is blurry. Retake it with the ingredient list clearly framed.",
    tooDark: "One photo is too dark. Add light and retake it.",
    invalid: "Choose JPG, PNG, or WebP images.",
    privacy: "This scan requires internet; photos are sent to the analysis service for processing.",
    empty: "Add at least one photo to begin.",
  },
} as const;

const MAX_PHOTOS = 3;
const MAX_TOTAL_IMAGE_CHARS = 2_550_000;
const MAX_SINGLE_IMAGE_CHARS = 1_000_000;

export default function AdvancedProductScan({ onAnalyze, onClose }: AdvancedProductScanProps) {
  const { lang } = useLanguage();
  const c = COPY[lang] ?? COPY.en;
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<PreparedPhoto[]>([]);
  const [productName, setProductName] = useState("");
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState("");

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList?.length || preparing) return;
    const available = MAX_PHOTOS - photos.length;
    if (available <= 0) {
      setError(c.limit);
      return;
    }

    const selected = Array.from(fileList).slice(0, available);
    setPreparing(true);
    setError("");
    let totalChars = photos.reduce((sum, photo) => sum + photo.preview.length, 0);
    const additions: PreparedPhoto[] = [];

    try {
      for (const file of selected) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          setError(c.invalid);
          continue;
        }

        const prepared = await prepareImage(file, { maxEdge: 1300, quality: 0.76 });
        if (prepared.tooDark || prepared.blurry) {
          setError(prepared.tooDark ? c.tooDark : c.blurry);
          continue;
        }
        if (prepared.dataUrl.length > MAX_SINGLE_IMAGE_CHARS || totalChars + prepared.dataUrl.length > MAX_TOTAL_IMAGE_CHARS) {
          setError(c.large);
          break;
        }

        totalChars += prepared.dataUrl.length;
        additions.push({
          id: `${Date.now()}-${additions.length}-${file.name}`,
          preview: prepared.dataUrl,
          name: file.name,
        });
      }

      setPhotos((current) => [...current, ...additions].slice(0, MAX_PHOTOS));
      if (fileList.length > available) setError(c.limit);
    } catch {
      setError(c.invalid);
    } finally {
      setPreparing(false);
    }
  };

  const removePhoto = (id: string) => {
    setPhotos((current) => current.filter((photo) => photo.id !== id));
    setError("");
  };

  return (
    <Card className="mx-auto my-5 max-w-3xl overflow-hidden border border-primary/25 bg-card/95 p-4 shadow-xl shadow-primary/10 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-black tracking-[.2em] text-primary">{c.badge}</span>
            <h2 className="text-xl font-black text-foreground">{c.title}</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{c.intro}</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>{c.close}</Button>
      </div>

      <div className="mt-4 rounded-2xl border border-primary/15 bg-primary/5 p-3 text-xs leading-6 text-muted-foreground">
        {c.steps}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button type="button" onClick={() => cameraRef.current?.click()} disabled={preparing || photos.length >= MAX_PHOTOS} className="min-h-12 gap-2 rounded-xl">
          <Camera className="h-4 w-4" />
          {c.camera}
        </Button>
        <Button type="button" variant="outline" onClick={() => galleryRef.current?.click()} disabled={preparing || photos.length >= MAX_PHOTOS} className="min-h-12 gap-2 rounded-xl">
          <Images className="h-4 w-4" />
          {c.gallery}
        </Button>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="hidden"
        onChange={(event) => {
          const files = event.currentTarget.files;
          event.currentTarget.value = "";
          void addFiles(files);
        }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(event) => {
          const files = event.currentTarget.files;
          event.currentTarget.value = "";
          void addFiles(files);
        }}
      />

      {preparing && (
        <p role="status" className="mt-3 flex items-center gap-2 text-sm font-semibold text-primary">
          <Loader2 className="h-4 w-4 animate-spin" />
          {c.preparing}
        </p>
      )}

      {photos.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-bold text-foreground">{c.count} ({photos.length}/{MAX_PHOTOS})</p>
          <div className="grid grid-cols-3 gap-2">
            {photos.map((photo, index) => (
              <div key={photo.id} className="relative overflow-hidden rounded-xl border bg-muted">
                <img src={photo.preview} alt={`${c.count} ${index + 1}`} className="aspect-square w-full object-cover" />
                <span className="absolute bottom-1 start-1 rounded-md bg-black/70 px-2 py-1 text-[10px] font-bold text-white">{index + 1}</span>
                <button
                  type="button"
                  onClick={() => removePhoto(photo.id)}
                  aria-label={c.remove}
                  title={c.remove}
                  className="absolute end-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 space-y-3">
        <Input value={productName} onChange={(event) => setProductName(event.target.value.slice(0, 120))} placeholder={c.placeholder} aria-label={c.product} />
        {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        <Button
          type="button"
          disabled={preparing || photos.length === 0}
          onClick={() => onAnalyze(photos.map((photo) => photo.preview), productName.trim())}
          className="min-h-14 w-full gap-2 rounded-xl text-base font-extrabold shadow-lg"
        >
          <Sparkles className="h-5 w-5" />
          {c.analyze}
        </Button>
        <p className="text-center text-[11px] leading-5 text-muted-foreground">{c.privacy}</p>
      </div>
    </Card>
  );
}
