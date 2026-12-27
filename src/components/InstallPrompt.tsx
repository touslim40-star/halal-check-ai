import { Download, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useState, useEffect } from "react";

const InstallPrompt = () => {
  const { lang } = useLanguage();
  const [show, setShow] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("install-dismissed");
    if (dismissed) return;

    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShow(true);
    };
    window.addEventListener("beforeinstallprompt", handler);

    // Show on iOS Safari
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
    if (isIOS && !isStandalone) {
      setTimeout(() => setShow(true), 5000);
    }

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    }
    setShow(false);
  };

  const handleDismiss = () => {
    setShow(false);
    sessionStorage.setItem("install-dismissed", "true");
  };

  if (!show) return null;

  const text = {
    ar: { title: "أضف التطبيق للشاشة الرئيسية", desc: "وصول سريع بضغطة واحدة", btn: "تثبيت" },
    fr: { title: "Ajouter à l'écran d'accueil", desc: "Accès rapide en un clic", btn: "Installer" },
    en: { title: "Add to Home Screen", desc: "Quick access with one tap", btn: "Install" },
  };

  const c = text[lang as keyof typeof text] ?? text.en;

  return (
    <div className="fixed bottom-16 inset-x-0 z-40 px-4 animate-fade-up">
      <div className="container max-w-lg">
        <div className="rounded-xl bg-card border shadow-lg p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Download className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-foreground">{c.title}</p>
            <p className="text-[11px] text-muted-foreground">{c.desc}</p>
          </div>
          <button
            onClick={handleInstall}
            className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold shrink-0"
          >
            {c.btn}
          </button>
          <button onClick={handleDismiss} className="text-muted-foreground p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstallPrompt;
