"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Postbox from "@/components/Postbox";
import { usePosting } from "@/components/Posting";
import Typed from "@/components/Typed";
import { LINKS, PREVIEW } from "@/lib/links";

const ENDPOINT = process.env.NEXT_PUBLIC_CALL_URL ?? "https://jrbsnwbtlmacrakzwfmp.supabase.co/functions/v1/aiss-call";

type Step = "loading" | "shut" | "when" | "who" | "sending" | "done";

const two = (n: number) => String(n).padStart(2, "0");
/** The visitor's own date for an instant, as YYYY-MM-DD. */
const dayOf = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const noon = (day: string) => new Date(`${day}T12:00:00`);
const longDay = (d: Date) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** Made-up times for the private preview, which can't book anything. */
function pretend(): string[] {
  const out: string[] = [];
  for (let i = 1; i <= 28; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    if (d.getDay() % 6 === 0) continue;
    for (let h = 0; h < 10; h++) {
      if ((i * 7 + h * 3) % 5 === 0) continue;
      d.setHours(9 + Math.floor(h / 2), h % 2 ? 30 : 0, 0, 0);
      out.push(d.toISOString());
    }
  }
  return out;
}

/** The free 20-minute call: a day, a time, then who they are. */
export default function CallForm({ onTop }: { onTop: () => void }) {
  const id = useId();
  const [step, setStep] = useState<Step>("loading");
  const [slots, setSlots] = useState<string[]>([]);
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState({ first: "", email: "", meet: "" });
  const opened = useRef(Date.now());
  const slot = useRef<SVGRectElement>(null);
  const who = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const posting = usePosting(slot, () => setStep("done"));
  const zone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/London", []);

  const load = useCallback(async () => {
    try {
      let list = pretend();
      if (!PREVIEW) {
        const res = await fetch(ENDPOINT);
        if (!res.ok) throw new Error();
        list = (await res.json()).slots;
      }
      setSlots(list);
      if (!list.length) return setStep("shut");
      const first = dayOf(new Date(list[0]));
      setMonth(first.slice(0, 7));
      setDay(first);
      setStep("when");
    } catch {
      setStep("shut");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const days = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const s of slots) {
      const d = dayOf(new Date(s));
      m.set(d, [...(m.get(d) ?? []), s]);
    }
    return m;
  }, [slots]);
  const months = useMemo(() => [...new Set([...days.keys()].map((d) => d.slice(0, 7)))], [days]);

  useEffect(() => {
    if (step === "who") who.current?.focus({ preventScroll: true });
    if (step === "done") end.current?.focus({ preventScroll: true });
  }, [step]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStep("sending");
    setError("");
    try {
      let sent = { emailed: true, meet: "" };
      if (PREVIEW) await new Promise((r) => setTimeout(r, 500));
      else {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...data, start: time, zone, elapsed: Date.now() - opened.current }),
        });
        const reply = await res.json().catch(() => ({}));
        if (reply.gone) {
          setTime("");
          await load();
          setError(reply.error);
          return;
        }
        if (!res.ok) throw new Error(reply.error || "We couldn't book that just now. Try again in a minute.");
        sent = reply;
      }
      setDone({ first: data.name.trim().split(/\s+/)[0], email: sent.emailed ? data.email : "", meet: sent.meet ?? "" });
      onTop();
      posting.post(form);
    } catch (err) {
      setStep("who");
      setError(err instanceof TypeError || !(err instanceof Error) ? "We couldn't book that just now. Try again in a minute." : err.message);
    }
  }

  const chosen = time ? `${longDay(new Date(time))} at ${clock(time)}` : "";
  const alert = error && (
    <p className="letter-error" role="alert">
      {error}
    </p>
  );

  let body: React.ReactNode;
  if (step === "done")
    body = (
      <div className="post reply" ref={end} tabIndex={-1} role="status" style={{ outline: "none", minHeight: posting.height || undefined }}>
        <p className="reply-text">
          <Typed text={`It's booked${done.first ? `, ${done.first}` : ""}. ${chosen}.`} run={1} ms={34} />
        </p>
        <p className="call-after">
          {done.email ? (
            <>
              Thank you for asking. The link to join is on its way to {done.email}.{PREVIEW && " (Not really. This is only the preview.)"}
            </>
          ) : done.meet ? (
            <>
              Our email to you didn&rsquo;t send, so keep this link: <a href={done.meet}>{done.meet.replace("https://", "")}</a>
            </>
          ) : (
            <>Our email to you didn&rsquo;t send, but the time is yours. We&rsquo;ll send you the link ourselves.</>
          )}
        </p>
      </div>
    );
  else if (posting.view) body = posting.view;
  else if (step === "loading")
    body = (
      <div className="post">
        <div className="letter call">
          <p className="call-wait" role="status">
            <span className="dia dia-spin" /> Opening the diary
          </p>
        </div>
      </div>
    );
  else if (step === "shut")
    body = (
      <div className="post">
        <div className="letter call">
          <p className="call-wait" role="status">
            We can&rsquo;t open the diary just now. Choose &ldquo;Write to us&rdquo; above, and we&rsquo;ll find a time by email.
          </p>
        </div>
      </div>
    );
  else if (step === "when") {
    const [y, m] = month.split("-").map(Number);
    const blanks = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const count = new Date(y, m, 0).getDate();
    const at = months.indexOf(month);
    const turn = (by: number) => {
      const next = months[at + by];
      setMonth(next);
      setDay([...days.keys()].find((d) => d.startsWith(next)) ?? "");
    };
    body = (
      <div className="post">
        <div className="letter call">
          <div className="call-month">
            <button type="button" onClick={() => turn(-1)} disabled={at <= 0} aria-label="Month before">
              &larr;
            </button>
            <h3 aria-live="polite">{new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h3>
            <button type="button" onClick={() => turn(1)} disabled={at >= months.length - 1} aria-label="Month after">
              &rarr;
            </button>
          </div>
          <div className="call-days">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
              <span key={d} aria-hidden="true">
                {d}
              </span>
            ))}
            {Array.from({ length: count }, (_, i) => {
              const d = `${month}-${two(i + 1)}`;
              return (
                <button
                  type="button"
                  key={d}
                  style={i === 0 ? { gridColumnStart: blanks + 1 } : undefined}
                  disabled={!days.has(d)}
                  aria-pressed={d === day}
                  aria-label={longDay(noon(d))}
                  onClick={() => setDay(d)}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          {day && (
            <>
              <h3 className="call-day">{longDay(noon(day))}</h3>
              <div className="call-times">
                {(days.get(day) ?? []).map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => {
                      setTime(s);
                      setError("");
                      setStep("who");
                      onTop();
                    }}
                  >
                    {clock(s)}
                  </button>
                ))}
              </div>
            </>
          )}
          <p className="call-zone">Times are in your time zone, {zone.split("/").pop()!.replace(/_/g, " ")}.</p>
          {alert}
        </div>
      </div>
    );
  } else
    body = (
      <div className="post">
        <form className="letter call" onSubmit={onSubmit}>
          <p className="call-chosen">
            <span className="dia" /> <strong>{chosen}</strong>{" "}
            <button type="button" onClick={() => setStep("when")} disabled={step === "sending"}>
              Change
            </button>
          </p>
          <div className="line">
            <label htmlFor={`${id}n`}>I&rsquo;m</label>
            <span className="field">
              <input ref={who} id={`${id}n`} name="name" required autoComplete="name" placeholder="your name" maxLength={80} />
            </span>
            <label htmlFor={`${id}c`}>from</label>
            <span className="field">
              <input id={`${id}c`} name="company" autoComplete="organization" placeholder="your company" maxLength={120} />
            </span>
          </div>
          <div className="line to">
            <label htmlFor={`${id}e`}>Send the link to</label>
            <span className="field">
              <input id={`${id}e`} name="email" type="email" required autoComplete="email" placeholder="you@company.com" maxLength={160} />
            </span>
          </div>
          {/* Left empty by people; bots tend to fill it. */}
          <label className="hp" aria-hidden="true">
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <div className="letter-end">
            <button type="submit" className="button" disabled={step === "sending"}>
              {step === "sending" ? "Booking" : "Book the call"}
            </button>
            <p className="letter-privacy">
              {PREVIEW ? "Preview only: nothing is booked or sent." : "We only use this to arrange the call."} <a href={LINKS.privacy}>How we look after it</a>
            </p>
          </div>
          {alert}
        </form>
      </div>
    );

  return (
    <div className="desk-ask">
      {body}
      <Postbox slot={slot} gulp={posting.posting} full={step === "done"} thanks={["See you", new Date(time || Date.now()).toLocaleDateString("en-GB", { weekday: "long" })]} />
    </div>
  );
}
