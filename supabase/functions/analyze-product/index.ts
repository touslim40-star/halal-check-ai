import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MAX_B64_LEN = 2 * 1024 * 1024; // ~1.5 MB decoded
const MAX_TEXT_LEN = 8000;

const SYSTEM_PROMPT = `أنت خبير في تحليل مكونات المنتجات الغذائية والتجميلية من منظور صحي وشرعي (حلال/حرام). مهمتك:

1. استخراج المكونات (من الصورة OCR أو من النص المُدخل)
2. تحليل كل مكون: حكمه الشرعي (حلال/حرام/مشبوه)، أصله، نسبة الثقة
3. حساب درجة أمان إجمالية (0-100) وحكم نهائي
4. كشف الخداع التسويقي واقتراح بدائل

أعد JSON فقط بهذا الشكل:
{
  "product_name": "اسم المنتج",
  "overall_score": 75,
  "halal_status": "حلال",
  "confidence": 85,
  "summary": "ملخص قصير",
  "safe_ingredients": [{"name":"","description":"","severity":"safe","origin":"","halal_status":"حلال","confidence":95,"e_number":"","reason":""}],
  "harmful_ingredients": [{"name":"","description":"","severity":"harmful","origin":"","halal_status":"حرام","confidence":90,"e_number":"","reason":""}],
  "suspicious_ingredients": [{"name":"","description":"","severity":"suspicious","origin":"","halal_status":"مشبوه","confidence":70,"e_number":"","reason":""}],
  "marketing_notes": [],
  "alternatives": [],
  "health_warnings": []
}

قواعد: عربية فقط، JSON فقط، halal_status إجباري، e_number إذا وُجد، reason مفصّل.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // --- Auth check ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );
    const { data: userData, error: userErr } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Enforce scan limits on the server before spending AI credits.
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );
    const { data: quota, error: quotaError } = await admin.rpc("consume_scan_quota", {
      p_user_id: userData.user.id,
    });
    if (quotaError) {
      console.error("[analyze-product] quota check failed:", quotaError.message);
      return new Response(JSON.stringify({ error: "تعذر التحقق من حد الفحص، حاول لاحقاً" }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!quota?.allowed) {
      return new Response(JSON.stringify({
        error: "وصلت إلى الحد اليومي للفحوصات",
        code: "DAILY_SCAN_LIMIT",
        limit: quota.limit,
      }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const body = await req.json();
    const { image_base64, ingredients_text, product_name } = body;

    if (!image_base64 && !ingredients_text) {
      return new Response(
        JSON.stringify({ error: "أرسل صورة أو نص المكونات" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (image_base64 !== undefined) {
      if (typeof image_base64 !== "string" || image_base64.length > MAX_B64_LEN) {
        return new Response(
          JSON.stringify({ error: "الصورة كبيرة جدًا" }),
          { status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }
    if (ingredients_text !== undefined) {
      if (typeof ingredients_text !== "string" || ingredients_text.length > MAX_TEXT_LEN) {
        return new Response(
          JSON.stringify({ error: "النص طويل جدًا" }),
          { status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }
    const safeProductName = typeof product_name === "string" ? product_name.slice(0, 200) : "";

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured");
      return new Response(JSON.stringify({ error: "حدث خطأ في الخدمة" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    let userContent: any;
    if (image_base64) {
      userContent = [
        { type: "text", text: "حلل هذا المنتج من الصورة. أعد JSON فقط." },
        {
          type: "image_url",
          image_url: { url: image_base64.startsWith("data:") ? image_base64 : `data:image/jpeg;base64,${image_base64}` }
        }
      ];
    } else {
      userContent = `حلل قائمة المكونات التالية${safeProductName ? ` لمنتج "${safeProductName}"` : ""}. أعد JSON فقط:\n\n${ingredients_text}`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userContent }
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "تم تجاوز حد الطلبات، حاول بعد قليل" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "يرجى إضافة رصيد للاستمرار" }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify({ error: "حدث خطأ في التحليل" }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content;
    if (!content) {
      console.error("No content in AI response");
      return new Response(JSON.stringify({ error: "حدث خطأ في التحليل" }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    content = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const analysis = JSON.parse(content);

    // Award referral bonus to referrer if this is the user's first real scan
    try {
      const userClient = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_ANON_KEY") ?? "",
        { global: { headers: { Authorization: authHeader } } }
      );
      await userClient.rpc("award_referral_if_eligible");
    } catch (e) {
      console.error("[analyze-product] referral award error:", (e as Error).message);
    }

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[analyze-product] error:", (error as Error).message);
    return new Response(
      JSON.stringify({ error: "حدث خطأ في التحليل" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
