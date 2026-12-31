"use client";

import { useSeen } from "@/lib/useTween";

// Examples of what an audit listens for: work done twice, money spent twice, and work that slips away.
// They're made up, and the sheet says so. Never swap in a real client's words without their written yes.
const HEARD = [
  { said: "I just copy it across.", note: "typed in by three people" },
  { said: "I think we still pay for that.", note: "two subscriptions, one job" },
  { said: "They’ll ring if they’re keen.", note: "quote sent, nobody chased it" },
];

/** A page from the audit: what people say in passing, and what gets written beside it. */
export default function AuditNotes() {
  const [ref, seen] = useSeen<HTMLElement>(0.4);
  return (
    <figure ref={ref} className={`nb${seen ? " seen" : ""}`}>
      <figcaption>
        <i className="dia" /> Audit notes, for example
      </figcaption>
      <ul>
        {HEARD.map((h, i) => (
          <li key={h.said} style={{ ["--i" as string]: i }}>
            <q>{h.said}</q>
            <span className="nb-hand">{h.note}</span>
          </li>
        ))}
      </ul>
      <p className="nb-hand nb-last">Only Dave knows how the rota works. Dave is in Tenerife.</p>
    </figure>
  );
}
