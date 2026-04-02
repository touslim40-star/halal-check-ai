import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

const Footer = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";

  const links = [
    { to: "/من-نحن", label: isAr ? "من نحن" : isFr ? "À propos" : "About" },
    { to: "/اتصل-بنا", label: isAr ? "اتصل بنا" : isFr ? "Contact" : "Contact" },
    { to: "/سياسة-الخصوصية", label: isAr ? "الخصوصية" : isFr ? "Confidentialité" : "Privacy" },
    { to: "/شروط-الاستخدام", label: isAr ? "الشروط" : isFr ? "Conditions" : "Terms" },
    { to: "/إخلاء-المسؤولية", label: isAr ? "إخلاء المسؤولية" : isFr ? "Avertissement" : "Disclaimer" },
    { to: "/الاسئلة-الشائعة", label: isAr ? "الأسئلة الشائعة" : "FAQ" },
    { to: "/مقالات", label: isAr ? "المدونة" : isFr ? "Blog" : "Blog" },
    { to: "/قائمة-المكونات", label: isAr ? "دليل المكونات" : isFr ? "Guide ingrédients" : "Ingredients Guide" },
  ];

  return (
    <footer className="border-t bg-card/50 pb-20 pt-6">
      <div className="container max-w-lg">
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mb-4">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="text-xs text-muted-foreground hover:text-primary transition-colors">
              {link.label}
            </Link>
          ))}
        </div>
        <p className="text-center text-[10px] text-muted-foreground">
          © {new Date().getFullYear()} HalalCheck AI. {isAr ? "جميع الحقوق محفوظة" : isFr ? "Tous droits réservés" : "All rights reserved"}.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
