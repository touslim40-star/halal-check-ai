import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, ShieldAlert, Loader2 } from "lucide-react";

type Cert = { product_name: string; halal_status: string | null; overall_score: number | null; scanned_at: string; issued_at: string };

const VerifyCertificate = () => {
  const { token = "" } = useParams();
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const [cert, setCert] = useState<Cert | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.rpc("verify_scan_certificate", { _token: token }).then(({ data }) => {
      setCert((data as Cert[] | null)?.[0] ?? null);
      setLoading(false);
    });
  }, [token]);

  const color = (s?: string | null) =>
    s?.includes("حلال") || s === "halal" ? "text-safe" : s?.includes("حرام") || s === "haram" ? "text-harmful" : "text-suspicious";

  return (
    <div className="min-h-screen flex items-center justify-center p-4" dir={ar ? "rtl" : "ltr"}>
      <Helmet><title>{ar ? "التحقق من شهادة الفحص | HalalCheck AI" : "Verify scan certificate | HalalCheck AI"}</title><meta name="robots" content="noindex" /></Helmet>
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 text-center space-y-3">
          {loading ? <Loader2 className="h-8 w-8 animate-spin mx-auto" /> : cert ? (
            <>
              <ShieldCheck className="h-12 w-12 mx-auto text-safe" />
              <h1 className="text-xl font-bold">{ar ? "شهادة فحص صحيحة" : "Valid scan certificate"}</h1>
              <p className="text-lg font-medium">{cert.product_name}</p>
              {cert.halal_status && <p className={`text-2xl font-bold ${color(cert.halal_status)}`}>{cert.halal_status}</p>}
              {cert.overall_score != null && <p className="text-muted-foreground">{cert.overall_score}/100</p>}
              <p className="text-sm text-muted-foreground">
                {ar ? "تاريخ الفحص: " : "Scanned: "}{new Date(cert.scanned_at).toLocaleString(ar ? "ar" : lang)}
              </p>
              <p className="text-xs text-muted-foreground">
                {ar ? "تحليل بالذكاء الاصطناعي وقت الفحص، وليس شهادة حلال رسمية. تحقق دائمًا من ختم الجهة المختصة." : "AI analysis at scan time, not an official halal certification. Always check for an accredited halal seal."}
              </p>
            </>
          ) : (
            <>
              <ShieldAlert className="h-12 w-12 mx-auto text-harmful" />
              <h1 className="text-xl font-bold">{ar ? "شهادة غير موجودة" : "Certificate not found"}</h1>
              <p className="text-sm text-muted-foreground">{ar ? "قد يكون الرمز مزيّفًا أو غير صحيح." : "This code may be fake or invalid."}</p>
            </>
          )}
          <Link to="/" className="text-primary underline text-sm block">HalalCheck AI</Link>
        </CardContent>
      </Card>
    </div>
  );
};

export default VerifyCertificate;
