"use client";

import { useEffect, useState } from "react";

// The count on AISS Team's Agents board, read live. The function behind it gives out this one number and nothing else;
// the key is the public kind, made to be seen. If it can't be reached, the last known count stands.
const LAST_KNOWN = 452;
const URL = "https://jrbsnwbtlmacrakzwfmp.supabase.co/rest/v1/rpc/site_agent_count";
const KEY = "sb_publishable_boNnfrTsZDFmnuqO8KY-Iw_UaEkP1zp";

// One number for the whole page, so the film and the agents section always agree. Asked for again every minute.
let latest = LAST_KNOWN;
let timer = 0;
const readers = new Set<(n: number) => void>();

const ask = () => {
  if (document.hidden) return;
  fetch(URL, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: "{}" })
    .then((r) => (r.ok ? r.json() : null))
    .then((v) => {
      if (!Number.isInteger(v) || v <= 0 || v >= 100000) return;
      latest = v;
      readers.forEach((tell) => tell(v));
    })
    .catch(() => {});
};

export function useAgentCount() {
  const [n, setN] = useState(LAST_KNOWN);
  useEffect(() => {
    setN(latest);
    readers.add(setN);
    if (readers.size === 1) {
      ask();
      timer = window.setInterval(ask, 60000);
    }
    return () => {
      readers.delete(setN);
      if (!readers.size) window.clearInterval(timer);
    };
  }, []);
  return n;
}
