import { createClient } from "@supabase/supabase-js";

/**
 * Keeps the free-tier Supabase project from being paused for inactivity
 * (it pauses after ~7 days with no requests). Called daily by the Vercel cron
 * in vercel.json; can also be pinged by an external uptime monitor.
 *
 * If CRON_SECRET is set, Vercel sends it as a Bearer token and other callers
 * must pass it too (?key=... works for uptime monitors).
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization");
    const key = new URL(request.url).searchParams.get("key");
    if (auth !== `Bearer ${secret}` && key !== secret) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { error } = await supabase.from("form_configs").select("form_type").limit(1);
  if (error) {
    console.error("[keep-alive] database check failed:", error.message);
    return Response.json({ ok: false, error: error.message }, { status: 503 });
  }
  return Response.json({ ok: true, checked_at: new Date().toISOString() });
}
