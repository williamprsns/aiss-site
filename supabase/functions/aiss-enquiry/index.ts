// aiss-enquiry: the enquiry form on aiss.studio. Emails studio@ through Resend.
//
// Public endpoint (verify_jwt false): the form posts JSON { name, company, ask, email, website, elapsed }.
// Spam protection: a honeypot field ("website" must be empty), a minimum fill time, strict length
// and email checks, an origin allow-list, and a per-IP rate limit (3 per 10 minutes per isolate).
// The Resend key is read from the project's RESEND_API_KEY secret and never reaches the browser.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const TO = Deno.env.get("ENQUIRY_EMAIL_TO") ?? "studio@williamparsons.me";
const FROM = Deno.env.get("ENQUIRY_EMAIL_FROM") ?? "AISS website <enquiries@williamparsons.me>";
const ALLOWED = [/^https:\/\/(www\.)?aiss\.studio$/, /^https:\/\/[a-z0-9-]+\.replit\.app$/, /^http:\/\/localhost(:\d+)?$/];

const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const LIMIT = 3;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;

function cors(origin: string | null) {
  const ok = origin && ALLOWED.some((r) => r.test(origin));
  return {
    "Access-Control-Allow-Origin": ok ? origin! : "https://aiss.studio",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    Vary: "Origin",
  };
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const headers = { ...cors(origin), "Content-Type": "application/json" };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  if (!origin || !ALLOWED.some((r) => r.test(origin))) return reply({ error: "Not allowed from here." }, 403);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return reply({ error: "That's a few in a row. Try again in ten minutes." }, 429);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reply({ error: "We couldn't read that." }, 400);
  }

  // Honeypot or too fast: pretend it worked, send nothing.
  if (clean(body.website, 200) || Number(body.elapsed) < 2500) return reply({ ok: true });

  const name = clean(body.name, 80);
  const company = clean(body.company, 120);
  const ask = clean(body.ask, 280);
  const email = clean(body.email, 160);
  if (!name || !ask) return reply({ error: "Add your name and what you'd like done." }, 400);
  if (!EMAIL.test(email)) return reply({ error: "That email doesn't look right." }, 400);

  recent.push(now);
  hits.set(ip, recent);

  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return reply({ error: "We couldn't send that just now. Email studio@williamparsons.me instead." }, 503);

  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#13233A">
<p style="font-size:18px"><strong>${esc(name)}</strong>${company ? ` from <strong>${esc(company)}</strong>` : ""} would like you to:</p>
<p style="font-size:20px;margin:12px 0;padding:10px 14px;border-left:3px solid #1F6B4F">${esc(ask)}</p>
<p>Reply to: <a href="mailto:${esc(email)}">${esc(email)}</a></p>
<p style="color:#4A5A70;font-size:12px">Sent from the enquiry form on aiss.studio.</p></div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      reply_to: email,
      subject: `Enquiry: ${name}${company ? `, ${company}` : ""}`,
      html,
      text: `${name}${company ? ` from ${company}` : ""} would like you to: ${ask}\nReply to: ${email}\n`,
      tags: [{ name: "kind", value: "enquiry" }],
    }),
  });
  if (!res.ok) return reply({ error: "We couldn't send that just now. Try again in a minute." }, 502);
  return reply({ ok: true });
});
