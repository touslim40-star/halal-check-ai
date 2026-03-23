import { Shield, Leaf } from "lucide-react";

const AppHeader = () => {
  return (
    <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b">
      <div className="container flex items-center justify-between py-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-foreground">HalalCheck AI</h1>
            <p className="text-[11px] text-muted-foreground leading-none">فحص ذكي للمكونات</p>
          </div>
        </div>
        <Leaf className="w-5 h-5 text-primary opacity-60" />
      </div>
    </header>
  );
};

export default AppHeader;
