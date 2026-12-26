"use client";

import { useState } from "react";
import Typed from "@/components/Typed";

/** Tucked in the footer for anyone who has wondered. */
export default function SayIt() {
  const [run, setRun] = useState(0);
  return (
    <span className="say-it">
      {run ? (
        <span role="status">
          <Typed text={'"Ace". We\'ll answer to "ayss". There is a third way, and we\'d rather you didn\'t.'} run={run} />
        </span>
      ) : (
        <button type="button" onClick={() => setRun(1)}>
          How do you say it?
        </button>
      )}
    </span>
  );
}
