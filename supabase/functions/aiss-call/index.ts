// aiss-call: books the free 20-minute call on aiss.studio.
//
//  GET  -> { minutes, slots: [ISO times] }   times when William is free. Never says what he is busy with.
//  POST { start, name, company, email, zone, website, elapsed } -> { ok, emailed, meet? }
//       Checks the time is still free, holds it, adds it to the studio@ calendar with a Google Meet link,
//       then emails the visitor an AISS confirmation (with a calendar file) and tells studio@.
//
// Public (verify_jwt false). Spam protection: allowed origins, a honeypot, a minimum fill time, limits per
// visitor, per address, and per day (counted in site_calls), and no links in names, because the name goes in an email.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

// ── What can be booked. London time. Change it here. ──
const HOURS = { from: "09:00", to: "14:00" }; // the last call ends by `to`
const DAYS = [1, 2, 3, 4, 5]; // Monday to Friday
const EVERY = 30; // a start every half hour
const MINUTES = 20;
const NOTICE = 4 * 36e5; // at least four hours ahead
const AHEAD = 28; // days
const BOOK_IN = "studio@williamparsons.me"; // the calendar calls go in; its owner's other calendars are checked too

const ZONE = "Europe/London";
const TO = Deno.env.get("ENQUIRY_EMAIL_TO") ?? "studio@williamparsons.me";
const FROM = Deno.env.get("CALL_EMAIL_FROM") ?? "AISS <enquiries@williamparsons.me>";
const ALLOWED = [/^https:\/\/(www\.)?aiss\.studio$/, /^https:\/\/aiss-site\.replit\.app$/, /^http:\/\/localhost(:\d+)?$/];
const EMAIL = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,190}\.[a-z]{2,24}$/i;

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const env = (k: string) => (Deno.env.get(k) ?? "").trim();
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "");

// ── Calendars ──
type Box = { id: string; provider: string; address: string; owner_id: string };
type Busy = { start: number; end: number };
const tokens = new Map<string, { token: string; exp: number }>();

async function api(url: string, token: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, headers: { authorization: `Bearer ${token}`, "content-type": "application/json", ...(init.headers ?? {}) }, signal: AbortSignal.timeout(12_000) });
  const b = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`calendar said ${r.status}`);
  return b;
}

async function tokenFor(box: Box): Promise<string> {
  const hit = tokens.get(box.id);
  if (hit && hit.exp > Date.now()) return hit.token;
  const { data: refresh } = await db.rpc("mailbox_token", { p_mailbox: box.id });
  if (typeof refresh !== "string" || !refresh) throw new Error("not signed in");
  const outlook = box.provider === "outlook";
  const r = await fetch(outlook ? "https://login.microsoftonline.com/common/oauth2/v2.0/token" : "https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(12_000),
    body: new URLSearchParams({
      refresh_token: refresh, grant_type: "refresh_token",
      client_id: env(outlook ? "MICROSOFT_OAUTH_CLIENT_ID" : "GOOGLE_OAUTH_CLIENT_ID"),
      client_secret: env(outlook ? "MICROSOFT_OAUTH_CLIENT_SECRET" : "GOOGLE_OAUTH_CLIENT_SECRET"),
      ...(outlook ? { scope: "offline_access User.Read Calendars.ReadWrite" } : {}),
    }),
  });
  const b = await r.json().catch(() => ({}));
  if (!r.ok || !b.access_token) throw new Error("sign-in expired");
  // Microsoft hands out a new refresh token each time, so it is stored again.
  if (outlook && b.refresh_token && b.refresh_token !== refresh) await db.rpc("mailbox_store_token", { p_mailbox: box.id, p_token: b.refresh_token });
  tokens.set(box.id, { token: b.access_token, exp: Date.now() + Math.max(60, (b.expires_in ?? 3600) - 120) * 1000 });
  return b.access_token;
}

const GC = "https://www.googleapis.com/calendar/v3";
type GEvent = {
  status?: string; transparency?: string; description?: string; start?: { date?: string; dateTime?: string }; end?: { dateTime?: string };
  attendees?: { self?: boolean; responseStatus?: string }[];
};
/** Times taken in one inbox's calendars. All-day entries don't count (they are mostly deadlines), except public holidays. */
async function busyIn(box: Box, from: string, to: string, holidays: Set<string>): Promise<Busy[]> {
  const token = await tokenFor(box), out: Busy[] = [];
  if (box.provider === "outlook") {
    const p = new URLSearchParams({ startDateTime: from, endDateTime: to, $top: "500", $select: "start,end,isAllDay,isCancelled,showAs,responseStatus" });
    const r = await api(`https://graph.microsoft.com/v1.0/me/calendarView?${p}`, token, { headers: { prefer: 'outlook.timezone="UTC"' } });
    for (const e of r.value ?? []) {
      if (e.isAllDay || e.isCancelled || e.showAs === "free" || e.responseStatus?.response === "declined") continue;
      out.push({ start: Date.parse(`${e.start.dateTime.replace(/\.\d+$/, "")}Z`), end: Date.parse(`${e.end.dateTime.replace(/\.\d+$/, "")}Z`) });
    }
    return out;
  }
  const list = await api(`${GC}/users/me/calendarList?minAccessRole=reader&maxResults=50`, token);
  const cals = (list.items ?? []).filter((c: { primary?: boolean; selected?: boolean; hidden?: boolean }) => c.primary || (c.selected && !c.hidden));
  await Promise.all(cals.map(async (c: { id: string }) => {
    let page = "";
    do {
      const p = new URLSearchParams({ timeMin: from, timeMax: to, singleEvents: "true", maxResults: "500", fields: "nextPageToken,items(status,transparency,description,start,end,attendees(self,responseStatus))", ...(page ? { pageToken: page } : {}) });
      const r = await api(`${GC}/calendars/${encodeURIComponent(c.id)}/events?${p}`, token) as { items?: GEvent[]; nextPageToken?: string };
      for (const e of r.items ?? []) {
        if (e.status === "cancelled") continue;
        if (e.start?.date) { if (/#holiday@/.test(c.id) && /^Public holiday$/i.test((e.description ?? "").split("\n")[0].trim())) holidays.add(e.start.date); continue; }
        if (e.transparency === "transparent" || (e.attendees ?? []).some((a) => a.self && a.responseStatus === "declined")) continue;
        out.push({ start: Date.parse(e.start!.dateTime!), end: Date.parse(e.end!.dateTime!) });
      }
      page = r.nextPageToken ?? "";
    } while (page);
  }));
  return out;
}

const londonDay = (t: number) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(t);
/** A London date and time as an instant, whether the clocks have changed or not. */
function instant(day: string, minutes: number): number {
  const guess = Date.parse(`${day}T00:00:00Z`) + minutes * 6e4;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", hour12: false }).format(guess));
  return guess - ((hour - new Date(guess).getUTCHours() + 24) % 24) * 36e5;
}
const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

type Free = { slots: number[]; box: Box; unchecked: string[] };
let kept: { at: number; free: Free } | null = null;

async function findFree(fresh: boolean): Promise<Free> {
  if (!fresh && kept && Date.now() - kept.at < 60_000) return kept.free;
  const { data: box } = await db.from("mailboxes").select("id, provider, address, owner_id").eq("address", BOOK_IN).eq("provider", "gmail").single();
  if (!box) throw new Error("no booking calendar");
  const { data: all } = await db.from("mailboxes").select("id, provider, address, owner_id").eq("owner_id", box.owner_id).neq("status", "disconnected");
  const now = Date.now(), from = new Date(now).toISOString(), to = new Date(now + (AHEAD + 1) * 864e5).toISOString();
  const holidays = new Set<string>(), busy: Busy[] = [], unchecked: string[] = [];
  await Promise.all(((all ?? []) as Box[]).map(async (b) => {
    try { busy.push(...await busyIn(b, from, to, holidays)); }
    catch (e) {
      // The calendar the call goes in has to answer. If another one can't, carry on and say so in the note to studio@.
      if (b.id === box.id) throw e;
      console.error("[aiss-call] couldn't check a calendar:", b.provider, (e as Error).message);
      unchecked.push(b.address);
    }
  }));
  const slots: number[] = [];
  for (let i = 0; i <= AHEAD; i++) {
    const day = londonDay(now + i * 864e5);
    if (!DAYS.includes(new Date(`${day}T12:00:00Z`).getUTCDay()) || holidays.has(day)) continue;
    for (let m = mins(HOURS.from); m + MINUTES <= mins(HOURS.to); m += EVERY) {
      const start = instant(day, m), end = start + MINUTES * 6e4;
      if (start < now + NOTICE || slots.includes(start)) continue;
      if (!busy.some((b) => b.start < end && b.end > start)) slots.push(start);
    }
  }
  const free = { slots, box: box as Box, unchecked };
  kept = { at: Date.now(), free };
  return free;
}

// ── Emails ──
async function send(body: Record<string, unknown>) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", signal: AbortSignal.timeout(12_000),
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, ...body }),
  }).catch(() => null);
  if (!r?.ok) console.error("[aiss-call] email not sent", r?.status);
  return !!r?.ok;
}
const when = (t: number, zone: string) => ({
  day: new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "long", day: "numeric", month: "long" }).format(t).replace(",", ""),
  time: new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(t),
});
const place = (zone: string) => zone.split("/").pop()!.replace(/_/g, " ");

// The date sits on white because mail apps turn dates into dark blue links, which can't be read on navy.
export function confirmation(first: string, t: number, zone: string, meet: string) {
  const w = when(t, zone), l = when(t, ZONE);
  const time = `${w.time} (${place(zone)} time)`;
  const also = w.time === l.time && w.day === l.day ? "" : `That's ${l.time}${w.day === l.day ? "" : ` on ${l.day}`} in London.`;
  const p = (s: string) => `<p style="margin:0 0 18px">${s}</p>`;
  const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light only"><meta name="format-detection" content="telephone=no,date=no,address=no,email=no,url=no"><style>.when a{color:inherit!important;text-decoration:none!important}</style></head>
<body style="margin:0;padding:0;background:#0b1524">
<div style="display:none;max-height:0;overflow:hidden">${w.day} at ${w.time}. The link to join is inside.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0b1524"><tr><td align="center" style="padding:36px 16px 44px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px">
<tr><td style="padding:0 4px 26px"><a href="https://aiss.studio/" style="text-decoration:none"><img src="https://aiss.studio/brand/wordmark-email.png" width="104" alt="AISS" style="display:block;border:0;color:#f4efe6;font:bold 26px Arial,sans-serif"></a></td></tr>
<tr><td bgcolor="#f4efe6" style="border-radius:4px;padding:36px 30px;font:16px/1.6 Arial,sans-serif;color:#26303f">
<h1 style="margin:0 0 22px;font:normal 28px/1.2 Arial,sans-serif;letter-spacing:-.5px;color:#14243b">You asked. It&rsquo;s booked.</h1>
${p(`Dear ${esc(first)},`)}
${p("Thank you for asking. Your free 20-minute call with us is in the diary:")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px"><tr><td bgcolor="#ffffff" style="border-radius:6px;padding:24px;color:#14243b">
<p class="when" style="margin:0;font:bold 23px/1.3 Arial,sans-serif;color:#14243b"><span style="color:#1f6b4f">&#9670;</span>&nbsp; ${w.day}</p>
<p class="when" style="margin:8px 0 0;font:bold 18px/1.45 Arial,sans-serif;color:#14243b">${time}</p>
${also ? `<p class="when" style="margin:4px 0 0;font:15px/1.5 Arial,sans-serif;color:#26303f">${also}</p>` : ""}
<p style="margin:20px 0 0"><a href="${esc(meet)}" style="display:inline-block;background:#1f6b4f;color:#ffffff;font:bold 16px Arial,sans-serif;text-decoration:none;padding:14px 24px;border-radius:8px">Join the call</a></p>
</td></tr></table>
${p("It&rsquo;s on Google Meet, so there&rsquo;s nothing to install on a laptop. The attached file puts it in your calendar.")}
${p("You don&rsquo;t need to prepare. Just tell us what eats up your week, whether it&rsquo;s one job or ten. We&rsquo;ll look at how it all fits together.")}
${p("If the time stops working, reply to this email and we&rsquo;ll move it.")}
<p style="margin:0">Best wishes,<br>AISS</p>
</td></tr>
<tr><td style="padding:22px 4px 0;font:12px/1.6 Arial,sans-serif;color:#a9b4c2">You&rsquo;re getting this because someone booked a call at aiss.studio with this address. If it wasn&rsquo;t you, reply and we&rsquo;ll cancel it.<br><br>AISS Limited, company number 17659915. Registered in England and Wales. The Courtyard, Shoreham Road, Upper Beeding, Steyning, West Sussex, BN44 3TN. <a href="https://privacy.aiss.studio/" style="color:#a9b4c2">Privacy</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = `You asked. It's booked.\n\nDear ${first},\n\nThank you for asking. Your free 20-minute call with us is in the diary:\n\n${w.day}\n${time}${also ? `\n${also}` : ""}\n\nJoin the call: ${meet}\n\nIt's on Google Meet, so there's nothing to install on a laptop. The attached file puts it in your calendar.\n\nYou don't need to prepare. Just tell us what eats up your week, whether it's one job or ten. We'll look at how it all fits together.\n\nIf the time stops working, reply to this email and we'll move it.\n\nBest wishes,\nAISS\n\nIf you didn't book this, reply and we'll cancel it.\nAISS Limited, company number 17659915. https://privacy.aiss.studio/\n`;
  return { subject: `Your call with AISS: ${w.day}, ${w.time}`, html, text };
}

function calendarFile(uid: string, t: number, meet: string) {
  const z = (n: number) => new Date(n).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//AISS//aiss.studio//EN", "METHOD:PUBLISH", "BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${z(Date.now())}`,
    `DTSTART:${z(t)}`, `DTEND:${z(t + MINUTES * 6e4)}`, "SUMMARY:Call with AISS", `LOCATION:${meet}`, `DESCRIPTION:Your free 20-minute call with AISS. Join: ${meet}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}

// ── The endpoint ──
Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const ok = !!origin && ALLOWED.some((r) => r.test(origin));
  const headers = {
    "Access-Control-Allow-Origin": ok ? origin! : "https://aiss.studio", "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type", Vary: "Origin", "Content-Type": "application/json", "Cache-Control": "no-store",
  };
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (!ok) return reply({ error: "Not allowed from here." }, 403);

  if (req.method === "GET") {
    try { return reply({ minutes: MINUTES, slots: (await findFree(false)).slots.map((t) => new Date(t).toISOString()) }); }
    catch (e) { console.error("[aiss-call]", (e as Error).message); return reply({ error: "We couldn't open the diary just now." }, 503); }
  }
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return reply({ error: "We couldn't read that." }, 400);
  // Honeypot or too fast: pretend it worked, book nothing.
  if (clean(body.website, 200) || !(Number(body.elapsed) >= 2500)) return reply({ ok: true, emailed: true });

  const name = clean(body.name, 80), company = clean(body.company, 120), email = clean(body.email, 160).toLowerCase();
  const start = Date.parse(clean(body.start, 40));
  if (!name) return reply({ error: "Add your name." }, 400);
  if (/[\/@:<>\\]|www\.|\.(com|net|org|io|co|uk|ru|xyz|info|top|link|site|online|shop)\b/i.test(name)) return reply({ error: "Just your name, please." }, 400);
  if (!EMAIL.test(email)) return reply({ error: "That email doesn't look right." }, 400);
  if (Number.isNaN(start)) return reply({ error: "Choose a time first." }, 400);
  let zone = clean(body.zone, 60) || ZONE;
  try { new Intl.DateTimeFormat("en-GB", { timeZone: zone }); if (!/^[A-Za-z_]+(\/[A-Za-z0-9_+-]+)*$/.test(zone)) zone = ZONE; } catch { zone = ZONE; }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${env("SUPABASE_SERVICE_ROLE_KEY")}:${ip}`));
  const ip_hash = Array.from(new Uint8Array(raw).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
  const since = new Date(Date.now() - 864e5).toISOString();
  const count = async (col?: string, val?: string) => {
    let q = db.from("site_calls").select("id", { count: "exact", head: true }).gte("created_at", since).neq("status", "released");
    if (col) q = q.eq(col, val!);
    const { count: n, error } = await q;
    return error ? Infinity : n ?? 0;
  };
  const [byIp, byEmail, today] = await Promise.all([count("ip_hash", ip_hash), count("email", email), count()]);
  if (byIp >= 5 || byEmail >= 3 || today >= 25) return reply({ error: "That's a lot of calls for one day. Write to us instead and we'll sort it." }, 429);

  let free: Free;
  try { free = await findFree(true); }
  catch (e) { console.error("[aiss-call]", (e as Error).message); return reply({ error: "We couldn't open the diary just now. Try again in a minute." }, 503); }
  const gone = () => { kept = null; return reply({ error: "Someone just took that time. Choose another?", gone: true }, 409); };
  if (!free.slots.includes(start)) return gone();

  // The calendar says it's free, so an older booking at this time was cancelled there. Let it go, then hold the time.
  const starts_at = new Date(start).toISOString();
  await db.from("site_calls").update({ status: "released" }).eq("starts_at", starts_at).neq("status", "released").lt("created_at", new Date(Date.now() - 12e4).toISOString());
  const { data: row, error: held } = await db.from("site_calls").insert({ starts_at, name, company: company || null, email, time_zone: zone, ip_hash }).select("id").single();
  if (held || !row) return held?.code === "23505" ? gone() : reply({ error: "We couldn't book that just now. Try again in a minute." }, 502);

  // sendUpdates=none: ours is the only email they get. As a guest, they can still join without being let in.
  let event: { id: string; iCalUID: string; hangoutLink?: string; htmlLink?: string };
  try {
    const token = await tokenFor(free.box);
    event = await api(`${GC}/calendars/primary/events?conferenceDataVersion=1&sendUpdates=none`, token, {
      method: "POST",
      body: JSON.stringify({
        summary: `AISS call: ${name}${company ? `, ${company}` : ""}`,
        description: "A free 20-minute call, booked at aiss.studio. To move it, reply to the confirmation email.",
        start: { dateTime: starts_at, timeZone: ZONE }, end: { dateTime: new Date(start + MINUTES * 6e4).toISOString(), timeZone: ZONE },
        attendees: [{ email, displayName: name }], guestsCanInviteOthers: false,
        conferenceData: { createRequest: { requestId: row.id, conferenceSolutionKey: { type: "hangoutsMeet" } } },
      }),
    });
    for (let i = 0; i < 3 && !event.hangoutLink; i++) {
      await new Promise((r) => setTimeout(r, 700));
      event = await api(`${GC}/calendars/primary/events/${event.id}`, token);
    }
  } catch (e) {
    console.error("[aiss-call] event", (e as Error).message);
    await db.from("site_calls").update({ status: "released" }).eq("id", row.id);
    return reply({ error: "We couldn't book that just now. Try again in a minute." }, 502);
  }
  kept = null;
  const meet = event.hangoutLink ?? "";
  await db.from("site_calls").update({ status: "booked", event_id: event.id, meet_url: meet || null }).eq("id", row.id);
  // AISS Notes records calls we organise unless told not to. The privacy policy says we ask first, so it starts switched off.
  if (meet) {
    const { error } = await db.from("meetings").upsert({
      mailbox_id: free.box.id, calendar_id: free.box.address, event_id: event.id, title: `AISS call: ${name}`, meet_url: meet, starts_at,
      ends_at: new Date(start + MINUTES * 6e4).toISOString(), organised_here: true, record: false, status: "off",
    }, { onConflict: "mailbox_id,event_id" });
    if (error) console.error("[aiss-call] notes switch", error.message);
  }

  const mail = confirmation(name.split(/\s+/)[0], start, zone, meet || "https://aiss.studio/contact/");
  const file = new TextEncoder().encode(calendarFile(event.iCalUID, start, meet));
  const w = when(start, ZONE);
  const warn = free.unchecked.length ? `Check for a clash: these calendars couldn't be read (${free.unchecked.join(", ")}).` : "";
  const [emailed] = await Promise.all([
    meet ? send({ to: [email], reply_to: TO, ...mail, attachments: [{ filename: "call-with-aiss.ics", content: btoa(String.fromCharCode(...file)), content_type: "text/calendar" }], tags: [{ name: "kind", value: "call-confirmation" }] }) : Promise.resolve(false),
    send({
      to: [TO], reply_to: email, subject: `Call booked: ${name}${company ? `, ${company}` : ""}, ${w.day} at ${w.time}`,
      html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#13233A"><p style="font-size:18px"><strong>${esc(name)}</strong>${company ? ` from <strong>${esc(company)}</strong>` : ""} booked a free 20-minute call.</p><p style="font-size:20px;margin:12px 0;padding:10px 14px;border-left:3px solid #1F6B4F">${w.day} at ${w.time}, London time</p><p>${meet ? `<a href="${esc(meet)}">Join the call</a>. ` : "No Meet link was made, so send them one. "}It&rsquo;s in your calendar.</p><p>Their email: <a href="mailto:${esc(email)}">${esc(email)}</a></p>${warn ? `<p><strong>${esc(warn)}</strong></p>` : ""}<p style="color:#4A5A70;font-size:12px">Booked on aiss.studio. AISS Notes is off for this call.</p></div>`,
      text: `${name}${company ? ` from ${company}` : ""} booked a free 20-minute call.\n${w.day} at ${w.time}, London time\n${meet}\nTheir email: ${email}\n${warn}\n`,
      tags: [{ name: "kind", value: "call-booked" }],
    }),
  ]);
  return reply({ ok: true, emailed, ...(emailed ? {} : { meet }) });
});
