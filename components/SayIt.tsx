"use client";

import { useEffect, useState } from "react";

/** Tucked in the footer: how to say the name, and a button that says it. */
export default function SayIt() {
  const [can, setCan] = useState(false);
  useEffect(() => setCan("speechSynthesis" in window), []);
  const say = () => {
    const word = new SpeechSynthesisUtterance("Ace.");
    word.lang = "en-GB";
    word.rate = 0.9;
    const voice = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-") === "en-GB");
    if (voice) word.voice = voice;
    speechSynthesis.cancel();
    speechSynthesis.speak(word);
  };
  return (
    <span className="say-it">
      It&rsquo;s pronounced ace. Not A-I-S-S.{" "}
      {can && (
        <button type="button" onClick={say} aria-label="Hear how AISS is said">
          Hear it
        </button>
      )}
    </span>
  );
}
