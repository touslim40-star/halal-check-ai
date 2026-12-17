import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Cookie } from "lucide-react";

const CookieConsent = () => {
  const { lang } = useLanguage();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("halalcheck-cookies");
    if (!consent) setShow(true);
  }, []);

  const accept = () => {
    localStorage.setItem("halalcheck-cookies", "accepted");
    window.dispatchEvent(new Event("halalcheck-consent-change"));
    setShow(false);
  };

  const decline = () => {
    localStorage.setItem("halalcheck-cookies", "declined");
    window.dispatchEvent(new Event("halalcheck-consent-change"));
    setShow(false);
  };

  if (!show) return null;

  const isAr = lang === "ar";
  const isFr = lang === "fr";

  return (
    <div className="fixed bottom-16 inset-x-0 z-[60] p-4">
      <div className="container max-w-lg">
        <div className="rounded-2xl bg-card border shadow-lg p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Cookie className="w-5 h-5 text-primary shrink-0" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isAr
                ? "نستخدم ملفات تعريف الارتباط (كوكيز) لتحسين تجربتك وعرض إعلانات ملائمة."
                : isFr
                ? "Nous utilisons des cookies pour améliorer votre expérience et afficher des publicités pertinentes."
                : "We use cookies to improve your experience and show relevant ads."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={accept} size="sm" className="flex-1 text-xs">
              {isAr ? "قبول" : isFr ? "Accepter" : "Accept"}
            </Button>
            <Button onClick={decline} variant="outline" size="sm" className="flex-1 text-xs">
              {isAr ? "رفض" : isFr ? "Refuser" : "Decline"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
