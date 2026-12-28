import { useEffect, useState } from "react";
import { WifiOff, ArrowUpLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NetworkStatus() {
  const { lang } = useLanguage();
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (online) return null;

  const copy = {
    ar: "أنت دون اتصال. يمكنك فتح واجهة التطبيق والصفحات المحفوظة، لكن الفحص الذكي وتسجيل الدخول والمزامنة تحتاج إلى الإنترنت.",
    fr: "Vous êtes hors ligne. L’interface et les pages mises en cache restent accessibles, mais l’analyse IA, la connexion et la synchronisation nécessitent Internet.",
    en: "You’re offline. The app shell and cached pages remain available, but AI scans, sign-in and sync require an internet connection.",
  }[lang];

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-[60] flex items-start justify-center gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-center text-xs leading-5 text-foreground"
    >
      <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
      <span>{copy}</span>
      <Link to="/وضع-دون-إنترنت" className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/30 bg-background/70 px-2.5 py-1 font-bold text-foreground hover:border-amber-500/60">
        {lang === "ar" ? "مركز دون نت" : lang === "fr" ? "Mode hors ligne" : "Offline center"}
        <ArrowUpLeft className="h-3 w-3" />
      </Link>
    </div>
  );
}
