import { Shield, Loader2 } from "lucide-react";

const AnalyzingState = () => {
  return (
    <div className="animate-scale-in flex flex-col items-center justify-center py-12">
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 animate-pulse-soft">
        <Shield className="w-8 h-8 text-primary" />
      </div>
      <p className="text-foreground font-semibold mb-1">جارٍ تحليل المكونات...</p>
      <p className="text-muted-foreground text-sm">يتم فحص المكونات بالذكاء الاصطناعي</p>
      <Loader2 className="w-5 h-5 text-primary mt-4 animate-spin" />
    </div>
  );
};

export default AnalyzingState;
