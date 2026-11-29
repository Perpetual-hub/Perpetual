// Shared types and helpers for the policy explorer. Safe to import on the client.
import type { SegmentId, Verdict } from "./types";

export type EventStatus = "in_force" | "announced" | "planned" | "consultation" | "draft" | "repealed";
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
  in_force: "In Force",
  announced: "Announced",
  planned: "Planned",
  consultation: "Under Consultation",
  draft: "Draft",
  repealed: "Repealed",
};

export const SCOPE_LABEL: Record<Scope, string> = { utility: "Utility-Scale", ci: "C&I", both: "Both" };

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

/** Not yet in force, or due to take effect after today: shown in the Pipeline. */
export function isPipeline(e: Pick<ExplorerEvent, "status" | "expected" | "date">, today: string): boolean {
  if (e.status === "repealed") return false;
  return e.status !== "in_force" || (e.expected ?? "") > today || e.date > today;
}

export function momentumLabel(m: ExplorerMarket["momentum"]): { label: "Positive" | "Negative" | "Mixed" | "Quiet"; net: number } {
  const net = m.positive - m.negative;
  if (m.positive + m.negative + m.mixed === 0) return { label: "Quiet", net };
  if (net >= 1 && m.positive >= m.negative * 2) return { label: "Positive", net };
  if (net <= -1 && m.negative >= m.positive * 2) return { label: "Negative", net };
  return { label: "Mixed", net };
}
