import { createClient } from "@supabase/supabase-js";
import { normalizeUrl, ScrapeError, scrapeProduct } from "./scraper.ts";

const CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected automatically in Edge Functions.
const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);

  try {
    // Only signed-in users (the anon key alone is not enough)
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: auth, error: authError } = await admin.auth.getUser(token);
    if (authError || !auth.user) return json({ error: "Not signed in" }, 401);

    const body = await req.json().catch(() => ({}));
    const url = normalizeUrl(String(body.url ?? ""));
    const forceRefresh = body.refresh === true;

    // 1. Cache lookup
    if (!forceRefresh) {
      const { data: cached } = await admin
        .from("product_cache")
        .select("data, fetched_at")
        .eq("url", url)
        .maybeSingle();

      if (cached && Date.now() - new Date(cached.fetched_at).getTime() < CACHE_TTL_MS) {
        return json({ ...cached.data, cached: true });
      }
    }

    // 2. Scrape
    const product = await scrapeProduct(url);

    // 3. Store in cache (don't fail the request if this fails)
    const { error: cacheError } = await admin.from("product_cache").upsert({
      url,
      data: product,
      fetched_at: new Date().toISOString(),
    });
    if (cacheError) console.error("cache write failed:", cacheError.message);

    return json({ ...product, cached: false });
  } catch (e) {
    if (e instanceof ScrapeError) return json({ error: e.message }, e.status);
    console.error(e);
    return json({ error: "Unexpected error" }, 500);
  }
});