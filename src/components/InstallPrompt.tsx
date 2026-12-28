import { useEffect, useState } from "react";
import { CheckCircle2, Download, Info, Smartphone } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type InstallChoice = { outcome: "accepted" | "dismissed"; platform?: string };
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<InstallChoice>;
};

function isStandaloneMode() {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return window.matchMedia?.("(display-mode: standalone)").matches || nav.standalone === true;
}

export default function InstallPrompt() {
  const { lang } = useLanguage();
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(isStandaloneMode);
  const [showSteps, setShowSteps] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const ios = /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIsIOS(ios);
    setIsAndroid(/Android/i.test(ua));
    setInstalled(isStandaloneMode());

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
      setShowSteps(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    const media = window.matchMedia?.("(display-mode: standalone)");
    const onDisplayMode = () => setInstalled(isStandaloneMode());
    media?.addEventListener?.("change", onDisplayMode);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      media?.removeEventListener?.("change", onDisplayMode);
    };
  }, []);

  const copy = {
    ar: {
      title: "ثبّت HalalCheck AI كتطبيق",
      desc: "أضفه إلى هاتفك أو حاسوبك ليظهر بأيقونة مستقلة ويفتح في نافذة خاصة، مع تجهيز الملفات الأساسية للعمل دون اتصال.",
      installed: "التطبيق مثبت على هذا الجهاز",
      install: "تثبيت التطبيق",
      guide: "طريقة التثبيت",
      ios: "على iPhone أو iPad: افتح الرابط في Safari، اضغط زر المشاركة، اختر «إضافة إلى الشاشة الرئيسية»، ثم اضغط «إضافة».",
      android: "على Android: افتح قائمة المتصفح ⋮ واختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». إذا ظهر زر التثبيت المباشر استخدمه.",
      desktop: "على الحاسوب: استخدم أيقونة التثبيت بجوار شريط العنوان، أو افتح قائمة المتصفح واختر «تثبيت HalalCheck AI».",
      note: "هذا تثبيت كتطبيق ويب PWA، وليس ملف APK. يلزم فتح التطبيق مرة واحدة مع الإنترنت حتى تُحمّل ملفات وضع عدم الاتصال.",
      ready: "واجهة مستقلة وتجهيز محلي للملفات",
      promptUnavailable: "هذا المتصفح لا يعرض التثبيت المباشر الآن؛ اتبع خطوات التثبيت اليدوية أدناه.",
      busy: "جارٍ فتح نافذة التثبيت...",
    },
    fr: {
      title: "Installer HalalCheck AI comme application",
      desc: "Ajoutez-le à votre téléphone ou ordinateur avec une icône et une fenêtre dédiées. Les fichiers essentiels seront préparés pour le mode hors ligne.",
      installed: "L’application est installée sur cet appareil",
      install: "Installer l’application",
      guide: "Comment installer",
      ios: "Sur iPhone ou iPad : ouvrez le lien dans Safari, touchez Partager, choisissez « Sur l’écran d’accueil », puis Ajouter.",
      android: "Sur Android : ouvrez le menu ⋮ du navigateur et choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».",
      desktop: "Sur ordinateur : utilisez l’icône d’installation dans la barre d’adresse ou le menu du navigateur.",
      note: "Il s’agit d’une PWA, pas d’un fichier APK. Ouvrez l’application une fois en ligne pour télécharger les fichiers hors ligne.",
      ready: "Fenêtre autonome et fichiers locaux préparés",
      promptUnavailable: "L’installation directe n’est pas proposée par ce navigateur. Suivez les étapes manuelles.",
      busy: "Ouverture de l’installation...",
    },
    en: {
      title: "Install HalalCheck AI as an app",
      desc: "Add it to your phone or computer with its own icon and app window. Essential files are prepared for offline access.",
      installed: "App installed on this device",
      install: "Install app",
      guide: "Installation steps",
      ios: "On iPhone or iPad: open this site in Safari, tap Share, choose “Add to Home Screen”, then tap Add.",
      android: "On Android: open the browser menu ⋮ and choose “Install app” or “Add to Home screen”. Use the direct install button when available.",
      desktop: "On desktop: use the install icon near the address bar, or choose “Install HalalCheck AI” from the browser menu.",
      note: "This installs a PWA, not an APK file. Open the app once while online to download its offline files.",
      ready: "Standalone app window and local assets",
      promptUnavailable: "Direct installation is not offered by this browser right now. Follow the manual steps below.",
      busy: "Opening installation...",
    },
  }[lang === "fr" || lang === "en" ? lang : "ar"];

  const handleInstall = async () => {
    if (!installEvent) {
      setShowSteps((open) => !open);
      return;
    }

    setBusy(true);
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setInstallEvent(null);
    } catch {
      setShowSteps(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card id="install-app" className="hc-install-card my-5 overflow-hidden border border-primary/25 p-4 shadow-lg sm:p-5">
      <div className="flex items-start gap-3">
        <div className="hc-install-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary">
          {installed ? <CheckCircle2 className="h-6 w-6" /> : <Smartphone className="h-6 w-6" />}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-black text-foreground">{copy.title}</h2>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">{copy.desc}</p>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-primary">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {installed ? copy.installed : copy.ready}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        {!installed && (
          <Button type="button" className="hc-install-button flex-1 gap-2" onClick={handleInstall} disabled={busy}>
            <Download className="h-4 w-4" />
            {busy ? copy.busy : copy.install}
          </Button>
        )}
        <Button type="button" variant="outline" className="flex-1 gap-2" onClick={() => setShowSteps((open) => !open)} aria-expanded={showSteps}>
          <Info className="h-4 w-4" />
          {copy.guide}
        </Button>
      </div>

      {showSteps && (
        <div className="mt-3 space-y-2 rounded-xl border border-primary/15 bg-primary/5 p-3 text-xs leading-6 text-muted-foreground" aria-live="polite">
          <p>{isIOS ? copy.ios : isAndroid ? copy.android : copy.desktop}</p>
          {!installEvent && !installed && <p>{copy.promptUnavailable}</p>}
          <p>{copy.note}</p>
        </div>
      )}
    </Card>
  );
}
