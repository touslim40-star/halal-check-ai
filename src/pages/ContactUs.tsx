import { useState } from "react";
import AppHeader from "@/components/AppHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Send } from "lucide-react";
import { Helmet } from "react-helmet-async";

const ContactUs = () => {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const isFr = lang === "fr";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const title = isAr ? "اتصل بنا" : isFr ? "Contactez-nous" : "Contact Us";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(isAr ? "تم إرسال رسالتك بنجاح!" : isFr ? "Message envoyé avec succès !" : "Message sent successfully!");
    setName(""); setEmail(""); setMessage("");
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>{title} | HalalCheck AI</title></Helmet>
      <AppHeader />
      <main className="container max-w-lg pb-24 pt-6 space-y-5">
        <h1 className="text-xl font-bold text-foreground text-center">{title}</h1>
        <form onSubmit={handleSubmit} className="rounded-2xl bg-card border p-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground">{isAr ? "الاسم" : isFr ? "Nom" : "Name"}</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">{isAr ? "البريد الإلكتروني" : "Email"}</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground">{isAr ? "الرسالة" : "Message"}</label>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} required className="mt-1" rows={4} />
          </div>
          <Button type="submit" className="w-full gap-2">
            <Send className="w-4 h-4" />
            {isAr ? "إرسال" : isFr ? "Envoyer" : "Send"}
          </Button>
        </form>
      </main>
    </div>
  );
};

export default ContactUs;
