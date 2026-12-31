"use client";

import { useEffect, useRef, useState } from "react";
import CallForm from "@/components/CallForm";
import LetterForm from "@/components/LetterForm";
import { useSeen } from "@/lib/useTween";

/** Two ways to ask. The call comes first, with its free times already showing; the letter is one press away. /contact/#ask=words opens the letter. */
export default function AskDesk() {
  const [call, setCall] = useState(true);
  const top = useRef<HTMLDivElement>(null);
  const [near, seen] = useSeen<HTMLDivElement>(0.05); // the diary is only opened for people who get this far

  useEffect(() => {
    if (new URLSearchParams(location.hash.slice(1)).has("ask")) setCall(false);
    const write = () => setCall(false);
    window.addEventListener("aiss:ask", write);
    return () => window.removeEventListener("aiss:ask", write);
  }, []);

  return (
    <div ref={top}>
      <p className="section-lede">
        {call
          ? "Twenty minutes, free. Tell us what eats up your week, and we'll tell you what we'd take off you first."
          : "Tell us what you'd like done. You'll hear back by morning."}
      </p>
      <div className="ask-ways" role="group" aria-label="How would you like to ask?" ref={near}>
        <button type="button" aria-pressed={call} onClick={() => setCall(true)}>
          Book a free 20-minute call
        </button>
        <button type="button" aria-pressed={!call} onClick={() => setCall(false)}>
          Write to us
        </button>
      </div>
      {/* The letter stays put while hidden, so nothing they've written is lost. */}
      <div hidden={call}>
        <LetterForm />
      </div>
      {call && seen && <CallForm onTop={() => top.current?.scrollIntoView({ block: "start" })} />}
    </div>
  );
}
