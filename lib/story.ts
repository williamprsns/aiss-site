"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's own numbers, shared by every part of the story: the year in hours,
 * the damage, the "in that time" cards, the goal chooser and the enquiry form.
 */

export const WEEKS_PER_YEAR = 46; // 52 less holidays and bank holidays
export const HOURS_PER_WEEK = 37.5;
export const HOURS_PER_YEAR = WEEKS_PER_YEAR * HOURS_PER_WEEK; // 1,725

// National Living Wage, 21 and over, from April 2026 (gov.uk). Update each April.
export const UK_MINIMUM_WAGE = 12.71;

export type Goal = "win" | "customers" | "home" | "build";

export const GOALS: { id: Goal; label: string; phrase: string }[] = [
  { id: "win", label: "Win more work", phrase: "win more work" },
  { id: "customers", label: "Look after customers", phrase: "look after our customers properly" },
  { id: "home", label: "Go home on time", phrase: "go home on time" },
  { id: "build", label: "Build the next thing", phrase: "build the next thing" },
];

export type Story = { team: number; hoursEach: number; rate: number; goals: Goal[] };

export const LIMITS = {
  team: { min: 1, max: 100000 },
  hoursEach: { min: 1, max: 999 },
  rate: { min: 1, max: 9999 },
};

let state: Story = { team: 10, hoursEach: 6, rate: 28, goals: [] };
const listeners = new Set<() => void>();

export function setStory(patch: Partial<Story>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStory() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  );
}

/** Hours a year the whole team spends on repeat work, and what those hours cost. */
export function totals(s: Story) {
  const hours = s.team * s.hoursEach * WEEKS_PER_YEAR;
  return { hours, cost: hours * s.rate };
}

export function askFromGoals(goals: Goal[]) {
  const phrases = GOALS.filter((g) => goals.includes(g.id)).map((g) => g.phrase);
  if (!phrases.length) return "";
  const list =
    phrases.length === 1 ? phrases[0] : `${phrases.slice(0, -1).join(", ")} and ${phrases[phrases.length - 1]}`;
  return `take the repeat work off us so we can ${list}`;
}
