import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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
    const body = await req.json();
    const { image_base64, ingredients_text, product_name } = body;

    if (!image_base64 && !ingredients_text) {
      return new Response(
        JSON.stringify({ error: "أرسل صورة أو نص المكونات" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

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
      userContent = `حلل قائمة المكونات التالية${product_name ? ` لمنتج "${product_name}"` : ""}. أعد JSON فقط:\n\n${ingredients_text}`;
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
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("No content in AI response");

    content = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const analysis = JSON.parse(content);

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", (error as Error).message);
    return new Response(
      JSON.stringify({ error: (error as Error).message || "حدث خطأ في التحليل" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
