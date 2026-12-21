"use client";

import { useEffect, useRef, useState } from "react";

/** One digit slot. When its value changes it rolls up, like a meter wheel. */
export default function Wheel({ ch }: { ch: string }) {
  const prev = useRef(ch);
  const [roll, setRoll] = useState<{ from: string; key: number } | null>(null);

  useEffect(() => {
    if (prev.current !== ch) {
      setRoll({ from: prev.current, key: Date.now() });
      prev.current = ch;
    }
  }, [ch]);

  if (!/\d/.test(ch)) return <span className="wheel-sep">{ch}</span>;

  return (
    <span className="wheel" aria-hidden="true">
      {roll ? (
        <span key={roll.key} className="wheel-track rolling">
          <span>{roll.from}</span>
          <span>{ch}</span>
        </span>
      ) : (
        <span className="wheel-track">
          <span>{ch}</span>
        </span>
      )}
    </span>
  );
}

