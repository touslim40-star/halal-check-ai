import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAccount } from "@/hooks/useAccount";
import { supabase } from "@/integrations/supabase/client";
import {
  WifiOff, Download, Sparkles, CheckCircle2, Bot, Search,
  Crown, ShieldCheck, Radio, Camera, Loader2,
} from "lucide-react";
import { toast } from "sonner";

const OFFLINE_HARAM_DB = [
  { name: "E120", label: "E120 (كارمين / خنفساء الكوشينيل)", status: "haram", reason: "مستخرج من حشرات غير مذكاة حلالاً" },
  { name: "E441", label: "E441 (جيلاتين خنزيري / غير مذكى)", status: "haram", reason: "مشتق من عظام وجلود خنزير أو حيوانات غير مذكاة" },
  { name: "جيلاتين", label: "جيلاتين غير محدد المصدر", status: "suspect", reason: "قد يكون خنزيرياً أو بقرياً غير مذكى شرعاً" },
  { name: "gelatin", label: "Gelatin (جيلاتين غير محدد المصدر)", status: "suspect", reason: "قد يكون خنزيرياً أو بقرياً غير مذكى شرعاً" },
  { name: "gélatine", label: "Gélatine (جيلاتين غير محدد المصدر)", status: "suspect", reason: "قد يكون خنزيرياً أو بقرياً غير مذكى شرعاً" },
  { name: "دهن خنزير", label: "شحم أو دهن الخنزير (Lard)", status: "haram", reason: "محرم قطعي بنص القرآن الكريم" },
  { name: "lard", label: "Lard (دهن الخنزير)", status: "haram", reason: "محرم قطعي بنص القرآن الكريم" },
  { name: "خمر", label: "كحول / نبيذ / مستخلص الخمر", status: "haram", reason: "مسكر ومحرم استخدامه في الأطعمة" },
  { name: "E471", label: "E471 (مستحلب أحادي وثنائي الغليسريد)", status: "suspect", reason: "مشتبه به: قد يكون من دهون حيوانية إلا إذا كُتب عليه نباتي" },
  { name: "E904", label: "E904 (شيلاك)", status: "suspect", reason: "إفرازات حشرية مختلف في حكمها شرعاً" },
  { name: "E542", label: "E542 (فوسفات العظام)", status: "suspect", reason: "مشتق من عظام الحيوانات" },
];

const OFFLINE_AI_ANSWERS: Record<string, string> = {
  "جيلاتين": "الجيلاتين حلال إذا كان بقرياً مذكى أو سمكياً، ومحرم قطعاً إذا كان خنزيرياً أو من ميتة.",
  "e120": "E120 صبغة حمراء مستخرجة من حشرة الكوشينيل، يحرّمها أغلب العلماء والمالكية لاحتوائها على حشرات.",
  "e471": "E471 مستحلب مشبوه: إن كان مصدره نباتياً فهو حلال، وإن كان حيوانياً بدون تذكية فهو حرام.",
  "دجاج": "دجاج الدول غير المسلمة لا يحل إلا بتذكية شرعية موثوقة، تجنب الصعق والخنق.",
  "سمك": "جميع أنواع صيد البحر حلال طاهر بنص الحديث الشريف (هو الطهور ماؤه الحل ميتته).",
  "default": "في وضع أوفلاين: ننصحك بالتحقق من المصدر النباتي للمستحلبات واجتناب الجيلاتين الخنزيري وأرقام E120 وE441.",
};

export const OfflineModePack = () => {
  const { lang } = useLanguage();
  const { user, tier, isPremium } = useAccount();
  const navigate = useNavigate();
  const isVip = tier === "vip";
  const isAr = lang === "ar";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? !navigator.onLine : false
  );
  const [isDownloaded, setIsDownloaded] = useState<boolean>(
    () => localStorage.getItem("halalcheck_offline_pack") === "true"
  );
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [unlocking, setUnlocking] = useState<boolean>(false);

  const [scanQuery, setScanQuery] = useState("");
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [scansLeft, setScansLeft] = useState<number>(3);

  const [chatQuery, setChatQuery] = useState("");
  const [chatResult, setChatResult] = useState<string | null>(null);
  const [chatsLeft, setChatsLeft] = useState<number>(3);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => {
      setIsOffline(true);
      toast.warning(isAr ? "⚠️ انقطع اتصال الإنترنت! تم تفعيل وضع الأوفلاين تلقائياً." : "⚠️ Internet lost! Offline mode activated.");
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [isAr]);

  useEffect(() => {
    if (!user) {
      setIsUnlocked(false);
      return;
    }
    const cacheKey = `halalcheck_offline_unlocked_${user.id}`;
    setIsUnlocked(localStorage.getItem(cacheKey) === "true");

    if (navigator.onLine) {
      supabase
        .from("profiles")
        .select("offline_unlocked")
        .eq("user_id", user.id)
        .maybeSingle()
        .then(({ data }) => {
          const unlocked = Boolean((data as any)?.offline_unlocked);
          setIsUnlocked(unlocked);
          localStorage.setItem(cacheKey, unlocked ? "true" : "false");
        });
    }
  }, [user]);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const savedDate = localStorage.getItem("offline_usage_date");
    if (savedDate !== today) {
      localStorage.setItem("offline_usage_date", today);
      localStorage.setItem("offline_scans_left", "3");
      localStorage.setItem("offline_chats_left", "3");
      setScansLeft(3);
      setChatsLeft(3);
    } else {
      setScansLeft(parseInt(localStorage.getItem("offline_scans_left") || "3", 10));
      setChatsLeft(parseInt(localStorage.getItem("offline_chats_left") || "3", 10));
    }
  }, []);

  const hasFullAccess = isPremium || isVip || isUnlocked;

  const handleDownloadPack = () => {
    localStorage.setItem("halalcheck_offline_pack", "true");
    setIsDownloaded(true);
    toast.success(isAr ? "تم تنزيل قاعدة بيانات عدم الاتصال بنجاح!" : "Offline pack downloaded successfully!");
  };

  const handleUnlockWithPoints = async () => {
    if (!user) {
      toast.error(isAr ? "سجّل دخولك أولاً لتفعيل الميزة بالنقاط." : "Please sign in first to unlock with points.");
      navigate("/auth");
      return;
    }
    if (!navigator.onLine) {
      toast.error(isAr ? "يجب أن تكون متصلاً بالإنترنت لخصم النقاط وتفعيل الميزة." : "Connect to the internet to redeem points.");
      return;
    }

    setUnlocking(true);
    try {
      const { data, error } = await (supabase.rpc as any)("unlock_offline_with_points");
      if (error) throw error;

      const res = data as { ok?: boolean; error?: string; points_left?: number; already_unlocked?: boolean };
      if (!res?.ok) {
        toast.error(
          res?.error === "insufficient_points"
            ? (isAr ? "رصيدك غير كافٍ! تحتاج على الأقل 100 نقطة." : "Not enough points! You need at least 100 points.")
            : (isAr ? "تعذّر التفعيل، سجّل دخولك وحاول مجدداً." : "Could not unlock. Please sign in and retry.")
        );
        return;
      }

      localStorage.setItem(`halalcheck_offline_unlocked_${user.id}`, "true");
      setIsUnlocked(true);
      toast.success(
        res.already_unlocked
          ? (isAr ? "الميزة مفعّلة مسبقاً في حسابك ✅" : "Already unlocked on your account ✅")
          : (isAr ? `تم خصم 100 نقطة وتفعيل الوضع أوفلاين! المتبقي: ${res.points_left} نقطة.` : `Unlocked! 100 pts used (${res.points_left} left).`)
      );
    } catch {
      toast.error(isAr ? "حدث خطأ أثناء التحقق من النقاط." : "Error verifying points.");
    } finally {
      setUnlocking(false);
    }
  };

  const analyzeTextLocally = (rawText: string) => {
    const query = rawText.toLowerCase();
    const matches = OFFLINE_HARAM_DB.filter((item) => query.includes(item.name.toLowerCase()));
    if (matches.length > 0) {
      setScanResult(matches.map((m) => `⚠️ ${m.label}: ${m.reason}`).join("\n"));
    } else {
      setScanResult(
        isAr
          ? "✅ لم يُعثر على محرمات معروفة في القاعدة المحلية (أعد الفحص أونلاين للتأكد الكامل)."
          : "✅ No known haram ingredients found in local DB."
      );
    }
    const next = Math.max(0, scansLeft - 1);
    setScansLeft(next);
    localStorage.setItem("offline_scans_left", next.toString());
  };

  const handleOfflineScan = () => {
    if (!scanQuery.trim()) return;
    if (scansLeft <= 0) {
      toast.error(isAr ? "استهلكت فحوصات اليوم بدون إنترنت (3/3)." : "Offline scans limit reached (3/3).");
      return;
    }
    analyzeTextLocally(scanQuery);
  };

  const handleImageScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (scansLeft <= 0) {
      toast.error(isAr ? "استهلكت فحوصات اليوم بدون إنترنت (3/3)." : "Offline scans limit reached (3/3).");
      return;
    }

    setOcrLoading(true);
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker(["eng", "ara", "fra"]);
      try {
        const { data } = await worker.recognize(file);
        const text = (data.text || "").trim();
        if (!text) {
          toast.error(isAr ? "لم يُقرأ أي نص واضح من الصورة، جرّب إضاءة أفضل." : "No readable text found.");
          return;
        }
        setScanQuery(text.slice(0, 180));
        analyzeTextLocally(text);
      } finally {
        await worker.terminate();
      }
    } catch {
      toast.error(
        isAr
          ? "تعذرت قراءة الصورة أوفلاين (أول مرة يلزم نت لتحميل قارئ النص)."
          : "Could not read image offline (first run needs internet)."
      );
    } finally {
      setOcrLoading(false);
    }
  };

  const handleOfflineChat = () => {
    if (!chatQuery.trim()) return;
    if (chatsLeft <= 0) {
      toast.error(isAr ? "استهلكت محادثات اليوم بدون إنترنت (3/3)." : "Offline chat limit reached (3/3).");
      return;
    }
    const q = chatQuery.toLowerCase();
    let reply = OFFLINE_AI_ANSWERS["default"];
    for (const [key, value] of Object.entries(OFFLINE_AI_ANSWERS)) {
      if (q.includes(key)) {
        reply = value;
        break;
      }
    }
    setChatResult(reply);
    const next = Math.max(0, chatsLeft - 1);
    setChatsLeft(next);
    localStorage.setItem("offline_chats_left", next.toString());
  };

  return (
    <Card className={`p-4 sm:p-5 border-2 shadow-lg space-y-4 my-4 transition-all ${
      isOffline
        ? "border-amber-500 bg-gradient-to-br from-card via-card to-amber-950/30 ring-2 ring-amber-500/20"
        : "border-emerald-500/30 bg-gradient-to-br from-card via-card to-emerald-950/20"
    }`}>
      {isOffline && (
        <div className="flex items-center justify-between rounded-xl bg-amber-500/20 border border-amber-500/40 p-2.5 text-xs text-amber-500 font-bold animate-pulse">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-amber-500" />
            <span>{isAr ? "📡 أنت الآن بدون إنترنت — وضع الطوارئ يعمل تلقائياً!" : "📡 You are offline — Emergency mode active!"}</span>
          </div>
          <Badge variant="outline" className="border-amber-500 text-amber-500 bg-amber-500/10">Offline Active</Badge>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-2.5 rounded-xl ${isOffline ? "bg-amber-500/20 text-amber-500" : "bg-emerald-500/10 text-emerald-500"}`}>
            <WifiOff className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base flex items-center gap-2">
              {isAr ? "الوضع بدون إنترنت (Offline Mode)" : "Offline Halal Mode"}
              <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                3 {isAr ? "فحوصات/يوم" : "scans/day"}
              </Badge>
            </h3>
            <p className="text-xs text-muted-foreground">
              {isAr ? "افحص المكونات بالكتابة أو الكاميرا حتى بلا نت" : "Check ingredients by text or camera offline"}
            </p>
          </div>
        </div>
        {(isVip || isPremium) && (
          <Badge className="bg-amber-500 text-white gap-1 text-xs">
            <Crown className="w-3 h-3" /> {isVip ? "VIP" : "PRO"}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <Button variant={isDownloaded ? "secondary" : "default"} size="sm" onClick={handleDownloadPack} className="gap-1.5 w-full">
          {isDownloaded ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Download className="w-4 h-4" />}
          {isDownloaded ? (isAr ? "قاعدة البيانات مُحملة ✅" : "DB Downloaded ✅") : (isAr ? "تنزيل قاعدة البيانات أوفلاين" : "Download Offline DB")}
        </Button>

        {!hasFullAccess ? (
          <Button
            variant="outline"
            size="sm"
            disabled={unlocking}
            onClick={handleUnlockWithPoints}
            className="gap-1.5 border-amber-500/40 text-amber-500 hover:bg-amber-500/10 w-full"
          >
            {unlocking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {isAr ? "تفعيل بـ 100 نقطة ⭐" : "Unlock for 100 pts ⭐"}
          </Button>
        ) : (
          <div className="flex items-center justify-center gap-1.5 text-emerald-600 font-medium py-1.5 px-3 bg-emerald-500/10 rounded-lg">
            <ShieldCheck className="w-4 h-4" />
            {isAr ? "الميزة مفعلة ومتاحة لك" : "Feature Active"}
          </div>
        )}
      </div>

      {isDownloaded && hasFullAccess && (
        <div className="pt-2 border-t border-border/50 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold flex items-center gap-1">
                <Search className="w-3.5 h-3.5 text-emerald-500" />
                {isAr ? "فحص سريع للمكونات بدون نت:" : "Quick ingredient check:"}
              </span>
              <span className="text-muted-foreground">{scansLeft}/3 {isAr ? "متبقية" : "left"}</span>
            </div>
            <div className="flex gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleImageScan}
              />
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-2.5"
                disabled={ocrLoading}
                onClick={() => fileInputRef.current?.click()}
                title={isAr ? "تصوير المكونات" : "Scan photo"}
              >
                {ocrLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              </Button>
              <Input
                placeholder={isAr ? "اكتب: E120، جيلاتين، E471..." : "Type E120, gelatin, E471..."}
                value={scanQuery}
                onChange={(e) => setScanQuery(e.target.value)}
                className="text-xs h-8"
              />
              <Button size="sm" className="h-8 px-3 text-xs" onClick={handleOfflineScan}>
                {isAr ? "فحص" : "Check"}
              </Button>
            </div>
            {scanResult && (
              <div className="p-2.5 rounded-lg bg-background/80 border text-xs leading-relaxed font-medium whitespace-pre-line">
                {scanResult}
              </div>
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-border/30">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold flex items-center gap-1">
                <Bot className="w-3.5 h-3.5 text-primary" />
                {isAr ? "استشارة محمد AI السريعة (~20 كلمة):" : "Quick AI advisor (~20 words):"}
              </span>
              <span className="text-muted-foreground">{chatsLeft}/3 {isAr ? "متبقية" : "left"}</span>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder={isAr ? "اسأل: هل الجيلاتين حلال؟ هل E471 حرام؟" : "Ask: Is gelatin halal?"}
                value={chatQuery}
                onChange={(e) => setChatQuery(e.target.value)}
                className="text-xs h-8"
              />
              <Button size="sm" variant="secondary" className="h-8 px-3 text-xs" onClick={handleOfflineChat}>
                {isAr ? "إرسال" : "Ask"}
              </Button>
            </div>
            {chatResult && (
              <div className="p-2.5 rounded-lg bg-primary/10 border border-primary/20 text-xs leading-relaxed">
                🤖 {chatResult}
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};

export default OfflineModePack;
