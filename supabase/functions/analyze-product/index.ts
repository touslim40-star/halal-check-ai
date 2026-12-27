import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

/**
 * Backwards-compatible adapter.
 * All analysis paths now use scan-verify so validation, quota, AI output
 * normalization, evidence checks and trusted history are centralized.
 */
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error_code: "method_not_allowed" }, 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization) return json({ error_code: "unauthorized" }, 401);

  const declaredSize = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(declaredSize) && declaredSize > 3_300_000) {
    return json({ error_code: "image_too_large" }, 413);
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error_code: "bad_request" }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !anonKey) return json({ error_code: "service_unavailable" }, 503);

  const client = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authorization } },
  });

  try {
    const { data, error } = await client.functions.invoke("scan-verify", { body });
    if (error) {
      let payload: unknown = { error_code: "ai_failed" };
      const context = (error as { context?: Response }).context;
      if (context && typeof context.clone === "function") {
        try {
          payload = await context.clone().json();
        } catch {
          // Preserve the normalized fallback response when the body is not JSON.
        }
      }
      const status = context?.status && context.status >= 400 ? context.status : 502;
      return json(payload, status);
    }
    return json(data ?? { error_code: "ai_failed" }, 200);
  } catch {
    return json({ error_code: "service_unavailable" }, 503);
  }
});
