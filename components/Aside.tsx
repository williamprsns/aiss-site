"use client";

import { useEffect, useState } from "react";
import Typed from "@/components/Typed";
import { UK_MINIMUM_WAGE, type Story } from "@/lib/story";

const n = (x: number) => x.toLocaleString("en-GB");

/** What we'd say if we were sitting next to you when you typed that. */
const REMARKS = {
  team: ({ team }: Story) =>
    team >= 250
      ? `Congratulations, ${n(team)} is quite a team! Economists would warn you about diminishing marginal productivity. We'd call it room to improve.`
      : "",
  hoursEach: ({ hoursEach: h }: Story) =>
    h > 168
      ? `Wow! There aren't ${n(h)} hours in a week, not in this universe. You must have some remarkable employees.`
      : h === 168
        ? "Every hour of the week. Do let them sleep."
        : h >= 80
          ? `${h} hours each? They must really like spreadsheets.`
          : "",
  rate: ({ rate }: Story) =>
    rate < UK_MINIMUM_WAGE
      ? `£${rate} an hour? Not on our minimum wage. In the UK it's £${UK_MINIMUM_WAGE.toFixed(2)}.`
      : rate >= 150
        ? "Wow, expensive hours! All the more reason not to spend them on copy and paste."
        : "",
};

export default function Aside({ about, story }: { about: keyof typeof REMARKS; story: Story }) {
  const now = REMARKS[about](story);
  // Wait until they stop typing, so 200 doesn't trip the remarks for 2 and 20 on the way.
  const [said, setSaid] = useState({ text: "", key: 0 });
  useEffect(() => {
    const t = window.setTimeout(() => setSaid((s) => (s.text === now ? s : { text: now, key: s.key + 1 })), now ? 650 : 0);
    return () => window.clearTimeout(t);
  }, [now]);
  return (
    <div className="aside" role="status">
      {said.text && (
        <p>
          <Typed key={said.key} text={said.text} run={said.key} ms={16} />
        </p>
      )}
    </div>
  );
}
