import { createClient } from "@supabase/supabase-js";
import { DEFAULT_FORM_CONFIGS } from "@/lib/form-configs";
import { FORM_MESSAGES } from "@/lib/form-messages";

/**
 * Public form submissions. Saves the answers to `form_submissions` (with the
 * anon key, so the table's RLS still applies) and, for forms that have a
 * message in FORM_MESSAGES, emails the person a confirmation via Resend.
 *
 * Email is best-effort: if RESEND_API_KEY / EMAIL_FROM aren't set or sending
 * fails, the submission still succeeds.
 */

const MAX_BODY_BYTES = 20_000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fail = (error: string, status = 400) => Response.json({ error }, { status });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function sendConfirmation(formType: string, to: string, name: string) {
  const message = FORM_MESSAGES[formType];
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!message || !apiKey || !from) return false;

  const firstName = name.trim().split(/\s+/)[0] || "there";
  const text = message.emailBody.replaceAll("{{name}}", firstName);
  const html = text
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px;line-height:1.6">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject: message.emailSubject,
        text,
        html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1f1f1f">${html}</div>`,
        ...(process.env.EMAIL_REPLY_TO ? { reply_to: process.env.EMAIL_REPLY_TO } : {}),
      }),
    });
    if (!res.ok) console.error("[forms] email failed:", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("[forms] email failed:", (err as Error).message);
    return false;
  }
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return fail("Submission is too large.", 413);

  let body: { form_type?: unknown; data?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return fail("Invalid submission.");
  }

  const formType = body.form_type;
  const data = body.data;
  if (typeof formType !== "string" || !(formType in DEFAULT_FORM_CONFIGS)) return fail("Unknown form.");
  if (!data || typeof data !== "object" || Array.isArray(data)) return fail("Invalid submission.");

  const values = Object.fromEntries(
    Object.entries(data as Record<string, unknown>).map(([k, v]) => [k, String(v ?? "").trim()]),
  );

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { error } = await supabase.from("form_submissions").insert({ form_type: formType, data: values });
  if (error) {
    console.error("[forms] insert failed:", error.message);
    return fail("Could not save your submission.", 500);
  }

  const email = values.email ?? "";
  const emailSent = EMAIL_RE.test(email) ? await sendConfirmation(formType, email, values.name ?? "") : false;

  return Response.json({ ok: true, email_sent: emailSent });
}
