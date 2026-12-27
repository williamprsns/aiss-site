"use client";

import { useState } from "react";
import Typed from "@/components/Typed";

// Every answer has to be true today. If how we work changes, change it here.
const ASKS = [
  { ask: "Will it replace my people?", reply: "That's not the idea. It takes the copying and pasting. They keep the thinking, and get most of a Friday back." },
  { ask: "We're not technical. At all.", reply: "Good. Tell us what annoys you, in your own words. The rest is our problem." },
  { ask: "What will it cost?", reply: "It depends what you hand over. We time each job first, then price it, so you'll see the number before we build anything." },
  { ask: "What if it gets something wrong?", reply: "It asks before anything important goes out. If something still slips through, message us and a person fixes it." },
  { ask: "Is our data safe?", reply: "It's encrypted, it's yours, and nobody trains an AI on it. A specialist tries to break in, so that nobody else can." },
  { ask: "What if a better AI comes out?", reply: "One probably will this month. We test it, and if it beats yours, we swap it in." },
  { ask: "And if we leave?", reply: "Take it with you. The build and the data can be yours, and we'd rather they were." },
];

/** The questions people are too polite to ask, answered like a message. */
export default function Questions() {
  const [asked, setAsked] = useState(0);
  const [run, setRun] = useState(0);
  return (
    <div className="asks">
      <div className="chat" aria-live="polite">
        <p className="chat-you" key={`y${run}`}>{ASKS[asked].ask}</p>
        <p className="chat-us"><Typed key={run} text={ASKS[asked].reply} run={run} ms={12} /></p>
      </div>
      <div className="chat-asks">
        {ASKS.map((a, i) =>
          i === asked ? null : (
            <button type="button" key={a.ask} onClick={() => { setAsked(i); setRun((r) => r + 1); }}>
              {a.ask}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
