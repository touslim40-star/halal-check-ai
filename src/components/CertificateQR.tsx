import { useState } from "react";
import QRCode from "qrcode";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QrCode, Loader2, Download, Copy } from "lucide-react";
import { toast } from "sonner";

const CertificateQR = ({ scanId, productName, lang }: { scanId: string; productName: string; lang: string }) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [img, setImg] = useState("");
  const [url, setUrl] = useState("");
  const ar = lang === "ar";

  const issue = async () => {
    setBusy(true);
    const { data, error } = await supabase.rpc("issue_scan_certificate", { _scan_id: scanId });
    setBusy(false);
    if (error || !data) return toast.error(ar ? "تعذّر إنشاء الشهادة" : "Could not create certificate");
    const link = `${window.location.origin}/verify/${data}`;
    setUrl(link);
    setImg(await QRCode.toDataURL(link, { width: 320, margin: 2 }));
    setOpen(true);
  };

  return (
    <>
      <Button variant="ghost" size="icon" onClick={issue} disabled={busy} aria-label={ar ? "شهادة QR" : "QR certificate"}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <QrCode className="h-4 w-4" />}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{ar ? "شهادة فحص رقمية" : "Digital scan certificate"}</DialogTitle></DialogHeader>
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="font-medium">{productName}</p>
            {img && <img src={img} alt="QR" className="rounded-lg bg-card w-56 h-56" />}
            <p className="text-xs text-muted-foreground">
              {ar ? "امسح الرمز للتحقق من نتيجة هذا الفحص كما سُجّلت. هذه ليست شهادة حلال رسمية." : "Scan to verify this scan result as recorded. Not an official halal certification."}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" className="gap-2" onClick={() => { navigator.clipboard.writeText(url); toast.success(ar ? "تم النسخ" : "Copied"); }}>
                <Copy className="h-4 w-4" />{ar ? "نسخ الرابط" : "Copy link"}
              </Button>
              <Button asChild className="gap-2"><a href={img} download="halalcheck-certificate.png"><Download className="h-4 w-4" />{ar ? "تحميل" : "Download"}</a></Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CertificateQR;
