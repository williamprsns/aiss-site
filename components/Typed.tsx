"use client";

import { useEffect, useState } from "react";

/** Types its text out, letter by letter. Change `run` to type it again. */
export default function Typed({ text, run, ms = 22 }: { text: string; run: number; ms?: number }) {
  const [n, setN] = useState(text.length);
  useEffect(() => {
    if (!run || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setN(text.length);
      return;
    }
    let i = 0;
    setN(0);
    const id = window.setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) window.clearInterval(id);
    }, ms);
    return () => window.clearInterval(id);
  }, [run, text, ms]);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, n)}
        {n < text.length && <span className="ibeam" />}
      </span>
    </>
  );
}
