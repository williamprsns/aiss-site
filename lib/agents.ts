"use client";

import { useEffect, useState } from "react";

// The count on AISS Team's Agents board, read live. The function behind it gives out this one number and nothing else;
// the key is the public kind, made to be seen. If it can't be reached, the last known count stands.
const LAST_KNOWN = 450;
const URL = "https://jrbsnwbtlmacrakzwfmp.supabase.co/rest/v1/rpc/site_agent_count";
const KEY = "sb_publishable_boNnfrTsZDFmnuqO8KY-Iw_UaEkP1zp";

export function useAgentCount() {
  const [n, setN] = useState(LAST_KNOWN);
  useEffect(() => {
    const stop = new AbortController();
    fetch(URL, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: "{}", signal: stop.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => {
        if (Number.isInteger(v) && v > 0 && v < 100000) setN(v);
      })
      .catch(() => {});
    return () => stop.abort();
  }, []);
  return n;
}
