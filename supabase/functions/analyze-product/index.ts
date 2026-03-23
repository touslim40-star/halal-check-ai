import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `أنت خبير تحليل مكونات المنتجات الغذائية ومستحضرات التجميل. مهمتك:

1. استخراج المكونات من الصورة (OCR)
2. تحليل كل مكون وتصنيفه
3. كشف الخداع التسويقي

أجب حصرياً بصيغة JSON بالهيكل التالي (بدون أي نص إضافي):
{
  "product_name": "اسم المنتج بالعربية",
  "overall_score": رقم من 0 إلى 100 (100 = آمن تماماً),
  "summary": "ملخص قصير بالعربية",
  "confidence": رقم من 0 إلى 100 (نسبة الثقة في التحليل),
  "safe_ingredients": [
    {
      "name": "اسم المكون بالعربية",
      "original_name": "الاسم الأصلي بالإنجليزية",
      "description": "وصف قصير بالعربية",
      "origin": "نباتي أو حيواني أو صناعي",
      "severity": "safe"
    }
  ],
  "harmful_ingredients": [
    {
      "name": "اسم المكون بالعربية",
      "original_name": "الاسم الأصلي",
      "description": "لماذا هو ضار - بالعربية",
      "origin": "نباتي أو حيواني أو صناعي",
      "severity": "harmful",
      "health_warnings": ["تحذير صحي 1", "تحذير صحي 2"]
    }
  ],
  "suspicious_ingredients": [
    {
      "name": "اسم المكون بالعربية",
      "original_name": "الاسم الأصلي",
      "description": "لماذا هو مشبوه - بالعربية",
      "origin": "نباتي أو حيواني أو صناعي",
      "severity": "suspicious"
    }
  ],
  "marketing_notes": ["ملاحظة تسويقية خادعة 1"],
  "health_alerts": [
    {
      "type": "sugar أو chemicals أو additives",
      "message": "تنبيه صحي بالعربية"
    }
  ],
  "alternatives": ["اقتراح بديل أفضل 1"]
}

قواعد مهمة:
- كن دقيقاً وعلمياً في التحليل
- اذكر المصدر العلمي للحكم عند الإمكان
- صنّف الأصل بدقة: نباتي / حيواني / صناعي
- اكشف أي ادعاءات تسويقية كاذبة
- أضف تحذيرات صحية للمكونات الخطرة (سكر عالي، مواد حافظة، إلخ)
- اقترح بدائل صحية عند وجود مكونات ضارة`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { image_base64, ingredients_text, product_name } = await req.json();
    
    if (!image_base64 && !ingredients_text) {
      return new Response(
        JSON.stringify({ error: "لم يتم إرسال صورة أو نص مكونات" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    let userContent: any[];

    if (ingredients_text) {
      // Text-based analysis (from barcode lookup)
      userContent = [
        {
          type: "text",
          text: `حلل مكونات هذا المنتج وصنّفها.\nاسم المنتج: ${product_name || "غير معروف"}\nالمكونات: ${ingredients_text}`
        }
      ];
    } else {
      // Image-based analysis
      const base64Data = image_base64.replace(/^data:image\/[a-z]+;base64,/, "");
      userContent = [
        {
          type: "text",
          text: "حلل مكونات هذا المنتج من الصورة. استخرج كل المكونات وصنّفها."
        },
        {
          type: "image_url",
          image_url: {
            url: `data:image/jpeg;base64,${base64Data}`
          }
        }
      ];
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userContent }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "تم تجاوز الحد المسموح، حاول مرة أخرى لاحقاً" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "يرجى إضافة رصيد للمتابعة" }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    // Parse JSON from response (handle markdown code blocks)
    let parsed;
    try {
      const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || 
                         content.match(/```\s*([\s\S]*?)\s*```/);
      const jsonStr = jsonMatch ? jsonMatch[1] : content;
      parsed = JSON.parse(jsonStr.trim());
    } catch (e) {
      console.error("Failed to parse AI response:", content);
      throw new Error("فشل في تحليل استجابة الذكاء الاصطناعي");
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-product error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "حدث خطأ غير متوقع" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
