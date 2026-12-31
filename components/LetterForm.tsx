"use client";

import { useEffect, useId, useRef, useState } from "react";
import Typed from "@/components/Typed";
import Postbox from "@/components/Postbox";
import { LINKS, PREVIEW } from "@/lib/links";

const ENDPOINT =
  process.env.NEXT_PUBLIC_ENQUIRY_URL ??
  "https://jrbsnwbtlmacrakzwfmp.supabase.co/functions/v1/aiss-enquiry";

const POSTED_MS = 2850; // fold, fold, envelope, flap, seal, gone

// Fills in the letter for someone with no project in mind (Elizabeth's idea, Dec 2026). The audit comes after the call, if they want one.
const CALL = "call me for 20 minutes, for free. I don't have a project in mind yet.";

type State = "idle" | "sending" | "posting" | "sent" | "error";

/** A typewritten letter. Once it has really been sent, it folds itself up and posts itself. */
export default function LetterForm() {
  const id = useId();
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [aim, setAim] = useState<{ x: number; y: number } | null>(null);
  const slot = useRef<SVGRectElement>(null);
  const opened = useRef(Date.now());
  const letter = useRef<HTMLFormElement>(null);
  const copy = useRef<HTMLElement | null>(null);
  const reply = useRef<HTMLDivElement>(null);

  // The sandbox's workshop can start the letter for them: /contact/#ask=words. After the #, so the words never reach a server.
  useEffect(() => {
    const said = new URLSearchParams(location.hash.slice(1)).get("ask");
    const box = letter.current?.elements.namedItem("ask");
    if (said && box instanceof HTMLTextAreaElement && !box.value) box.value = said.slice(0, 280);

    // "Hand over the boring bit" fills it in too, unless they've written something of their own.
    let ours = "";
    const onAsk = (e: Event) => {
      const el = letter.current?.elements.namedItem("ask");
      if (!(el instanceof HTMLTextAreaElement) || (el.value && el.value !== ours)) return;
      ours = String((e as CustomEvent).detail).slice(0, 280);
      el.value = ours;
    };
    window.addEventListener("aiss:ask", onAsk);
    return () => window.removeEventListener("aiss:ask", onAsk);
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState("sending");
    setError("");
    try {
      if (PREVIEW) await new Promise((r) => setTimeout(r, 400));
      else {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ ...data, elapsed: Date.now() - opened.current }),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || "We couldn't send that just now. Try again in a minute.");
        }
      }
    } catch (err) {
      setState("error");
      setError(
        err instanceof TypeError || !(err instanceof Error)
          ? "We couldn't send that just now. Your words are safe, so try again in a minute."
          : err.message,
      );
      return;
    }
    setName((data.name ?? "").trim().split(/\s+/)[0]);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setState("sent");
      return;
    }
    // A picture of the letter exactly as they left it, for the folding.
    const twin = form.cloneNode(true) as HTMLElement;
    const from = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea");
    twin.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach((el, i) => {
      el.value = from[i].value;
      el.removeAttribute("id");
      el.removeAttribute("name");
      if (el instanceof HTMLTextAreaElement) el.style.height = `${from[i].offsetHeight}px`;
    });
    copy.current = twin;
    setSize({ w: form.offsetWidth, h: form.offsetHeight });
    // Where the postbox's slot is, measured from the middle of the envelope. No postbox on a phone: it flies off instead.
    const box = slot.current?.getBoundingClientRect();
    const from2 = form.getBoundingClientRect();
    setAim(
      box?.width
        ? { x: box.left + box.width / 2 - (from2.left + from2.width / 2), y: box.top - (from2.top + (from2.height / 3) * 2.33) }
        : null,
    );
    setState("posting");
  }

  useEffect(() => {
    if (state !== "posting") return;
    const t = window.setTimeout(() => setState("sent"), POSTED_MS);
    return () => window.clearTimeout(t);
  }, [state]);

  useEffect(() => {
    if (state === "sent") reply.current?.focus({ preventScroll: true });
  }, [state]);

  let body: React.ReactNode;
  if (state === "sent") {
    body = (
      <div className="post reply" ref={reply} tabIndex={-1} role="status" style={{ outline: "none", minHeight: size.h || undefined }}>
        <p className="reply-text">
          <Typed text={`It's done${name ? `, ${name}` : ""}. We'll be in touch by morning.`} run={1} ms={34} />
        </p>
        <button
          type="button"
          className="again"
          onClick={() => {
            opened.current = Date.now();
            setSize({ w: 0, h: 0 });
            setState("idle");
          }}
        >
          Write another
        </button>
      </div>
    );
  }

  else if (state === "posting") {
    const third = size.h / 3;
    const envH = third * 1.16;
    const vars = {
      height: size.h,
      ["--env-h" as string]: `${envH}px`,
      ["--env-top" as string]: `${third * 1.75}px`,
      ["--drop" as string]: `${third * 0.84}px`,
      ["--tx" as string]: `${aim?.x ?? 0}px`,
      ["--ty" as string]: `${aim?.y ?? 0}px`,
      ["--pivot" as string]: `${third * 2.33}px`,
    };
    body = (
      <div className="post" style={vars} aria-hidden="true">
        <div className="scene">
          <div className={`parcel${aim ? " posted" : ""}`}>
            <div className="envelope" style={{ zIndex: 1 }}>
              <div className="env-back" />
            </div>
            <div className="fold-stack">
              {[0, 1, 2].map((i) => (
                <div key={i} className={`third t${i}`}>
                  <div
                    className="clip"
                    ref={(el) => {
                      if (!el || el.firstChild || !copy.current) return;
                      const c = copy.current.cloneNode(true) as HTMLElement;
                      const v = copy.current.querySelectorAll<HTMLTextAreaElement>("input, textarea");
                      c.querySelectorAll<HTMLTextAreaElement>("input, textarea").forEach((n, k) => (n.value = v[k].value));
                      c.inert = true;
                      Object.assign(c.style, { position: "absolute", left: "0", right: "0", top: `${-i * third}px`, height: `${size.h}px` });
                      el.appendChild(c);
                    }}
                  />
                  {i !== 1 && (
                    <>
                      <div className="shade" />
                      <div className="back" />
                    </>
                  )}
                </div>
              ))}
            </div>
            <div className="envelope" style={{ zIndex: 3 }}>
              <div className="env-front" />
            </div>
            <div className="flap-wrap">
              <div className="flap">
                <i />
              </div>
              <div className="seal" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  else body = (
    <div className="post">
      <form className="letter" ref={letter} onSubmit={onSubmit}>
        <div className="line">
          <label htmlFor={`${id}n`}>I&rsquo;m</label>
          <span className="field first">
            <span className="ibeam" />
            <input id={`${id}n`} name="name" required autoComplete="name" placeholder="your name" maxLength={80} />
          </span>
          <label htmlFor={`${id}c`}>from</label>
          <span className="field">
            <input id={`${id}c`} name="company" autoComplete="organization" placeholder="your company" maxLength={120} />
          </span>
        </div>
        <label>
          <span className="prompt">I&rsquo;d like you to</span>
          <textarea name="ask" required rows={4} placeholder="chase our late invoices, so we don't have to" maxLength={280} />
        </label>
        <p className="letter-call">
          Not sure what to ask for?{" "}
          <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("aiss:ask", { detail: CALL }))}>
            Ask for a free 20-minute call
          </button>
        </p>
        <div className="line to">
          <label htmlFor={`${id}e`}>Reply to me at</label>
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
          <button type="submit" className="button" disabled={state === "sending"}>
            {state === "sending" ? "Sending" : "Send"}
          </button>
          <p className="letter-privacy">
            {PREVIEW ? "Preview only: nothing you type here is sent." : "We only use what you write here to reply to you."}{" "}
            <a href={LINKS.privacy}>How we look after it</a>
          </p>
        </div>
        {state === "error" && (
          <p className="letter-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </div>
  );

  return (
    <div className="desk-ask">
      {body}
      <Postbox slot={slot} gulp={state === "posting"} full={state === "sent"} />
    </div>
  );
}
