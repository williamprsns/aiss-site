"use client";

import { useEffect, useRef, useState } from "react";
import { GOALS, askFromGoals, setStory, useStory } from "@/lib/story";

const ENDPOINT =
  process.env.NEXT_PUBLIC_ENQUIRY_URL ??
  "https://jrbsnwbtlmacrakzwfmp.supabase.co/functions/v1/aiss-enquiry";

type State = "idle" | "sending" | "sent" | "error";

/** One sentence to fill in. Four blanks, one button. */
export default function EnquiryForm() {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");
  const opened = useRef(Date.now());
  // What they picked in "What would you spend them on?" starts the sentence for them,
  // until they type their own.
  const { goals } = useStory();
  const [ask, setAsk] = useState("");
  const typed = useRef(false);
  const askRef = useRef<HTMLTextAreaElement>(null);
  // The blank grows downwards as the sentence gets longer, like handwriting on a line.
  useEffect(() => {
    const el = askRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [ask]);
  useEffect(() => {
    if (!typed.current) setAsk(askFromGoals(goals));
  }, [goals]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setState("sending");
    setError("");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...data, elapsed: Date.now() - opened.current }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "We couldn't send that just now.");
      }
      setState("sent");
      form.reset();
      setAsk("");
      typed.current = false;
    } catch (err) {
      setState("error");
      setError(
        err instanceof Error && err.message !== "Failed to fetch"
          ? err.message
          : "We couldn't send that just now. Try again in a minute.",
      );
    }
  }

  if (state === "sent") {
    return (
      <div className="enquiry-sent" role="status">
        <i className="dia dia-lg" />
        <p className="enquiry-sent-title">Done.</p>
        <p>We&rsquo;ll reply within a working day.</p>
      </div>
    );
  }

  return (
    <form className="enquiry" onSubmit={onSubmit} noValidate={false}>
      <div className="goal-chips" role="group" aria-label="What you'd spend the time on">
        <span className="goal-chips-label">Spend the time on</span>
        {GOALS.map((g) => {
          const on = goals.includes(g.id);
          return (
            <button
              key={g.id}
              type="button"
              aria-pressed={on}
              className={`goal-chip${on ? " on" : ""}`}
              onClick={() => setStory({ goals: on ? goals.filter((x) => x !== g.id) : [...goals, g.id] })}
            >
              <i className="dia" /> {g.label}
            </button>
          );
        })}
      </div>
      <p className="enquiry-sentence">
        <span>I&rsquo;m</span>
        <label className="blank">
          <span className="sr-only">Your name</span>
          <input name="name" required autoComplete="name" placeholder="your name" maxLength={80} />
        </label>
        <span>from</span>
        <label className="blank">
          <span className="sr-only">Company</span>
          <input name="company" autoComplete="organization" placeholder="company" maxLength={120} />
        </label>
        <span>and I&rsquo;d like you to</span>
        <label className="blank blank-wide">
          <span className="sr-only">What you&rsquo;d like done</span>
          <textarea
            name="ask"
            required
            rows={1}
            placeholder="take invoice chasing off our hands"
            maxLength={280}
            value={ask}
            ref={askRef}
            onChange={(e) => {
              typed.current = true;
              setAsk(e.target.value);
            }}
          />
          
        </label>
        <span>Reply to</span>
        <label className="blank">
          <span className="sr-only">Email</span>
          <input name="email" type="email" required autoComplete="email" placeholder="you@company.com" maxLength={160} />
          <span aria-hidden="true">.</span>
        </label>
      </p>

      {/* Left empty by people; bots tend to fill it. */}
      <label className="hp" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <div className="enquiry-row">
        <button type="submit" className="button" disabled={state === "sending"}>
          {state === "sending" ? (
            <>
              <i className="dia dia-spin" /> Sending
            </>
          ) : (
            "Send"
          )}
        </button>
        {state === "error" && (
          <p className="enquiry-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <p className="enquiry-privacy">We only use what you send here to reply to you.</p>
    </form>
  );
}
