"use client";

import { useEffect, useState } from "react";
import CountUp from "@/components/CountUp";
import Typed from "@/components/Typed";
import { PREVIEW } from "@/lib/links";
import { useSeen } from "@/lib/useTween";

// Clients stay anonymous: no names, logos, hire prices or guests' faces in any picture.
// Pictures live in public/work, outside this public repo until each client agrees.
const src = (img: string) => `${PREVIEW ? "" : "/"}work/${img}.webp`;

const SITES = [
  { img: "site-events", alt: "An events company's website" },
  { img: "site-agency", alt: "A PR agency's website" },
  { img: "site-trees", alt: "A Christmas tree shop's website" },
  { img: "site-gardens", alt: "A garden guide's website" },
  { img: "site-invest", alt: "An investment company's website" },
  { img: "site-whiskey", alt: "A whiskey maker's website" },
  { img: "site-foundation", alt: "A charitable foundation's website" },
];

const PIECES = [
  { img: "", who: "Websites for shops, agencies, investors and a whiskey maker", prefix: "£", value: 20650, suffix: " a year", line: "off what they cost our clients to run. The latest took a day to build", alt: "" },
  { img: "planner", who: "An events company", value: 1100, suffix: " hours", line: "back a year. One app runs its sales and operations", alt: "A tent layout drawn to scale inside the app" },
  { img: "designer", who: "A Christmas tree shop", value: 45, suffix: " hours", line: "back each December. The form does the quoting", alt: "A nine foot tree in red and gold beside its live price" },
];

function Piece({ p }: { p: (typeof PIECES)[number] }) {
  const [ref, seen] = useSeen<HTMLLIElement>(0.5);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (seen) setRun((n) => n + 1);
  }, [seen]);
  return (
    <li ref={ref} className={`piece${p.img ? "" : " wide"}`} onPointerEnter={(e) => e.pointerType === "mouse" && setRun((n) => n + 1)}>
      {p.img ? (
        <div className="shot">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src(p.img)} alt={p.alt} />
        </div>
      ) : (
        <div className="sites">
          {SITES.map((x) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={x.img} src={src(x.img)} alt={x.alt} />
          ))}
        </div>
      )}
      <p className="piece-who">{p.who}</p>
      <p className="piece-fig">
        <CountUp value={p.value} prefix={p.prefix} suffix={p.suffix} />
      </p>
      <p className="typed">
        <Typed text={p.line} run={run} />
      </p>
    </li>
  );
}

export default function WorkTiles() {
  return (
    <ul className="work">
      {PIECES.map((p) => (
        <Piece key={p.who} p={p} />
      ))}
    </ul>
  );
}
