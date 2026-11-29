// Shared types and helpers for the policy explorer. Safe to import on the client.
import type { SegmentId, Verdict } from "./types";

export type EventStatus = "active" | "upcoming" | "announced" | "proposed" | "suspended" | "expired" | "repealed";
export type Effect = "positive" | "negative" | "mixed";
export type Scope = "utility" | "ci" | "both";

export interface ExplorerEvent {
  date: string;
  precision: "day" | "month" | "year";
  kind: string;
  effect: Effect;
  status: EventStatus;
  title: string;
  detail?: string;
  expected?: string;
  scope: Scope;
  sources: { publisher: string; title: string; url: string; language?: string }[];
}

export interface ExplorerMarket {
  iso2: string;
  name: string;
  region?: string;
  utility: Verdict;
  ci: Verdict;
  direction: Record<SegmentId, "improving" | "stable" | "worsening" | undefined>;
  activeFlags: number;
  /** In-force changes over the last 24 months. */
  momentum: { positive: number; negative: number; mixed: number };
  latest?: { date: string; precision: ExplorerEvent["precision"]; title: string };
  events: ExplorerEvent[];
}

export const STATUS_LABEL: Record<EventStatus, string> = {
  active: "Active",
  upcoming: "Upcoming",
  announced: "Announced",
  proposed: "Proposed",
  suspended: "Suspended",
  expired: "Expired",
  repealed: "Repealed",
};

export const STATUS_HELP: Record<EventStatus, string> = {
  active: "Currently in effect",
  upcoming: "Officially adopted but not yet in effect",
  announced: "Publicly announced but not yet formally adopted",
  proposed: "Under development or consultation",
  suspended: "Temporarily inactive",
  expired: "Reached the end of its validity",
  repealed: "Formally revoked or withdrawn",
};

/** Statuses that no longer apply. */
export const ENDED: EventStatus[] = ["suspended", "expired", "repealed"];

export const SCOPE_LABEL: Record<Scope, string> = { utility: "Utility-Scale", ci: "Commercial & Industrial", both: "Both" };

export const KIND_LABEL: Record<string, string> = {
  law: "Law",
  decree: "Decree",
  circular: "Circular",
  plan: "Plan or target",
  auction: "Auction",
  tariff: "Tariff",
  grid: "Grid",
  tax: "Tax",
  court: "Court ruling",
  other: "Measure",
};

/** Not yet in effect, or due to take effect after today: shown under Upcoming. */
export function isPipeline(e: Pick<ExplorerEvent, "status" | "expected" | "date">, today: string): boolean {
  if (ENDED.includes(e.status)) return false;
  return e.status !== "active" || (e.expected ?? "") > today || e.date > today;
}

/**
 * Momentum from the active changes of the last 24 months. Improving when positive changes outnumber
 * negative ones at least two to one, Worsening the other way round, otherwise Stable.
 */
export function momentumLabel(m: ExplorerMarket["momentum"]): { label: "Improving" | "Stable" | "Worsening"; net: number } {
  const net = m.positive - m.negative;
  if (net >= 1 && m.positive >= m.negative * 2) return { label: "Improving", net };
  if (net <= -1 && m.negative >= m.positive * 2) return { label: "Worsening", net };
  return { label: "Stable", net };
}
