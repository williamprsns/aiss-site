import { useId, type RefObject } from "react";

type Props = { slot: RefObject<SVGRectElement | null>; gulp: boolean; full: boolean; thanks?: [string, string] };

/** Where the letters go. It swallows, looks pleased, and changes its sign. */
export default function Postbox({ slot, gulp, full, thanks = ["Thank you", "got it"] }: Props) {
  // The page can hold two postboxes, one hidden, so each needs its own paint.
  const paint = `pb${useId().replace(/[^a-z0-9]/gi, "")}`;
  return (
    <svg className={`postbox${gulp ? " gulp" : ""}${full ? " full" : ""}`} viewBox="0 0 220 400" role="img" aria-label={full ? `A postbox. Its sign reads: ${thanks.join(", ")}.` : "A postbox. Its sign reads: next collection, by morning."}>
      <defs>
        <linearGradient id={paint} x1="0" x2="1">
          <stop offset="0" stopColor="#14263f" />
          <stop offset=".28" stopColor="#41618a" />
          <stop offset=".6" stopColor="#26405f" />
          <stop offset="1" stopColor="#0d1a2c" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="388" rx="92" ry="9" fill="#050b14" opacity=".5" />
      <g className="pb-body">
        <path d="M34 92 H186 V372 H34Z" fill={`url(#${paint})`} />
        <path d="M26 368 H194 V386 H26Z" fill={`url(#${paint})`} />
        <g className="pb-cap">
          <path d="M28 84 Q34 34 110 28 Q186 34 192 84Z" fill={`url(#${paint})`} />
          <path d="M20 82 H200 V98 H20Z" fill={`url(#${paint})`} />
          <path d="M22 84 H198" stroke="#7f9dc2" strokeWidth="1.5" opacity=".6" />
        </g>
        <rect ref={slot} x="58" y="126" width="104" height="15" rx="4" fill="#040a13" />
        <path className="pb-lip" d="M52 121 H168 V130 H52Z" fill="#54759f" />
        <rect x="60" y="164" width="100" height="76" rx="4" fill="#fffaf0" />
        <text className="pb-small" x="110" y="187">{full ? thanks[0] : "Next collection"}</text>
        <text className="pb-hand" x="110" y="218">{full ? thanks[1] : "by morning"}</text>
        <path d="M110 268 L132 295 L110 322 L88 295Z" fill="#5fbf95" />
      </g>
    </svg>
  );
}
