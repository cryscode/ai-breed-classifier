import type { Species } from "./types";

/**
 * The three model classes that are wild canids, not domestic breeds. The model
 * can still output these; the UI handles them specially (no health card).
 */
export const WILD_CANID_LABELS = new Set(["dhole", "dingo", "african_hunting_dog"]);

export function isWildCanid(breed: string): boolean {
  return WILD_CANID_LABELS.has(breed);
}

/** Format a 0-1 confidence as a whole-percent string, e.g. 0.911 -> "91%". */
export function formatConfidence(value: number): string {
  return `${Math.round(value * 100)}%`;
}

/** Format a 0-1 confidence with one decimal, e.g. 0.9114 -> "91.1%". */
export function formatConfidencePrecise(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function speciesLabel(species: Species): string {
  return species === "dog" ? "Dog" : "Cat";
}

export function speciesEmoji(species: Species): string {
  return species === "dog" ? "🐶" : "🐱";
}

/** Human-friendly relative time, e.g. "2 hours ago". */
export function timeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  const units: [number, string][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.345, "week"],
    [12, "month"],
    [Number.POSITIVE_INFINITY, "year"],
  ];
  let value = seconds;
  let unit = "second";
  for (const [factor, name] of units) {
    if (Math.abs(value) < factor) {
      unit = name;
      break;
    }
    value = value / factor;
    unit = name;
  }
  const rounded = Math.floor(value);
  if (unit === "second" && rounded < 30) return "just now";
  return `${rounded} ${unit}${rounded === 1 ? "" : "s"} ago`;
}
