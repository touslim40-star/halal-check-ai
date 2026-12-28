import { supabase } from "@/integrations/supabase/client";
import { useState, useRef, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import ReactMarkdown from "react-markdown";
import { Send, Bot, Loader2, Sparkles, Mic, MicOff, Volume2, VolumeX, Crown, Lock, ImagePlus, X } from "lucide-react";
import { prepareImage } from "@/lib/imagePrep";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AppHeader from "@/components/AppHeader";
import { toast } from "sonner";
import { usePremium } from "@/hooks/usePremium";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

type Msg = { role: "user" | "assistant"; content: string; image?: string };

const SUGGESTIONS = [
  "هل منتج Nutella حلال؟",
  "ما معنى E471؟",
  "هل يوجد جيلاتين في الجلي؟",
  "اقترح بدائل حلال للجبن الفرنسي",
];

const getWelcome = (lang: string) => lang === "ar"
  ? "أهلًا 👋 أنا **المرافق الذكي** 🤖\n\nأرسل اسم المنتج أو صورة المكونات وسأساعدك في فهمها. يمكنك سؤالي عن رموز E والمكونات المشبوهة."
  : lang === "fr"
    ? "Bonjour 👋 Je suis votre **compagnon intelligent** 🤖\n\nEnvoyez le nom du produit ou une photo des ingrédients. Je vous aiderai à les comprendre."
    : "Hello 👋 I’m your **Smart Companion** 🤖\n\nSend a product name or ingredient photo. I can help explain ingredients and E-numbers.";

const MohammedAI = () => {
  const { isPremium, loading: premiumLoading } = usePremium();
  const { lang } = useLanguage();
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: getWelcome(lang) }]);
  const [input, setInput] = useState(() => new URLSearchParams(window.location.search).get("question")?.slice(0, 1_000) ?? "");
  const [loading, setLoading] = useState(false);
  const [attachment, setAttachment] = useState<string | null>(null);
  const [preparingPhoto, setPreparingPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState<boolean>(() => localStorage.getItem("smart-companion-voice") === "1");
  const endRef = useRef<HTMLDivElement>(null);
  const recogRef = useRef<any>(null);
  const lastSpokenRef = useRef<string>("");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("mohammedai-voice", voiceOn ? "1" : "0");
    if (!voiceOn) window.speechSynthesis?.cancel();
  }, [voiceOn]);

  // Auto-speak the latest assistant message when voice is on
  useEffect(() => {
    if (!voiceOn || loading) return;
    const last = messages[messages.length - 1];
    if (!last || last.role !== "assistant") return;
    const plain = last.content.replace(/[*_`#>\-]/g, "").trim();
    if (!plain || plain === lastSpokenRef.current) return;
    lastSpokenRef.current = plain;
    try {
      const u = new SpeechSynthesisUtterance(plain.slice(0, 500));
      const html = document.documentElement.lang || "ar";
      u.lang = html === "ar" ? "ar-SA" : html === "fr" ? "fr-FR" : "en-US";
      u.rate = 1;
      window.speechSynthesis?.cancel();
      window.speechSynthesis?.speak(u);
    } catch {}
  }, [messages, voiceOn, loading]);

  const toggleMic = () => {
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { toast.error("متصفحك لا يدعم التعرف الصوتي"); return; }
    if (listening) { recogRef.current?.stop(); return; }
    const r = new SR();
    const html = document.documentElement.lang || "ar";
    r.lang = html === "ar" ? "ar-SA" : html === "fr" ? "fr-FR" : "en-US";
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (e: any) => {
      const txt = e.results?.[0]?.[0]?.transcript || "";
      if (txt) { setInput(txt); send(txt); }
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recogRef.current = r;
    setListening(true);
    try { r.start(); } catch { setListening(false); }
  };


  const send = async (text: string, image?: string) => {
    const content = text.trim() || (image
      ? (lang === "ar" ? "حلّل صورة هذا المنتج وقائمة مكوناته، واذكر ما يحتاج إلى تحقق." : lang === "fr" ? "Analysez la photo de ce produit et sa liste d’ingrédients." : "Analyze this product photo and its ingredient list.")
      : "");
    if ((!content && !image) || loading) return;
    if (!isPremium) {
      toast.error(lang === "ar" ? "🔒 المرافق الذكي المتقدم للمشتركين فقط" : "🔒 Advanced Smart Companion is for subscribers only");
      return;
    }
    const userMsg: Msg = { role: "user", content, image };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setAttachment(null);
    setLoading(true);

    try {
      const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-mohammed-ai`;
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${session?.access_token ?? ""}`,
        },
        body: JSON.stringify({
          messages: (() => {
            const history = next.filter((_, i) => !(i === 0 && messages[0].role === "assistant"));
            return history.map((m, i) => ({
              role: m.role,
              content: m.content,
              ...(i === history.length - 1 && m.image ? { image_base64: m.image } : {}),
            }));
          })(),
        }),
      });

      if (resp.status === 401 || resp.status === 403) { toast.error("هذه الميزة للمشتركين المسجلين فقط"); setLoading(false); return; }
      if (resp.status === 429) { toast.error("تم تجاوز حد الطلبات، حاول بعد قليل"); setLoading(false); return; }
      if (resp.status === 402) { toast.error("يرجى إضافة رصيد للاستمرار"); setLoading(false); return; }
      if (!resp.ok || !resp.body) throw new Error("stream failed");

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let acc = "";
      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      let done = false;
      while (!done) {
        const { done: d, value } = await reader.read();
        if (d) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const j = line.slice(6).trim();
          if (j === "[DONE]") { done = true; break; }
          try {
            const p = JSON.parse(j);
            const c = p.choices?.[0]?.delta?.content;
            if (c) {
              acc += c;
              setMessages(prev => prev.map((m, i) => i === prev.length - 1 ? { ...m, content: acc } : m));
            }
          } catch {
            buf = line + "\n" + buf;
            break;
          }
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("حدث خطأ، حاول مرة أخرى");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Helmet>
        <title>المرافق الذكي | HalalCheck</title>
        <meta name="description" content="تحدث مع المرافق الذكي لفهم مكونات المنتجات ورموز E." />
      </Helmet>
      <AppHeader />
      <main className="container max-w-lg flex-1 flex flex-col pt-4 pb-32 px-4">
        <div className="flex items-center gap-3 mb-4 p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 border">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
            <Bot className="w-7 h-7 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-lg flex items-center gap-1">المرافق الذكي <Sparkles className="w-4 h-4 text-primary" /></h1>
            <p className="text-xs text-muted-foreground">مساعدك الذكي · تحدث معه بصوتك</p>
          </div>
          <button
            onClick={() => setVoiceOn(v => !v)}
            aria-label="تبديل الصوت"
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition ${voiceOn ? "bg-primary text-primary-foreground" : "bg-card"}`}
          >
            {voiceOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>

        {!premiumLoading && !isPremium && (
          <Link to="/pricing" className="mb-4 block rounded-2xl border-2 border-yellow-500/40 bg-gradient-to-br from-yellow-500/10 to-amber-500/10 p-4 hover:from-yellow-500/20 transition">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-yellow-500" />
              </div>
              <div className="flex-1">
                <div className="font-bold text-sm flex items-center gap-1">
                  <Crown className="w-4 h-4 text-yellow-500" />
                  {lang === "ar" ? "المرافق الذكي المتقدم — Premium" : "Advanced Smart Companion — Premium"}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {lang === "ar"
                    ? "ردود فورية بدون انتظار، تحليل عميق، وصوت طبيعي. اشترك لتفعيل الميزة."
                    : "Instant answers with no wait, deep analysis, natural voice. Subscribe to unlock."}
                </div>
              </div>
            </div>
          </Link>
        )}


        <div className="flex-1 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                m.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-sm"
                  : "bg-card border rounded-bl-sm"
              }`}>
                {m.role === "assistant" ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-1 prose-headings:my-2">
                    <ReactMarkdown>{m.content || "…"}</ReactMarkdown>
                  </div>
                ) : (
                  <>
                    {m.image && <img src={m.image} alt="Product attachment" className="mb-2 max-h-56 w-full rounded-xl border border-white/20 object-contain" />}
                    {m.content && <p className="whitespace-pre-wrap text-sm">{m.content}</p>}
                  </>
                )}
              </div>
            </div>
          ))}
          {loading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex justify-start">
              <div className="bg-card border rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">المرافق الذكي يحلل...</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {messages.length <= 1 && (
          <div className="grid grid-cols-2 gap-2 mt-4">
            {SUGGESTIONS.map(s => (
              <button
                key={s}
                onClick={() => send(s)}
                className="text-xs text-right p-3 rounded-xl border bg-card hover:bg-accent/10 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </main>

      <div className="fixed bottom-16 inset-x-0 z-40 border-t bg-background/95 backdrop-blur">
        <div className="container max-w-lg space-y-2 p-3">
          {attachment && (
            <div className="flex items-center gap-3 rounded-xl border bg-card p-2">
              <img src={attachment} alt="Preview of product photo" className="h-14 w-14 rounded-lg object-cover" />
              <span className="flex-1 text-xs font-semibold text-muted-foreground">
                {lang === "ar" ? "الصورة جاهزة للإرسال إلى المرافق الذكي" : lang === "fr" ? "Photo prête à envoyer au compagnon intelligent" : "Photo ready to send to your Smart Companion"}
              </span>
              <Button type="button" variant="ghost" size="icon" onClick={() => setAttachment(null)} aria-label="Remove photo">
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
          {preparingPhoto && <p className="text-xs text-primary">{lang === "ar" ? "جاري تجهيز الصورة..." : lang === "fr" ? "Préparation de la photo..." : "Preparing photo..."}</p>}
          <input
            ref={photoInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            className="hidden"
            onChange={async (event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (!file) return;
              if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                toast.error(lang === "ar" ? "اختر صورة JPG أو PNG أو WebP." : lang === "fr" ? "Choisissez une image JPG, PNG ou WebP." : "Choose a JPG, PNG, or WebP image.");
                return;
              }
              setPreparingPhoto(true);
              try {
                const prepared = await prepareImage(file, { maxEdge: 1200, quality: 0.72 });
                if (prepared.dataUrl.length > 1_100_000) {
                  toast.error(lang === "ar" ? "الصورة كبيرة جدًا. جرّب صورة أصغر." : lang === "fr" ? "Image trop volumineuse. Essayez une image plus petite." : "Image is too large. Try a smaller photo.");
                } else {
                  setAttachment(prepared.dataUrl);
                }
              } catch {
                toast.error(lang === "ar" ? "تعذّر تجهيز الصورة." : lang === "fr" ? "Impossible de préparer la photo." : "Could not prepare the photo.");
              } finally {
                setPreparingPhoto(false);
              }
            }}
          />
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              disabled={loading || preparingPhoto || !isPremium}
              size="icon"
              variant="outline"
              className="shrink-0 rounded-full"
              aria-label="Attach product photo"
              title={lang === "ar" ? "إرفاق صورة منتج" : lang === "fr" ? "Joindre une photo" : "Attach product photo"}
            >
              <ImagePlus className="h-4 w-4" />
            </Button>
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && send(input, attachment ?? undefined)}
              placeholder={lang === "ar" ? "اكتب سؤالك أو أرفق صورة المنتج..." : lang === "fr" ? "Votre question ou une photo du produit..." : "Ask a question or attach a product photo..."}
              disabled={loading}
              className="rounded-full"
            />
            <Button
              onClick={() => send(input, attachment ?? undefined)}
              disabled={loading || preparingPhoto || (!input.trim() && !attachment)}
              size="icon"
              className="shrink-0 rounded-full"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MohammedAI;
