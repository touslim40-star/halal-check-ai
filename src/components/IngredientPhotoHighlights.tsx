import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, HelpCircle, Eye, EyeOff, Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import type { AnalysisResult } from "./AnalysisResults";
import { matchIngredientHighlights, photoIngredients, type IngredientHighlight } from "@/lib/ingredientHighlights";

const tones = {
  harmful: { text: "text-harmful", border: "border-harmful", fill: "bg-harmful/20", icon: AlertTriangle, key: "photoRisky" },
  safe: { text: "text-safe", border: "border-safe", fill: "bg-safe/20", icon: CheckCircle2, key: "photoBeneficial" },
  suspicious: { text: "text-suspicious", border: "border-suspicious", fill: "bg-suspicious/20", icon: HelpCircle, key: "photoUncertain" },
};

export default function IngredientPhotoHighlights({ image, result }: { image: string; result: AnalysisResult }) {
  const { t } = useLanguage();
  const items = useMemo(() => photoIngredients(result), [result]);
  const [highlights, setHighlights] = useState<IngredientHighlight[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [visible, setVisible] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let worker: Awaited<ReturnType<typeof import("tesseract.js")["createWorker"]>> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setHighlights([]);
    setSelected(null);
    setVisible(true);
    setStatus("loading");
    const locate = async () => {
      try {
        const source = new Image();
        source.src = image;
        await source.decode();
        if (cancelled) return;
        const scale = Math.min(1, 1800 / Math.max(source.naturalWidth, source.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(source.naturalWidth * scale);
        canvas.height = Math.round(source.naturalHeight * scale);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Image unavailable");
        context.drawImage(source, 0, 0, canvas.width, canvas.height);
        const { createWorker } = await import("tesseract.js");
        if (cancelled) return;
        worker = await createWorker(["eng", "fra", "ara"]);
        if (cancelled) { await worker.terminate(); return; }
        const { data } = await worker.recognize(canvas, {}, { blocks: true });
        if (cancelled) return;
        const words = (data.blocks ?? []).flatMap((block) => block.paragraphs.flatMap((paragraph) => paragraph.lines.flatMap((line) => line.words)));
        setHighlights(matchIngredientHighlights(items, words, canvas.width, canvas.height));
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      } finally {
        if (timer) clearTimeout(timer);
        await worker?.terminate();
      }
    };
    timer = setTimeout(() => {
      cancelled = true;
      setStatus("error");
      void worker?.terminate();
    }, 60000);
    void locate();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      void worker?.terminate();
    };
  }, [image, items, attempt]);

  const located = new Set(highlights.map((highlight) => highlight.id));
  return (
    <section aria-label={t("photoHighlights")} className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-lg">{t("photoHighlights")}</h3>
        <Button variant="outline" size="icon" disabled={!highlights.length} onClick={() => setVisible(!visible)} aria-label={visible ? t("photoHide") : t("photoShow")} title={visible ? t("photoHide") : t("photoShow")} aria-pressed={visible}>
          {visible ? <Eye /> : <EyeOff />}
        </Button>
      </div>
      <div className="relative overflow-hidden rounded-lg border bg-muted" dir="ltr">
        <img src={image} alt={t("photoScanned")} className="block w-full h-auto" />
        {visible && highlights.map((highlight, index) => {
          const tone = tones[highlight.kind];
          return (
            <Button key={`${highlight.id}-${index}`} variant="ghost" className={`absolute min-w-0 min-h-0 h-auto rounded-sm p-0 border-2 hover:${tone.fill} ${tone.border} ${tone.fill} ${selected === highlight.id ? "ring-2 ring-ring z-10" : ""}`}
              style={{ left: `${highlight.box.x}%`, top: `${highlight.box.y}%`, width: `${highlight.box.width}%`, height: `${highlight.box.height}%` }}
              aria-label={`${highlight.ingredient.name}: ${t(tone.key)}`} title={`${highlight.ingredient.name}: ${t(tone.key)}`} aria-pressed={selected === highlight.id} onClick={() => setSelected(highlight.id)}>
              <span className={`absolute -top-3 left-0 px-1 rounded-sm bg-background ${tone.text} text-xs font-bold leading-4 border ${tone.border}`}>{highlight.id}</span>
            </Button>
          );
        })}
      </div>
      <div role="status" className="text-sm text-muted-foreground flex items-center gap-2">
        {status === "loading" ? <><Loader2 className="size-4 shrink-0 animate-spin motion-reduce:animate-none" />{t("photoLocating")}</> : status === "error" ? <>{t("photoError")}<Button variant="ghost" size="icon" onClick={() => setAttempt(attempt + 1)} aria-label={t("photoRetry")} title={t("photoRetry")}><RotateCcw /></Button></> : <span>{located.size}/{items.length} {t("photoLocated")}</span>}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
        {Object.values(tones).map((tone) => <span key={tone.key} className={`flex items-center gap-1 ${tone.text}`}><tone.icon className="size-4" />{t(tone.key)}</span>)}
      </div>
      {items.map((item) => {
        const tone = tones[item.kind];
        const Icon = tone.icon;
        return <div key={item.id} className={`border-s-2 ps-3 py-2 ${tone.border} ${selected === item.id ? "bg-muted" : ""}`}>
          <Button variant="ghost" className="h-auto w-full justify-start whitespace-normal text-start p-0 hover:bg-transparent" disabled={!located.has(item.id)} onClick={() => setSelected(selected === item.id ? null : item.id)} aria-pressed={selected === item.id}>
            <span className={`shrink-0 ${tone.text}`}><Icon className="size-4" /></span>
            <span className="min-w-0 break-words">{item.id}. {item.ingredient.name}{item.ingredient.e_number ? ` (${item.ingredient.e_number})` : ""} <span className={tone.text}>— {t(tone.key)}</span></span>
          </Button>
          {!located.has(item.id) && status !== "loading" && <p className="text-xs text-muted-foreground mt-1">{t("photoNotLocated")}</p>}
          {selected === item.id && <p className="mt-2 text-sm text-muted-foreground break-words">{item.ingredient.reason || item.ingredient.description}</p>}
        </div>;
      })}
    </section>
  );
}