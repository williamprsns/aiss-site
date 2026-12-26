"use client";

import { useState } from "react";
import { PREVIEW, SANDBOX, TEAM_DEMO } from "@/lib/links";

// Real screens from AISS Team's demo, on made-up data. Each name opens that page of the demo.
const PAGES = [
  { img: "real-emails", name: "Every inbox, one place", line: "Gmail and Outlook together, filed to the right client.", href: TEAM_DEMO("/emails") },
  { img: "real-vault", name: "Logins vault", line: "Passwords and keys, with who can see what.", href: TEAM_DEMO("/vault") },
  { img: "real-finances", name: "Finances", line: "Invoices, paid and owed, ready for Xero.", href: TEAM_DEMO("/finances") },
  { img: "real-pipeline", name: "Sales pipeline", line: "Every deal from first call to retainer.", href: TEAM_DEMO("/pipeline") },
];

export default function RealThing() {
  const [at, setAt] = useState(0);
  return (
    <div className="real">
      <div className="real-doors">
        <a href={TEAM_DEMO("/")} className="button">
          Open the real one
        </a>
        <a href={SANDBOX} className="ghost">
          See every demo
        </a>
      </div>
      <a href={PAGES[at].href} className="real-frame" aria-label={`Open the live demo at ${PAGES[at].name}`}>
        {PAGES.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.img} src={`${PREVIEW ? "" : "/"}work/${p.img}.webp`} alt="" className={i === at ? "on" : ""} />
        ))}
      </a>
      <ul className="real-pages">
        {PAGES.map((p, i) => (
          <li key={p.img}>
            <a href={p.href} className={i === at ? "on" : ""} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)}>
              <i className="dia" />
              <strong>{p.name}</strong>
              <span>{p.line}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
