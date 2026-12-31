"use client";

import { useSeen } from "@/lib/useTween";

// Examples of what an audit listens for: work done twice, money spent twice, and work that slips away.
// They're made up, and the caption says so. Never swap in a real client's words without their written yes.
const HEARD = [
  { said: "I just copy it across.", note: "Three people type it in" },
  { said: "I think we still pay for that.", note: "Two subscriptions, one job" },
  { said: "They’ll ring if they’re keen.", note: "Quote sent, nobody chased it" },
  { said: "Only Dave knows how the rota works.", note: "Dave is in Tenerife" },
];

/** What people say in passing, and what we hear. */
export default function AuditNotes() {
  const [ref, seen] = useSeen<HTMLElement>(0.4);
  return (
    <figure ref={ref} className={`nb${seen ? " seen" : ""}`}>
      <ul>
        {HEARD.map((h, i) => (
          <li key={h.said} style={{ ["--i" as string]: i }}>
            <q>{h.said}</q>
            <span>
              <i className="dia" />
              {h.note}
            </span>
          </li>
        ))}
      </ul>
      <figcaption>The sort of thing we hear.</figcaption>
    </figure>
  );
}
