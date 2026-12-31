"use client";

import { useEffect, useRef, useState } from "react";
import CallForm from "@/components/CallForm";
import LetterForm from "@/components/LetterForm";

/** Two ways to ask: write a letter, or pick a time for a free call. /contact/#call opens the call. */
export default function AskDesk() {
  const [call, setCall] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (new URLSearchParams(location.hash.slice(1)).has("call")) setCall(true);
  }, []);

  return (
    <div ref={top}>
      <div className="ask-ways" role="group" aria-label="How would you like to ask?">
        <button type="button" aria-pressed={!call} onClick={() => setCall(false)}>
          Write to us
        </button>
        <button type="button" aria-pressed={call} onClick={() => setCall(true)}>
          Book a free 20-minute call
        </button>
      </div>
      {/* The letter stays put while hidden, so nothing they've written is lost. */}
      <div hidden={call}>
        <LetterForm />
      </div>
      {call && <CallForm onTop={() => top.current?.scrollIntoView({ block: "start" })} />}
    </div>
  );
}
