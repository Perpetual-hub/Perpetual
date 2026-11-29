import "server-only";
// Loads the Policy Review country files once at build time. Drafts show only outside production.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DATA_AS_OF } from "@/data/meta";
import { countryName } from "@/lib/format";
import type { VerdictCell, VerdictCells } from "./cells";
import { windowStart } from "@/lib/window";
import { countryReview, type CountryReview, type SegmentId } from "./types";
import { freshness, segmentVerdict } from "./verdict";

const DIR = join(process.cwd(), "content", "policy", "countries");
const showDrafts = process.env.VERCEL_ENV !== "production";

const reviews: CountryReview[] = readdirSync(DIR)
  .filter((f) => f.endsWith(".json"))
  .map((f) => countryReview.parse(JSON.parse(readFileSync(join(DIR, f), "utf8"))))
  .filter((c) => c.status === "reviewed" || (c.status === "draft" && showDrafts))
  // Same rolling five-year window as the deals. Scheduled future events are kept.
  .map((c) => ({
    ...c,
    events: c.events.filter((e) => e.date >= windowStart(new Date(DATA_AS_OF)) || (e.expected ?? "") > DATA_AS_OF),
  }));
const byIso = new Map(reviews.map((c) => [c.country, c]));

export function getReview(iso2: string): CountryReview | undefined {
  return byIso.get(iso2.toUpperCase());
}
export function getReviews(): CountryReview[] {
  return reviews;
}

export interface ReviewRow {
  iso2: string;
  name: string;
  status: CountryReview["status"];
  lastReviewed?: string;
  freshness?: ReturnType<typeof freshness>;
  basis?: string;
  segments: Record<SegmentId, VerdictCell & { override?: string }>;
  activeFlags: number;
}

export function reviewRow(c: CountryReview): ReviewRow {
  const fr = freshness(c.lastReviewed, DATA_AS_OF);
  const seg = (s: SegmentId) => {
    const v = segmentVerdict(c, s);
    return {
      verdict: v.verdict,
      override: v.override,
      direction: c.segments[s].direction.value,
      lastReviewed: c.lastReviewed,
      freshness: fr,
      redFlag: c.redFlags.some((f) => f.status === "active" && f.segments.includes(s)),
    };
  };
  return {
    iso2: c.country,
    name: countryName(c.country),
    status: c.status,
    lastReviewed: c.lastReviewed,
    freshness: fr,
    basis: c.basis,
    segments: { utility: seg("utility"), ci: seg("ci") },
    activeFlags: c.redFlags.filter((f) => f.status === "active").length,
  };
}

export function getReviewRows(): ReviewRow[] {
  return reviews.map(reviewRow).sort((a, b) => a.name.localeCompare(b.name));
}

/** Map cells for both deal types, keyed by ISO code. */
export function getVerdictCells(): Record<SegmentId, VerdictCells> {
  const out: Record<SegmentId, VerdictCells> = { utility: {}, ci: {} };
  for (const r of getReviewRows()) for (const s of ["utility", "ci"] as const) out[s][r.iso2] = r.segments[s];
  return out;
}

export interface PolicyEvent {
  iso2: string;
  name: string;
  date: string;
  precision: "day" | "month" | "year";
  title: string;
  effect: "positive" | "negative" | "mixed";
  kind: string;
  segments: SegmentId[];
  url?: string;
}

/** Newest dated policy events across all reviewed countries. */
export function getLatestEvents(n = 10): PolicyEvent[] {
  return reviews
    .flatMap((c) =>
      c.events.map((e) => ({
        iso2: c.country,
        name: countryName(c.country),
        date: e.date,
        precision: e.precision,
        title: e.title,
        effect: e.effect,
        kind: e.kind,
        segments: e.segments,
        url: c.sources.find((s) => s.id === e.sources[0])?.url,
      })),
    )
    .filter((e) => e.date <= DATA_AS_OF)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, n);
}


import type { ExplorerEvent, ExplorerMarket } from "./explorer";
import { isPipeline } from "./explorer";

const monthsAgo = (n: number) => {
  const d = new Date(DATA_AS_OF + "T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() - n);
  return d.toISOString().slice(0, 10);
};

/** Everything the policy explorer needs: one row per reviewed market with its dated policy events. */
export function getExplorerMarkets(regionOf: (iso: string) => string | undefined): ExplorerMarket[] {
  const since = monthsAgo(24);
  return getReviewRows().map((r) => {
    const c = byIso.get(r.iso2)!;
    const events: ExplorerEvent[] = c.events
      .map((e) => ({
        date: e.date,
        precision: e.precision,
        kind: e.kind,
        effect: e.effect,
        status: e.status,
        title: e.title,
        detail: e.detail,
        expected: e.expected,
        scope: e.segments.length > 1 ? ("both" as const) : e.segments[0] === "ci" ? ("ci" as const) : ("utility" as const),
        sources: e.sources
          .map((id) => c.sources.find((x) => x.id === id))
          .filter((x) => x !== undefined)
          .map((x) => ({ publisher: x.publisher, title: x.title, url: x.url, language: x.language })),
      }))
      .sort((a, b) => b.date.localeCompare(a.date));
    const recent = events.filter((e) => !isPipeline(e, DATA_AS_OF) && e.date >= since);
    const latest = events.find((e) => e.date <= DATA_AS_OF && !isPipeline(e, DATA_AS_OF));
    return {
      iso2: r.iso2,
      name: r.name,
      region: regionOf(r.iso2),
      utility: r.segments.utility.verdict,
      ci: r.segments.ci.verdict,
      direction: { utility: r.segments.utility.direction, ci: r.segments.ci.direction },
      activeFlags: r.activeFlags,
      momentum: {
        positive: recent.filter((e) => e.effect === "positive").length,
        negative: recent.filter((e) => e.effect === "negative").length,
        mixed: recent.filter((e) => e.effect === "mixed").length,
      },
      latest: latest ? { date: latest.date, precision: latest.precision, title: latest.title } : undefined,
      events,
    };
  });
}
