"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Fragment, useState } from "react";

export type Rating = "supportive" | "mixed" | "unsupportive" | "not_rated";
type Cell = { rating: Rating; confidence?: "high" | "medium" | "low"; reason?: string; refs: number[] };
export type MatrixRow = { id: string; n: number; name: string; ask: string; gate: boolean; utility: Cell; ci: Cell };
export type SegmentSummary = { label: string; verdict: string; verdictColor: string };

export const RATING_STYLE: Record<Rating, { label: string; dot: string; bg: string; ink: string }> = {
  supportive: { label: "Supportive", dot: "#1f9d55", bg: "#e8f6ee", ink: "#14683a" },
  mixed: { label: "Mixed", dot: "#e9a23b", bg: "#fdf3e1", ink: "#7a4d00" },
  unsupportive: { label: "Unsupportive", dot: "#d63c2f", bg: "#fcebe9", ink: "#9c2a20" },
  not_rated: { label: "Not Rated", dot: "#a8b3c2", bg: "#f1f4f8", ink: "#56667c" },
};
const ORDER: Rating[] = ["supportive", "mixed", "unsupportive", "not_rated"];
const CONF = { high: 3, medium: 2, low: 1 } as const;

function RatingPill({ r }: { r: Rating }) {
  const s = RATING_STYLE[r];
  return (
    <span className="inline-flex h-7 w-[8.25rem] items-center gap-2 rounded-[6px] px-2.5 text-[13px] font-medium whitespace-nowrap" style={{ background: s.bg, color: s.ink }}>
      <span className="size-2 shrink-0 rounded-full" style={{ background: s.dot }} aria-hidden />
      {s.label}
    </span>
  );
}

function Confidence({ v }: { v?: Cell["confidence"] }) {
  if (!v) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-muted">
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((k) => (
          <span key={k} className={`w-[3px] rounded-[1px] ${k <= CONF[v] ? "bg-[#0b5cad]" : "bg-[#d5dde7]"}`} style={{ height: 4 + k * 3 }} />
        ))}
      </span>
      {v[0].toUpperCase() + v.slice(1)} confidence
    </span>
  );
}

function Summary({ s, cells }: { s: SegmentSummary; cells: Rating[] }) {
  const count = (r: Rating) => cells.filter((x) => x === r).length;
  return (
    <div className="rounded-[12px] border border-line bg-white p-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[13px] font-semibold tracking-[0.06em] text-muted uppercase">{s.label}</p>
        <p className="inline-flex items-center gap-2 text-[15px] font-semibold" style={{ color: s.verdictColor }}>
          <span className="size-2.5 rounded-full" style={{ background: s.verdictColor }} aria-hidden />
          {s.verdict}
        </p>
      </div>
      <div className="mt-4 grid grid-cols-6 gap-1" aria-hidden>
        {cells.map((r, i) => (
          <span key={i} className="h-2 rounded-[2px]" style={{ background: RATING_STYLE[r].dot }} />
        ))}
      </div>
      <p className="mt-3 text-[13px] text-muted">
        {ORDER.filter((r) => count(r))
          .map((r) => `${count(r)} ${RATING_STYLE[r].label.toLowerCase()}`)
          .join(", ")}
      </p>
    </div>
  );
}

/** The six dimensions as a compact matrix. Ratings sit side by side, the reasoning opens on demand. */
export function AssessmentMatrix({ rows, utility, ci }: { rows: MatrixRow[]; utility: SegmentSummary; ci: SegmentSummary }) {
  const [open, setOpen] = useState<Set<string>>(new Set());
  const allOpen = open.size === rows.length;
  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div>
      <div className="grid gap-3 md:grid-cols-2">
        <Summary s={utility} cells={rows.map((r) => r.utility.rating)} />
        <Summary s={ci} cells={rows.map((r) => r.ci.rating)} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted" aria-label="Legend">
          {ORDER.map((r) => (
            <li key={r} className="inline-flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: RATING_STYLE[r].dot }} aria-hidden />
              {RATING_STYLE[r].label}
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setOpen(allOpen ? new Set() : new Set(rows.map((r) => r.id)))} className="text-[13px] font-medium text-brand-blue hover:underline">
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <div className="mt-3 border-t-2 border-[#0b1f3a]">
        <div className="hidden grid-cols-[minmax(0,1fr)_9.5rem_9.5rem_1.25rem] gap-x-6 border-b border-line px-3 py-3 text-[12px] font-semibold tracking-[0.06em] text-muted uppercase md:grid">
          <span>Assessment Dimension</span>
          <span>Utility-Scale</span>
          <span>C&amp;I</span>
          <span />
        </div>
        <ol>
          {rows.map((r) => {
            const isOpen = open.has(r.id);
            return (
              <li key={r.id} className="border-b border-line">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggle(r.id)}
                  className={`grid w-full grid-cols-2 items-center gap-x-4 gap-y-3 px-3 py-4 text-left transition-colors md:grid-cols-[minmax(0,1fr)_9.5rem_9.5rem_1.25rem] md:gap-x-6 ${
                    isOpen ? "bg-[#f3f7fc]" : "hover:bg-[#f7f9fc]"
                  }`}
                >
                  <span className="col-span-2 flex items-baseline gap-3 md:col-span-1">
                    <span className="tabular w-5 shrink-0 text-[13px] text-muted">{r.n}</span>
                    <span className="min-w-0">
                      <span className="text-[15px] font-semibold text-[#0b1f3a]">{r.name}</span>
                      {r.gate && (
                        <span className="ml-2 rounded-[4px] border border-[#0b5cad]/30 px-1.5 py-[1px] align-[2px] text-[11px] font-semibold tracking-[0.04em] text-[#0b5cad] uppercase">
                          Gate
                        </span>
                      )}
                      <span className="mt-0.5 block text-[13px] text-muted">{r.ask}</span>
                    </span>
                  </span>
                  {(["utility", "ci"] as const).map((seg) => (
                    <span key={seg} className="flex flex-col gap-1">
                      <span className="text-[12px] text-muted md:hidden">{seg === "utility" ? "Utility-Scale" : "C&I"}</span>
                      <RatingPill r={r[seg].rating} />
                    </span>
                  ))}
                  <ChevronDown className={`hidden size-5 justify-self-end text-muted transition-transform md:block ${isOpen ? "rotate-180" : ""}`} aria-hidden />
                </button>
                {isOpen && (
                  <div className="grid gap-6 border-t border-line bg-[#fafbfd] px-3 py-5 md:grid-cols-2 md:px-11">
                    {(["utility", "ci"] as const).map((seg) => {
                      const cell = r[seg];
                      return (
                        <div key={seg}>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <p className="text-[12px] font-semibold tracking-[0.06em] text-muted uppercase">{seg === "utility" ? "Utility-Scale" : "C&I"}</p>
                            <Confidence v={cell.confidence} />
                          </div>
                          <p className="mt-2 text-[15px] leading-relaxed text-ink/85">
                            {cell.reason ?? (cell.rating === "not_rated" ? "Not rated. The sources reviewed do not settle this dimension." : "")}
                            {cell.refs.map((n, i) => (
                              <Fragment key={n}>
                                {i === 0 && " "}
                                <a href={`#src-${n}`} className="tabular ml-0.5 text-[12px] text-brand-blue hover:underline">
                                  [{n}]
                                </a>
                              </Fragment>
                            ))}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <p className="mt-4 text-[13px] text-muted">
        <Link href="/policy/method" className="font-medium text-brand-blue hover:underline">
          View the assessment methodology
        </Link>
      </p>
    </div>
  );
}

export type GapRow = { name: string; ask: string; scope: "Both" | "Utility-Scale" | "C&I"; gate: boolean };

/** Where public evidence was not enough to rate. Neutral colours, since a gap is not a risk. */
export function ResearchGaps({ rows, note }: { rows: GapRow[]; note?: string }) {
  return (
    <div>
      {rows.length > 0 && (
        <div className="border-t-2 border-[#0b1f3a]">
          <div className="hidden grid-cols-[minmax(0,1fr)_9rem_minmax(0,14rem)] gap-x-6 border-b border-line px-3 py-3 text-[12px] font-semibold tracking-[0.06em] text-muted uppercase md:grid">
            <span>Assessment Dimension</span>
            <span>Scope</span>
            <span>Status</span>
          </div>
          <ul>
            {rows.map((g) => (
              <li key={g.name} className="grid grid-cols-2 gap-x-4 gap-y-2 border-b border-line px-3 py-4 md:grid-cols-[minmax(0,1fr)_9rem_minmax(0,14rem)] md:items-center md:gap-x-6">
                <span className="col-span-2 md:col-span-1">
                  <span className="text-[15px] font-semibold text-[#0b1f3a]">{g.name}</span>
                  <span className="mt-0.5 block text-[13px] text-muted">{g.ask}</span>
                </span>
                <span>
                  <span className="inline-flex h-7 items-center rounded-[6px] border border-[#c9d6e6] bg-white px-2.5 text-[13px] font-medium text-[#33475f]">{g.scope}</span>
                </span>
                <span className="text-[14px] text-ink/80">{g.gate ? "Evidence pending, gate dimension" : "Evidence pending"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {note && (
        <div className="mt-5 rounded-[10px] border border-[#d6e2f0] bg-[#f3f7fc] px-5 py-4">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-[#0b5cad] uppercase">Reviewer&apos;s Note</p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink/85">{note}</p>
        </div>
      )}
      <p className="mt-4 text-[13px] text-muted">
        A research gap means the public evidence is not yet enough to rate, not that conditions are unfavourable.{" "}
        <Link href="/corrections" className="font-medium text-brand-blue hover:underline">
          Have additional information? Submit a source
        </Link>
      </p>
    </div>
  );
}
