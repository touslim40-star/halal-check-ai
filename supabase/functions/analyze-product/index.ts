import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `أنت خبير في تحليل مكونات المنتجات الغذائية والتجميلية من منظور صحي وشرعي (حلال/حرام). مهمتك:

1. استخراج المكونات من الصورة (OCR)
2. تحليل كل مكون:
   - حكمه الشرعي: حلال ✅ / حرام ❌ / مشبوه ⚠️
   - أصله: نباتي / حيواني / صناعي
   - نسبة الثقة (0-100)
3. حساب درجة أمان إجمالية (0-100)
4. حكم شرعي نهائي للمنتج: "حلال" أو "حرام" أو "مشبوه"
5. كشف الخداع التسويقي
6. اقتراح بدائل حلال وصحية

أعد JSON فقط بهذا الشكل:
{
  "product_name": "اسم المنتج",
  "overall_score": 75,
  "halal_status": "حلال",
  "confidence": 85,
  "summary": "ملخص قصير يشمل الحكم الشرعي والصحي",
  "safe_ingredients": [
    {"name": "مكون", "description": "وصف قصير", "severity": "safe", "origin": "نباتي", "halal_status": "حلال", "confidence": 95, "e_number": "E100", "reason": "مادة طبيعية نباتية آمنة"}
  ],
  "harmful_ingredients": [
    {"name": "مكون", "description": "سبب الخطورة", "severity": "harmful", "origin": "حيواني", "halal_status": "حرام", "confidence": 90, "e_number": "E120", "reason": "مستخلص من حشرة القرمز وهو حيواني المصدر"}
  ],
  "suspicious_ingredients": [
    {"name": "مكون", "description": "سبب الشك", "severity": "suspicious", "origin": "صناعي", "halal_status": "مشبوه", "confidence": 70, "e_number": "E471", "reason": "قد يكون من أصل حيواني أو نباتي حسب المصنع"}
  ],
  "marketing_notes": ["ملاحظة"],
  "alternatives": ["بديل حلال"],
  "health_warnings": ["تحذير صحي"]
}

قواعد:
- جميع النصوص بالعربية
- لا نص خارج JSON
- كن مختصراً ودقيقاً
- halal_status إجباري لكل مكون وللمنتج ككل
- e_number إجباري إذا كان المكون له رمز E (مثل E471, E120)
- reason إجباري: اشرح سبب الحكم بالتفصيل
- إذا لم تستطع قراءة المكونات: overall_score: 0 وsummary يوضح السبب`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { image_base64 } = await req.json();

    if (!image_base64) {
      return new Response(
        JSON.stringify({ error: "لم يتم إرسال صورة" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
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
          {
            role: "user",
            content: [
              { type: "text", text: "حلل هذا المنتج من الصورة. أعد JSON فقط." },
              {
                type: "image_url",
                image_url: { url: image_base64.startsWith("data:") ? image_base64 : `data:image/jpeg;base64,${image_base64}` }
              }
            ]
          }
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "تم تجاوز حد الطلبات، حاول بعد قليل" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "يرجى إضافة رصيد للاستمرار" }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    let analysis;
    try {
      content = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      analysis = JSON.parse(content);
    } catch {
      console.error("Failed to parse AI response:", content);
      throw new Error("Invalid JSON from AI");
    }

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error.message);
    return new Response(
      JSON.stringify({ error: error.message || "حدث خطأ في التحليل" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
