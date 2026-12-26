"use client";

import { useEffect, useState } from "react";
import CountUp from "@/components/CountUp";
import Typed from "@/components/Typed";
import { PREVIEW } from "@/lib/links";
import { useSeen } from "@/lib/useTween";

// Clients stay anonymous: no names, logos, hire prices or guests' faces in any picture.
// Pictures live in public/work, outside this public repo until each client agrees.
const PIECES = [
  { img: "planner", fit: true, who: "An events company", value: 1200, suffix: " m²", line: "drawn, checked and priced on one screen", alt: "A plan of four joined tents on a measured grid" },
  { img: "library", at: "0 100%", who: "The same company", value: 2017, suffix: " photos", line: "and the right one in two clicks", alt: "A photo library filtered to one colour of tent" },
  { img: "designer", at: "0 0", who: "A Christmas tree shop", value: 45, suffix: " hours", line: "back each December. The form does the quoting", alt: "A nine foot tree in red and gold beside its live price" },
  { img: "agency", at: "50% 22%", who: "A PR agency", value: 1, suffix: " day", line: "from first draft to full site, in English and Chinese", alt: "A performer in red and green opera costume on a deep red page" },
];

function Piece({ p }: { p: (typeof PIECES)[number] }) {
  const [ref, seen] = useSeen<HTMLLIElement>(0.5);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (seen) setRun((n) => n + 1);
  }, [seen]);
  return (
    <li ref={ref} className="piece" onPointerEnter={(e) => e.pointerType === "mouse" && setRun((n) => n + 1)}>
      <div className={`shot${p.fit ? " fit" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${PREVIEW ? "" : "/"}work/${p.img}.webp`} alt={p.alt} style={{ objectPosition: p.at }} />
      </div>
      <p className="piece-who">{p.who}</p>
      <p className="piece-fig">
        <CountUp value={p.value} suffix={p.suffix} />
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
        <Piece key={p.img} p={p} />
      ))}
    </ul>
  );
}
