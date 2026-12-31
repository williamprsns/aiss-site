"use client";

import { useEffect, useId, useRef, useState } from "react";
import Typed from "@/components/Typed";
import Postbox from "@/components/Postbox";
import { usePosting } from "@/components/Posting";
import { LINKS, PREVIEW } from "@/lib/links";

const ENDPOINT =
  process.env.NEXT_PUBLIC_ENQUIRY_URL ??
  "https://jrbsnwbtlmacrakzwfmp.supabase.co/functions/v1/aiss-enquiry";

type State = "idle" | "sending" | "sent" | "error";

/** A typewritten letter. Once it has really been sent, it folds itself up and posts itself. */
export default function LetterForm() {
  const id = useId();
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const slot = useRef<SVGRectElement>(null);
  const opened = useRef(Date.now());
  const letter = useRef<HTMLFormElement>(null);
  const reply = useRef<HTMLDivElement>(null);
  const posting = usePosting(slot, () => setState("sent"));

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
    posting.post(form);
  }

  useEffect(() => {
    if (state === "sent") reply.current?.focus({ preventScroll: true });
  }, [state]);

  let body: React.ReactNode;
  if (state === "sent") {
    body = (
      <div className="post reply" ref={reply} tabIndex={-1} role="status" style={{ outline: "none", minHeight: posting.height || undefined }}>
        <p className="reply-text">
          <Typed text={`It's done${name ? `, ${name}` : ""}. We'll be in touch by morning.`} run={1} ms={34} />
        </p>
        <button
          type="button"
          className="again"
          onClick={() => {
            opened.current = Date.now();
            posting.reset();
            setState("idle");
          }}
        >
          Write another
        </button>
      </div>
    );
  }

  else if (posting.view) body = posting.view;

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
      <Postbox slot={slot} gulp={posting.posting} full={state === "sent"} />
    </div>
  );
}
