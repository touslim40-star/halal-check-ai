import { useState } from "react";
import { Helmet } from "react-helmet-async";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Search, Utensils, ShoppingBag, Cookie, Beef, Plane } from "lucide-react";

const CATEGORIES = [
  { id: "restaurant", label: "مطاعم حلال", icon: Utensils, query: "halal+restaurant" },
  { id: "store", label: "متاجر حلال", icon: ShoppingBag, query: "halal+grocery" },
  { id: "bakery", label: "مخابز", icon: Cookie, query: "halal+bakery" },
  { id: "butcher", label: "جزارة حلال", icon: Beef, query: "halal+butcher" },
  { id: "travel", label: "أماكن للمسافرين", icon: Plane, query: "mosque+halal" },
];

const HalalDirectory = () => {
  const [city, setCity] = useState("");
  const [cat, setCat] = useState(CATEGORIES[0]);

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
    <div className="min-h-screen pb-24" dir="rtl">
      <Helmet><title>دليل الحلال | HalalCheck AI</title></Helmet>
      <AppHeader />
      <main className="container max-w-lg p-4 space-y-4">
        <h1 className="text-2xl font-bold">🌍 دليل الحلال</h1>
        <p className="text-sm text-muted-foreground">ابحث عن أقرب المطاعم والمتاجر والمخابز الحلال حولك.</p>

        <Card className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((c) => (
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
            <Input
              placeholder="اسم المدينة (اختياري)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <Button onClick={openMaps}><Search className="w-4 h-4" /></Button>
          </div>

          <Button onClick={useMyLocation} variant="secondary" className="w-full">
            <MapPin className="w-4 h-4 ms-2" />استخدم موقعي الحالي
          </Button>
        </Card>

        <Card className="p-4 text-sm text-muted-foreground">
          💡 سيتم فتح الخريطة في تطبيق Google Maps لعرض الأماكن المناسبة.
        </Card>
      </main>
    </div>
  );
};

export default HalalDirectory;
