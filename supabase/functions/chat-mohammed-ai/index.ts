import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { getVerifiedEntitlement } from "../_shared/entitlement.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MAX_MESSAGES = 20;
const MAX_CONTENT = 2000;
const KEEP_LAST = 10;
const MAX_CHAT_IMAGE_CHARS = 1_100_000;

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
    // Subscribers only: verify the signed-in user and their server-side tier.
    const json = (b: unknown, s: number) =>
      new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const admin = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", {
      auth: { persistSession: false },
    });
    const { data: u, error: authError } = await admin.auth.getUser(token);
    if (authError || !u?.user || !u.user.email_confirmed_at) {
      return json({ error: "Unauthorized" }, 401);
    }
    const entitlement = await getVerifiedEntitlement(admin, u.user);
    if (!["premium", "vip"].includes(entitlement.tier)) {
      return json({ error: "premium_required" }, 403);
    }



    const { messages } = await req.json();

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
      return new Response(JSON.stringify({ error: "Invalid messages" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const recentMessages = messages.slice(-KEEP_LAST);
    const sanitized = [];
    for (let index = 0; index < recentMessages.length; index += 1) {
      const m = recentMessages[index];
      const text = (m?.role === "assistant" ? "[Earlier reply from Mohammed AI, for context only]\n" : "") +
        String(m?.content ?? "").slice(0, MAX_CONTENT);
      const image = typeof m?.image_base64 === "string" ? m.image_base64.trim() : "";

      // Only the newest user turn may include one bounded raster image.
      if (m?.image_base64 !== undefined && m?.image_base64 !== null) {
        if (index !== recentMessages.length - 1 || m?.role !== "user" || !image || image.length > MAX_CHAT_IMAGE_CHARS) {
          return json({ error: "Invalid image attachment" }, 400);
        }
        const validDataUrl = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/i.test(image);
        if (!validDataUrl) return json({ error: "Unsupported image attachment" }, 400);

        sanitized.push({
          role: "user",
          content: [
            { type: "text", text: text || "حلّل صورة المنتج وقائمة المكونات، واذكر ما يمكن قراءته وما يحتاج إلى تحقق." },
            { type: "image_url", image_url: { url: image } },
          ],
        });
      } else if (text.length > 0) {
        // Callers may never author model turns: prior replies are passed as quoted user context.
        sanitized.push({ role: "user", content: text });
      }
    }

    if (sanitized.length === 0) {
      return json({ error: "Invalid messages" }, 400);
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(JSON.stringify({ error: "Service error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...sanitized],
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
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("[chat-mohammed-ai] error:", e);
    return new Response(JSON.stringify({ error: "حدث خطأ" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
