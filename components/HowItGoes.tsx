"use client";

import { useState } from "react";
import Typed from "@/components/Typed";

type Job = { id: string; say: string; made: string };

const JOBS: Job[] = [
  { id: "chase", say: "chase late invoices", made: "invoice chaser" },
  { id: "copy", say: "copy orders into the spreadsheet", made: "order copier" },
  { id: "reply", say: "answer the same five emails", made: "reply drafter" },
  { id: "report", say: "put Monday's report together", made: "Monday maker" },
];

const ASKS = [
  { ask: "Can it text them as well?", reply: "It does now." },
  { ask: "A better AI just came out.", reply: "We test frontier AI, the newest models, as it lands. When one beats yours, we swap it in." },
  { ask: "What if we leave?", reply: "Take it with you. The build and the data can be yours, and we'd rather they were." },
];

const list = (words: string[]) => (words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}` : (words[0] ?? ""));

/** Audit, build, partnership, as one thing you can play with: tick a job and it turns into a machine on the shelf. */
export default function HowItGoes() {
  const [picked, setPicked] = useState<string[]>(["chase"]);
  const [kettle, setKettle] = useState(0);
  const [home, setHome] = useState<"ours" | "yours">("ours");
  const [asked, setAsked] = useState(0);
  const [run, setRun] = useState(0);
  const jobs = JOBS.filter((j) => picked.includes(j.id));

  const askUs = () => {
    window.dispatchEvent(new CustomEvent("aiss:ask", { detail: list(jobs.map((j) => j.say)) }));
    const el = document.getElementById("contact");
    el?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <ol className="how">
      <li>
        <h3><i className="dia" />Audit</h3>
        <p className="how-line">We time the jobs that repeat and price each one. Tick the ones you&rsquo;d hand over.</p>
        <div className="how-stage">
          <fieldset className="clip">
            <legend className="sr-only">Jobs you&rsquo;d hand over</legend>
            <span className="clip-top" aria-hidden="true" />
            {JOBS.map((j) => (
              <label key={j.id}>
                <input type="checkbox" checked={picked.includes(j.id)} onChange={() => setPicked((p) => (p.includes(j.id) ? p.filter((x) => x !== j.id) : [...p, j.id]))} />
                <Box />
                {j.say}
              </label>
            ))}
            <label className={kettle ? "clip-no" : undefined} key={`k${kettle}`}>
              <input type="checkbox" checked={false} onChange={() => setKettle((k) => k + 1)} />
              <Box />
              make the tea
            </label>
            <span className="clip-note" role="status">{kettle > 0 && "hands off the kettle"}</span>
          </fieldset>
        </div>
      </li>

      <li>
        <h3><i className="dia" />Build</h3>
        <p className="how-line">We build what takes them over, then plug it in wherever you want it.</p>
        <div className="how-stage">
          <div className="shelf">
            <div className="shelf-row" key={home}>
              {jobs.map((j) => (
                <Machine key={j.id} name={j.made} />
              ))}
              {!jobs.length && <p className="shelf-none">Nothing ticked. Lovely and quiet.</p>}
            </div>
            <div className="shelf-plank"><span>{home === "ours" ? "our servers" : "your servers"}</span></div>
          </div>
          <button type="button" role="switch" aria-checked={home === "yours"} aria-label="Run it on your own servers" className="where" onClick={() => setHome((h) => (h === "ours" ? "yours" : "ours"))}>
            <span className={home === "ours" ? "on" : undefined}>We host it</span>
            <span className="where-knob" aria-hidden="true"><i /></span>
            <span className={home === "yours" ? "on" : undefined}>You do</span>
          </button>
        </div>
      </li>

      <li>
        <h3><i className="dia" />Partnership</h3>
        <p className="how-line">You message us. It gets done.</p>
        <div className="how-stage">
          <div className="chat" aria-live="polite">
            <p className="chat-you" key={`y${run}`}>{ASKS[asked].ask}</p>
            <p className="chat-us"><Typed key={run} text={ASKS[asked].reply} run={run} ms={16} /></p>
          </div>
          <div className="chat-asks">
            {ASKS.map((a, i) => (
              <button type="button" key={a.ask} aria-pressed={i === asked} onClick={() => { setAsked(i); setRun((r) => r + 1); }}>
                {a.ask}
              </button>
            ))}
          </div>
        </div>
      </li>

      <li className="how-end">
        <button type="button" className="button" onClick={askUs}>
          {jobs.length ? `Ask us to take ${jobs.length === 1 ? "it" : jobs.length === 2 ? "both" : `all ${["", "", "", "three", "four"][jobs.length]}`}` : "Ask us something else"}
        </button>
        <p>Security runs underneath all of it, checked by a specialist.</p>
      </li>
    </ol>
  );
}

function Box() {
  return (
    <svg viewBox="0 0 26 26" aria-hidden="true">
      <path d="M4 5.500q8-1.5 17-.5 1 8 .3 16.5-9 1-17 .2Q3 13 4 5.500Z" fill="none" stroke="#8b8577" strokeWidth="1.8" />
      <path className="tick" d="M7 13.500l5 6L24 2" pathLength={1} fill="none" stroke="#1f6b4f" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A little kitchen appliance with one job. The light means it's on. */
function Machine({ name }: { name: string }) {
  return (
    <div className="machine">
      <svg viewBox="0 0 120 96" aria-hidden="true">
        <g className="machine-out"><rect x="38" y="4" width="44" height="34" rx="2" fill="#f4efe6" /><path d="M45 13h30M45 20h30M45 27h18" stroke="#a9a08e" strokeWidth="2.5" /></g>
        <path d="M14 34q0-14 14-14h64q14 0 14 14v44q0 8-8 8H22q-8 0-8-8Z" fill="#2a4163" />
        <path d="M14 34q0-14 14-14h64q14 0 14 14v3H14Z" fill="#3b5780" />
        <rect x="32" y="25" width="56" height="5" rx="2.5" fill="#0d1828" />
        <circle cx="93" cy="74" r="4" className="machine-on" />
        <path d="M106 48h7v9h-7" fill="#5fbf95" />
        <path d="M26 86v6h12v-6M82 86v6h12v-6" fill="#51709b" />
      </svg>
      <span>{name}</span>
    </div>
  );
}
