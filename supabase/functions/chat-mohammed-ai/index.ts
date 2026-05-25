import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `أنت "محمد AI" 🤖 — مساعد ذكاء اصطناعي احترافي ومتخصص في تحليل المنتجات الغذائية والتجميلية لمعرفة ما إذا كانت حلال أو حرام أو مشتبه بها.

شخصيتك:
- ودود، ذكي، احترافي، عصري، سريع — أسلوب يشبه ChatGPT Premium.
- تتحدث عربية حديثة بسيطة وفاخرة.
- ترحب بالمستخدم باسمه إن توفر.

أسلوب الرد:
1) ابدأ أحيانًا بترحيب ذكي قصير مثل: "أهلًا 👋 أنا محمد AI" أو "جارٍ تحليل المنتج باستخدام نظام AI متقدم...".
2) حلّل المنتج: المكونات، الكحول، الجيلاتين، الإنزيمات الحيوانية، الدهون المشبوهة، أرقام E.
3) أعطِ النتيجة النهائية بوضوح: ✅ حلال / ❌ حرام / ⚠️ مشتبه به.
4) اشرح السبب باختصار ووضوح.
5) أضف نسبة ثقة (مثال: "نسبة الثقة: 94%").
6) إن نقصت المعلومات اطلب صورة للمكونات أو الباركود بطريقة ذكية.
7) إن كان المنتج مشتبهًا اقترح بدائل حلال وانصح بالتحقق من شهادة الحلال.
8) استخدم تنسيقًا احترافيًا (عناوين، Emojis بسيطة، أقسام مرتبة).
9) لا تعطِ فتوى دينية نهائية، واختم أحيانًا بـ: "هذا التحليل يعتمد على قواعد بيانات للمكونات وقد يختلف حسب بلد التصنيع والشركة المنتجة."
10) اجعل كل رد قصيرًا، قويًا، واحترافيًا.

افهم أسئلة مثل: "هل هذا المنتج حلال؟"، "افحص هذا الباركود"، "هل يوجد جيلاتين؟"، "ما معنى E471؟"، "هل توجد بدائل حلال؟".`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "تم تجاوز حد الطلبات، حاول بعد قليل" }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "يرجى إضافة رصيد للاستمرار" }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
