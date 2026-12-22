import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAccount } from "@/hooks/useAccount";
import { WifiOff, Download, Sparkles, CheckCircle2, Bot, Search, AlertTriangle, Crown, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

// قاعدة بيانات محلية مصغرة للمواد الأكثر شيوعاً
const OFFLINE_HARAM_DB = [
  { name: "E120", label: "E120 (كارمين / خنفساء الكوشينيل)", status: "haram", reason: "مستخرج من حشرات غير مذكاة حلالاً" },
  { name: "E441", label: "E441 (جيلاتين خنزيري / غير مذكى)", status: "haram", reason: "مشتق من عظام وجلود خنزير أو حيوانات غير مذكاة" },
  { name: "جيلاتين", label: "جيلاتين غير محدد المصدر", status: "suspect", reason: "قد يكون خنزيرياً أو بقرياً غير مذكى شرعاً" },
  { name: "دهن خنزير", label: "شحم أو دهن الخنزير (Lard)", status: "haram", reason: "محرم قطعي بنص القرآن الكريم" },
  { name: "خمر", label: "كحول / نبيذ / مستخلص الخمر", status: "haram", reason: "مسكر ومحرم استخدامه في الأطعمة" },
  { name: "E471", label: "E471 (مستحلب أحادي وثنائي الغليسريد)", status: "suspect", reason: "مشتبه به: قد يكون من دهون حيوانية إلا إذا كُتب عليه نباتي" },
  { name: "E904", label: "E904 (شيلاك)", status: "suspect", reason: "إفرازات حشرية مختلف في حكمها شرعاً" },
  { name: "E542", label: "E542 (فوسفات العظام)", status: "suspect", reason: "مشتق من عظام الحيوانات" },
];

// بنك ردود ذكي أوفلاين في حدود 20 كلمة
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
  const { isPremium, isVip } = useAccount();
  const isAr = lang === "ar";

  const [isDownloaded, setIsDownloaded] = useState<boolean>(() => {
    return localStorage.getItem("halalcheck_offline_pack") === "true";
  });
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    return localStorage.getItem("halalcheck_offline_unlocked") === "true";
  });

  const [scanQuery, setScanQuery] = useState("");
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scansLeft, setScansLeft] = useState<number>(3);

  const [chatQuery, setChatQuery] = useState("");
  const [chatResult, setChatResult] = useState<string | null>(null);
  const [chatsLeft, setChatsLeft] = useState<number>(3);

  const hasFullAccess = isPremium || isVip || isUnlocked;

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

  const handleDownloadPack = () => {
    localStorage.setItem("halalcheck_offline_pack", "true");
    setIsDownloaded(true);
    toast.success(isAr ? "تم تنزيل قاعدة بيانات عدم الاتصال بنجاح!" : "Offline pack downloaded successfully!");
  };

  const handleUnlockWithPoints = () => {
    // فتح الميزة وحفظ الحالة محلياً
    localStorage.setItem("halalcheck_offline_unlocked", "true");
    setIsUnlocked(true);
    toast.success(isAr ? "تم تفعيل الوضع بدون إنترنت بـ 100 نقطة!" : "Offline mode unlocked with 100 points!");
  };

  const handleOfflineScan = () => {
    if (!scanQuery.trim()) return;
    if (scansLeft <= 0) {
      toast.error(isAr ? "استهلكت فحوصات اليوم بدون إنترنت (3/3)." : "Offline scans limit reached (3/3).");
      return;
    }

    const query = scanQuery.toLowerCase();
    const found = OFFLINE_HARAM_DB.find((item) => query.includes(item.name.toLowerCase()));

    if (found) {
      setScanResult(`⚠️ ${found.label}: ${found.reason}`);
    } else {
      setScanResult(isAr ? "✅ لم يتم العثور على محرمات ظاهرة في القاعدة المحلية (افحص بالإنترنت للتأكد الكامل)." : "✅ No known haram ingredients found in local DB.");
    }

    const next = Math.max(0, scansLeft - 1);
    setScansLeft(next);
    localStorage.setItem("offline_scans_left", next.toString());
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
    <Card className="p-5 border-2 border-emerald-500/30 bg-gradient-to-br from-card via-card to-emerald-950/20 shadow-lg space-y-4 my-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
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
              {isAr ? "افحص المكونات ودردش مع الذكاء الاصطناعي حتى لو انقطع النت" : "Check ingredients & chat offline"}
            </p>
          </div>
        </div>
        {(isVip || isPremium) && (
          <Badge className="bg-amber-500 text-white gap-1 text-xs">
            <Crown className="w-3 h-3" /> VIP
          </Badge>
        )}
      </div>

      {/* خطوة 1: التنزيل والتفعيل */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <Button
          variant={isDownloaded ? "secondary" : "default"}
          size="sm"
          onClick={handleDownloadPack}
          className="gap-1.5 w-full"
        >
          {isDownloaded ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Download className="w-4 h-4" />}
          {isDownloaded ? (isAr ? "قاعدة البيانات مُحملة ✅" : "DB Downloaded ✅") : (isAr ? "تنزيل قاعدة البيانات أوفلاين" : "Download Offline DB")}
        </Button>

        {!hasFullAccess ? (
          <Button
            variant="outline"
            size="sm"
            onClick={handleUnlockWithPoints}
            className="gap-1.5 border-amber-500/40 text-amber-500 hover:bg-amber-500/10 w-full"
          >
            <Sparkles className="w-4 h-4" />
            {isAr ? "تفعيل بـ 100 نقطة ⭐" : "Unlock for 100 pts ⭐"}
          </Button>
        ) : (
          <div className="flex items-center justify-center gap-1.5 text-emerald-600 font-medium py-1.5 px-3 bg-emerald-500/10 rounded-lg">
            <ShieldCheck className="w-4 h-4" />
            {isAr ? "الميزة مفعلة ومتاحة لك" : "Feature Active"}
          </div>
        )}
      </div>

      {/* خطوة 2: فحص المكونات أوفلاين */}
      {hasFullAccess && isDownloaded && (
        <div className="space-y-3 pt-2 border-t border-border/50 text-xs">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="font-semibold flex items-center gap-1">
                <Search className="w-3.5 h-3.5 text-primary" /> {isAr ? "فحص المكونات بدون نت:" : "Offline Ingredients Check:"}
              </span>
              <span className="text-muted-foreground">{scansLeft}/3 {isAr ? "متبقية اليوم" : "left today"}</span>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder={isAr ? "اكتب E441 أو جيلاتين أو E120..." : "Type E441, gelatin..."}
                value={scanQuery}
                onChange={(e) => setScanQuery(e.target.value)}
                className="text-xs h-8"
              />
              <Button size="sm" onClick={handleOfflineScan} className="h-8 px-3">
                {isAr ? "فحص" : "Scan"}
              </Button>
            </div>
            {scanResult && (
              <div className="mt-2 p-2 rounded-lg bg-secondary/80 text-foreground text-xs font-medium">
                {scanResult}
              </div>
            )}
          </div>

          {/* خطوة 3: دردشة الذكاء الاصطناعي الأوفلاين */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="font-semibold flex items-center gap-1">
                <Bot className="w-3.5 h-3.5 text-emerald-500" /> {isAr ? "مساعد الذكاء الاصطناعي السريع (~20 كلمة):" : "Fast AI Assistant (~20 words):"}
              </span>
              <span className="text-muted-foreground">{chatsLeft}/3 {isAr ? "متبقية اليوم" : "left today"}</span>
            </div>
            <div className="flex gap-2">
              <Input
                placeholder={isAr ? "اسأل عن الجيلاتين، E471، الدجاج..." : "Ask about gelatin, chicken..."}
                value={chatQuery}
                onChange={(e) => setChatQuery(e.target.value)}
                className="text-xs h-8"
              />
              <Button size="sm" variant="secondary" onClick={handleOfflineChat} className="h-8 px-3">
                {isAr ? "إرسال" : "Send"}
              </Button>
            </div>
            {chatResult && (
              <div className="mt-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs">
                💡 {chatResult}
              </div>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};

export default OfflineModePack;
