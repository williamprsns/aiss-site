"use client";

import { useEffect, useState } from "react";

// Figures from AISS Team, read live: how many agents, the words they work from, and the systems we're connected to.
// The function behind it gives out these numbers and nothing else; the key is the public kind, made to be seen.
// If it can't be reached, the last known figures stand. How they're measured: tools/figures.py.
export type Figures = { agents: number; words: number; systems: number };
const LAST_KNOWN: Figures = { agents: 452, words: 1_550_000, systems: 22 };
const URL = "https://jrbsnwbtlmacrakzwfmp.supabase.co/rest/v1/rpc/site_figures";
const KEY = "sb_publishable_boNnfrTsZDFmnuqO8KY-Iw_UaEkP1zp";

// One set for the whole page, so the film and the agents section always agree. Asked for again every minute.
let latest = LAST_KNOWN;
let timer = 0;
const readers = new Set<(f: Figures) => void>();
const sane = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) > 0 && (v as number) < max;

const ask = () => {
  if (document.hidden) return;
  fetch(URL, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: "{}" })
    .then((r) => (r.ok ? r.json() : null))
    .then((v) => {
      if (!v || !sane(v.agents, 1e5) || !sane(v.words, 1e9) || !sane(v.systems, 1e4)) return;
      if (v.agents === latest.agents && v.words === latest.words && v.systems === latest.systems) return;
      latest = { agents: v.agents, words: v.words, systems: v.systems };
      readers.forEach((tell) => tell(latest));
    })
    .catch(() => {});
};

export function useFigures() {
  const [f, setF] = useState(LAST_KNOWN);
  useEffect(() => {
    setF(latest);
    readers.add(setF);
    if (readers.size === 1) {
      ask();
      timer = window.setInterval(ask, 60000);
    }
    return () => {
      readers.delete(setF);
      if (!readers.size) window.clearInterval(timer);
    };
  }, []);
  return f;
}

export const useAgentCount = () => useFigures().agents;
