import { useState } from "react";
import { Helmet } from "react-helmet-async";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { MapPin, Search, Utensils, ShoppingBag, Cookie, Beef, Plane } from "lucide-react";

const HalalDirectory = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const dir = isAr ? "rtl" : "ltr";

  const categories = [
    { id: "restaurant", label: isAr ? "مطاعم حلال" : isFr ? "Restaurants halal" : "Halal Restaurants", icon: Utensils, query: "halal+restaurant" },
    { id: "store", label: isAr ? "متاجر حلال" : isFr ? "Épiceries halal" : "Halal Stores", icon: ShoppingBag, query: "halal+grocery" },
    { id: "bakery", label: isAr ? "مخابز" : isFr ? "Boulangeries" : "Bakeries", icon: Cookie, query: "halal+bakery" },
    { id: "butcher", label: isAr ? "جزارة حلال" : isFr ? "Boucheries halal" : "Halal Butchers", icon: Beef, query: "halal+butcher" },
    { id: "travel", label: isAr ? "أماكن للمسافرين" : isFr ? "Lieux pour voyageurs" : "For Travelers", icon: Plane, query: "mosque+halal" },
  ];

  const [city, setCity] = useState("");
  const [cat, setCat] = useState(categories[0]);

  const T = {
    title: isAr ? "دليل الحلال" : isFr ? "Guide halal" : "Halal Directory",
    heading: isAr ? "🌍 دليل الحلال" : isFr ? "🌍 Guide halal" : "🌍 Halal Directory",
    desc: isAr ? "ابحث عن أقرب المطاعم والمتاجر والمخابز الحلال حولك." : isFr ? "Trouvez les restaurants, magasins et boulangeries halal près de chez vous." : "Find the nearest halal restaurants, stores and bakeries around you.",
    cityPh: isAr ? "اسم المدينة (اختياري)" : isFr ? "Nom de la ville (facultatif)" : "City name (optional)",
    useLoc: isAr ? "استخدم موقعي الحالي" : isFr ? "Utiliser ma position" : "Use my location",
    tip: isAr ? "💡 سيتم فتح الخريطة في تطبيق Google Maps لعرض الأماكن المناسبة." : isFr ? "💡 La carte s'ouvrira dans Google Maps." : "💡 The map will open in Google Maps.",
  };

  const openMaps = () => {
    const q = `${cat.query}+${encodeURIComponent(city || "near+me")}`;
    window.open(`https://www.google.com/maps/search/${q}`, "_blank");
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return openMaps();
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      window.open(`https://www.google.com/maps/search/${cat.query}/@${latitude},${longitude},14z`, "_blank");
    });
  };

  return (
    <div className="min-h-screen pb-24" dir={dir}>
      <Helmet><title>{T.title} | HalalCheck AI</title></Helmet>
      <AppHeader />
      <main className="container max-w-lg p-4 space-y-4">
        <h1 className="text-2xl font-bold">{T.heading}</h1>
        <p className="text-sm text-muted-foreground">{T.desc}</p>

        <Card className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {categories.map((c) => (
              <Button
                key={c.id}
                variant={cat.id === c.id ? "default" : "outline"}
                onClick={() => setCat(c)}
                className="justify-start h-auto py-3"
              >
                <c.icon className="w-5 h-5 ms-2" />{c.label}
              </Button>
            ))}
          </div>

          <div className="flex gap-2">
            <Input placeholder={T.cityPh} value={city} onChange={(e) => setCity(e.target.value)} />
            <Button onClick={openMaps}><Search className="w-4 h-4" /></Button>
          </div>

          <Button onClick={useMyLocation} variant="secondary" className="w-full">
            <MapPin className="w-4 h-4 ms-2" />{T.useLoc}
          </Button>
        </Card>

        <Card className="p-4 text-sm text-muted-foreground">{T.tip}</Card>
      </main>
    </div>
  );
};

export default HalalDirectory;
