"use client";

import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, ExternalLink, Minus, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  type ExplorerEvent,
  type ExplorerMarket,
  ENDED,
  KIND_LABEL,
  SCOPE_LABEL,
  STATUS_HELP,
  STATUS_LABEL,
  isPipeline,
  momentumLabel,
} from "@/lib/policy-review/explorer";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const GREEN = "#1f9d55";
const RED = "#d63c2f";
const AMBER = "#e9a23b";

export function when(date: string, precision: ExplorerEvent["precision"] = "day") {
  const [y, m, d] = date.split("-");
  if (precision === "year") return y;
  if (precision === "month") return `${MONTHS[+m - 1]} ${y}`;
  return `${+d} ${MONTHS[+m - 1]} ${y}`;
}
const flag = (iso: string) => String.fromCodePoint(...[...iso.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));

/* ---------- Tags ---------- */

const EFFECT = {
  positive: { label: "Positive", bg: GREEN, Icon: ArrowUp },
  negative: { label: "Negative", bg: RED, Icon: ArrowDown },
  mixed: { label: "Mixed", bg: AMBER, Icon: Minus },
} as const;

export function EffectChip({ effect }: { effect: ExplorerEvent["effect"] }) {
  const m = EFFECT[effect];
  return (
    <span className="inline-flex items-center gap-1 px-1 py-[3px] text-[13px] font-semibold" style={{ color: m.bg }}>
      <m.Icon className="size-3.5" strokeWidth={2.5} aria-hidden />
      {m.label}
    </span>
  );
}

const STATUS_STYLE: Record<ExplorerEvent["status"], string> = {
  active: "border border-[#1f9d55]/40 bg-[#e8f6ee] text-[#14683a]",
  upcoming: "border border-dashed border-[#0b5cad] bg-white text-[#0b5cad]",
  announced: "border border-dashed border-[#0b5cad]/60 bg-white text-[#2f6fb3]",
  proposed: "border border-dashed border-[#9a5a2b] bg-white text-[#8a4b1f]",
  suspended: "border border-line bg-[#edf1f6] text-[#56667c]",
  expired: "border border-line bg-[#edf1f6] text-[#56667c]",
  repealed: "border border-line bg-[#edf1f6] text-[#56667c] line-through",
};

/** Status as shown: an adopted measure that takes effect later reads as Upcoming. */
export function shownStatus(e: Pick<ExplorerEvent, "status" | "expected" | "date">, today: string): ExplorerEvent["status"] {
  return e.status === "active" && ((e.expected ?? "") > today || e.date > today) ? "upcoming" : e.status;
}

export function StatusChip({ status }: { status: ExplorerEvent["status"] }) {
  return (
    <span title={STATUS_HELP[status]} className={`rounded-[5px] px-2 py-[3px] text-[13px] font-medium ${STATUS_STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function ScopeChip({ scope }: { scope: ExplorerEvent["scope"] }) {
  return (
    <span className="rounded-[5px] border border-line bg-white px-2 py-[3px] text-[13px] text-ink">
      {scope === "both" ? "Utility-Scale and Commercial & Industrial" : SCOPE_LABEL[scope]}
    </span>
  );
}

/** Upcoming order: measures with a due date, soonest first, then the rest by most recent announcement. */
export function pipelineOrder(today: string) {
  return (a: ExplorerEvent, b: ExplorerEvent) => {
    const da = a.expected && a.expected > today ? a.expected : null;
    const db = b.expected && b.expected > today ? b.expected : null;
    if (da && db) return da.localeCompare(db);
    if (da) return -1;
    if (db) return 1;
    return b.date.localeCompare(a.date);
  };
}

/* ---------- Event card ---------- */

export function EventCard({ e, today, country }: { e: ExplorerEvent; today: string; country?: { name: string; iso2: string } }) {
  const pipe = isPipeline(e, today);
  return (
    <article
      className={`grid gap-3 rounded-[12px] p-4 md:grid-cols-[8.5rem_minmax(0,1fr)] md:gap-6 md:p-5 ${
        pipe ? "border-2 border-dashed border-[#0b5cad]/45 bg-[#f3f7fc]" : "border border-line bg-white"
      }`}
    >
      <div className="text-sm">
        <p className="font-medium text-ink">{when(e.date, e.precision)}</p>
        {e.expected && (
          <p className="mt-0.5 text-[13px] text-[#0b5cad]">
            {e.expected > today ? "Due" : "Effective"} {when(e.expected, e.expected.endsWith("-12-31") ? "year" : "day")}
          </p>
        )}
        {country && (
          <Link
            href={`/policy/${country.iso2.toLowerCase()}`}
            className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-blue hover:underline"
          >
            <span aria-hidden>{flag(country.iso2)}</span>
            {country.name}
          </Link>
        )}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusChip status={shownStatus(e, today)} />
          <EffectChip effect={e.effect} />
          <ScopeChip scope={e.scope} />
          <span className="ml-1 text-[13px] text-muted">{KIND_LABEL[e.kind] ?? "Measure"}</span>
        </div>
        <h4 className={`mt-2.5 text-[16px] leading-snug font-medium ${pipe ? "text-[#0b3a6b]" : "text-[#0b1f3a]"}`}>{e.title}</h4>
        {e.detail && <p className="mt-1.5 text-[15px] leading-relaxed text-ink/80">{e.detail}</p>}
        {e.sources.length > 0 && (
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
            {e.sources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener" className="inline-flex items-center gap-1 hover:text-brand-blue" title={s.title}>
                {s.publisher}
                {s.language && <span className="text-muted/80">, translated from {s.language}</span>}
                <ExternalLink className="size-3" aria-hidden />
              </a>
            ))}
          </p>
        )}
      </div>
    </article>
  );
}

/* ---------- Timeline for one market ---------- */

export function CountryTimeline({ events, today }: { events: ExplorerEvent[]; today: string }) {
  const pipeline = events.filter((e) => isPipeline(e, today)).sort(pipelineOrder(today));
  const past = events.filter((e) => !isPipeline(e, today));
  const years = [...new Set(past.map((e) => e.date.slice(0, 4)))].sort().reverse();
  if (!events.length) return <p className="text-[15px] text-soft">No dated policy changes match these filters.</p>;
  return (
    <div className="space-y-8">
      {pipeline.length > 0 && (
        <section>
          <h4 className="mb-3 flex items-center gap-3 font-display text-xl font-light text-[#0b1f3a]">
            Upcoming
            <span className="rounded-full border border-dashed border-[#0b5cad] px-2.5 py-0.5 font-sans text-[13px] font-medium text-[#0b5cad]">
              {pipeline.length}
            </span>
          </h4>
          <div className="space-y-3">
            {pipeline.map((e, i) => (
              <EventCard key={i} e={e} today={today} />
            ))}
          </div>
        </section>
      )}
      {years.map((y) => (
        <section key={y} className="grid gap-3 md:grid-cols-[4rem_minmax(0,1fr)] md:gap-5">
          <h4 className="tabular font-display text-2xl leading-none font-light text-[#8396ae] md:pt-4">{y}</h4>
          <div className="space-y-3 border-l-2 border-line pl-4 md:pl-5">
            {past
              .filter((e) => e.date.startsWith(y))
              .map((e, i) => (
                <EventCard key={i} e={e} today={today} />
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ---------- Small pieces for the market list ---------- */

export function Momentum({ m }: { m: ExplorerMarket["momentum"] }) {
  const { label } = momentumLabel(m);
  const st = {
    Improving: { c: "#1f9d55", I: ArrowUpRight },
    Stable: { c: "#56667c", I: ArrowRight },
    Worsening: { c: "#d63c2f", I: ArrowDownRight },
  }[label];
  return (
    <span className="inline-flex h-7 items-center gap-1.5 text-[14px] font-medium" style={{ color: st.c }}>
      <st.I className="size-4" strokeWidth={2.2} aria-hidden />
      {label}
    </span>
  );
}

const selectCls = "h-10 rounded-[6px] border border-line bg-white pr-8 pl-3 text-sm text-ink focus:outline-2 focus:outline-brand-blue";

const COLS = "lg:grid-cols-[minmax(0,1.1fr)_9.25rem_9.25rem_7.5rem_minmax(0,2fr)_5rem_1.25rem]";

const DOT: Record<ExplorerMarket["utility"], string> = {
  ready: "#1f9d55",
  workable: "#e9a23b",
  difficult: "#d63c2f",
  not_reviewed: "#a8b3c2",
};
const VERDICT_WORD: Record<ExplorerMarket["utility"], string> = {
  ready: "Ready",
  workable: "Workable",
  difficult: "Difficult",
  not_reviewed: "Not Yet Reviewed",
};

/** Verdict as a coloured dot and its word, in the plain style of a policy database. */
function VerdictDot({ verdict }: { verdict: ExplorerMarket["utility"] }) {
  return (
    <span
      className={`inline-flex h-7 items-center gap-2 text-[14px] whitespace-nowrap ${verdict === "not_reviewed" ? "text-muted" : "font-medium text-[#0b1f3a]"}`}
    >
      <span className="size-2.5 shrink-0 rounded-full" style={{ background: DOT[verdict] }} aria-hidden />
      {VERDICT_WORD[verdict]}
    </span>
  );
}

function Cell({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <span className={`flex flex-col gap-1 ${className}`}>
      <span className="text-[12px] text-muted lg:hidden">{label}</span>
      {children}
    </span>
  );
}

function FilterGroup<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <fieldset className="border-b border-line py-4">
      <legend className="float-left mb-2 w-full text-[13px] font-semibold text-muted">{label}</legend>
      <div className="clear-left flex flex-wrap gap-x-4 gap-y-1 lg:flex-col">
        {options.map(([v, l]) => {
          const on = value === v;
          return (
            <label
              key={v}
              className={`flex cursor-pointer items-center gap-2.5 py-1 text-[14px] ${on ? "font-medium text-[#0b1f3a]" : "text-ink/80 hover:text-ink"}`}
            >
              <input type="radio" name={label} checked={on} onChange={() => onChange(v)} className="sr-only" />
              <span className={`grid size-4 shrink-0 place-items-center rounded-full border ${on ? "border-[#0b5cad]" : "border-[#b8c3d1]"}`} aria-hidden>
                {on && <span className="size-2 rounded-full bg-[#0b5cad]" />}
              </span>
              {l}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ---------- Explorer ---------- */

type View = "markets" | "changes" | "pipeline";

export function PolicyExplorer({ markets, today }: { markets: ExplorerMarket[]; today: string }) {
  const [view, setView] = useState<View>("markets");
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("all");
  const [scope, setScope] = useState<"all" | "utility" | "ci">("all");
  const [effect, setEffect] = useState<"all" | ExplorerEvent["effect"]>("all");
  const [status, setStatus] = useState<"all" | "active" | "pipeline">("all");
  const [sort, setSort] = useState<"latest" | "name" | "momentum" | "pipeline">("name");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [limit, setLimit] = useState(30);
  const [showFilters, setShowFilters] = useState(false);
  const regions = useMemo(() => [...new Set(markets.map((m) => m.region).filter(Boolean) as string[])].sort(), [markets]);

  const keepEvent = (e: ExplorerEvent) =>
    (scope === "all" || e.scope === scope || e.scope === "both") &&
    (effect === "all" || e.effect === effect) &&
    (status === "all" || (status === "pipeline" ? isPipeline(e, today) : !isPipeline(e, today) && !ENDED.includes(e.status)));

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return markets
      .filter((m) => region === "all" || m.region === region)
      .map((m) => ({
        ...m,
        shown: m.events.filter(keepEvent),
        pipe: m.events.filter((e) => isPipeline(e, today)).length,
      }))
      .filter((m) => !needle || m.name.toLowerCase().includes(needle) || m.shown.some((e) => e.title.toLowerCase().includes(needle)))
      .filter((m) => (effect === "all" && status === "all") || m.shown.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markets, q, region, scope, effect, status, today]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    if (sort === "name") arr.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "latest") arr.sort((a, b) => (b.latest?.date ?? "").localeCompare(a.latest?.date ?? "") || a.name.localeCompare(b.name));
    if (sort === "momentum") arr.sort((a, b) => momentumLabel(b.momentum).net - momentumLabel(a.momentum).net || a.name.localeCompare(b.name));
    if (sort === "pipeline") arr.sort((a, b) => b.pipe - a.pipe || a.name.localeCompare(b.name));
    return arr;
  }, [filtered, sort]);

  const feed = useMemo(() => {
    const all = filtered.flatMap((m) => m.shown.map((e) => ({ e, m })));
    if (view === "pipeline") return all.filter(({ e }) => isPipeline(e, today)).sort((a, b) => pipelineOrder(today)(a.e, b.e));
    return all.filter(({ e }) => !isPipeline(e, today)).sort((a, b) => b.e.date.localeCompare(a.e.date));
  }, [filtered, view, today]);

  const toggle = (iso: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(iso)) n.delete(iso);
      else n.add(iso);
      return n;
    });

  const active = [region !== "all", scope !== "all", effect !== "all", status !== "all", q.trim() !== ""].filter(Boolean).length;
  const clear = () => {
    setQ("");
    setRegion("all");
    setScope("all");
    setEffect("all");
    setStatus("all");
  };
  const count = view === "markets" ? sorted.length : feed.length;
  const noun = view === "markets" ? (count === 1 ? "market" : "markets") : count === 1 ? "policy change" : "policy changes";

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
      {/* Filters */}
      <aside aria-label="Filters" className="lg:sticky lg:top-24 lg:self-start">
        <div className="flex items-baseline justify-between border-b-2 border-[#0b1f3a] pb-3">
          <button
            type="button"
            onClick={() => setShowFilters((x) => !x)}
            aria-expanded={showFilters}
            className="flex items-center gap-2 text-[15px] font-semibold text-[#0b1f3a] lg:pointer-events-none"
          >
            Filter
            <ChevronDown className={`size-4 transition-transform lg:hidden ${showFilters ? "rotate-180" : ""}`} aria-hidden />
          </button>
          {active > 0 && (
            <button type="button" onClick={clear} className="text-[13px] font-medium text-brand-blue hover:underline">
              Clear all ({active})
            </button>
          )}
        </div>
        <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
          <label className="relative mt-4 block">
            <span className="sr-only">Search markets or policies</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className={`${selectCls} w-full pl-9`} />
          </label>
          <div className="mt-2 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-1">
            <FilterGroup
              label="Region"
              value={region}
              onChange={setRegion}
              options={[["all", "All Regions"], ...regions.map((r) => [r, r] as [string, string])]}
            />
            <FilterGroup
              label="Deal Type"
              value={scope}
              onChange={setScope}
              options={[
                ["all", "All Deal Types"],
                ["utility", "Utility-Scale"],
                ["ci", "Commercial & Industrial"],
              ]}
            />
            {view !== "pipeline" && (
              <FilterGroup
                label="Status"
                value={status}
                onChange={setStatus}
                options={[
                  ["all", "All Statuses"],
                  ["active", "Active"],
                  ["pipeline", "Upcoming"],
                ]}
              />
            )}
            <FilterGroup
              label="Effect"
              value={effect}
              onChange={setEffect}
              options={[
                ["all", "Any Effect"],
                ["positive", "Positive"],
                ["mixed", "Mixed"],
                ["negative", "Negative"],
              ]}
            />
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Views */}
        <div role="tablist" aria-label="View" className="flex gap-7 border-b border-line">
          {(
            [
              ["markets", "Markets"],
              ["changes", "All Changes"],
              ["pipeline", "Upcoming"],
            ] as [View, string][]
          ).map(([v, l]) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              onClick={() => {
                setView(v);
                setLimit(30);
              }}
              className={`-mb-px border-b-2 pb-3 text-[15px] font-medium ${view === v ? "border-[#0b5cad] text-[#0b1f3a]" : "border-transparent text-muted hover:text-ink"}`}
            >
              {l}
            </button>
          ))}
        </div>

        {/* Result bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-5">
          <p className="text-[15px] text-ink" aria-live="polite">
            <b className="font-semibold text-[#0b1f3a]">{count}</b> {noun}
          </p>
          {view === "markets" && (
            <label className="flex items-center gap-2 text-[14px] text-muted">
              Sort by
              <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className={`${selectCls} h-9`}>
                <option value="name">Name, A to Z</option>
                <option value="latest">Latest update</option>
                <option value="momentum">Strongest momentum</option>
                <option value="pipeline">Most upcoming</option>
              </select>
            </label>
          )}
        </div>

        {view === "markets" ? (
          <div className="border-t-2 border-[#0b1f3a]">
            <div className={`hidden ${COLS} gap-x-6 border-b border-line px-3 py-3 text-[13px] font-semibold text-muted lg:grid`}>
              <span>Market</span>
              <span>Utility-Scale</span>
              <span>Commercial & Industrial</span>
              <span>Momentum</span>
              <span>Latest Update</span>
              <span className="text-right">Upcoming</span>
              <span />
            </div>
            <ul>
              {sorted.map((m) => {
                const isOpen = open.has(m.iso2);
                return (
                  <li key={m.iso2} className="border-b border-line">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggle(m.iso2)}
                      className={`grid w-full grid-cols-2 items-center gap-x-6 gap-y-3 px-3 py-4 text-left transition-colors ${COLS} ${isOpen ? "bg-[#f3f7fc]" : "hover:bg-[#f7f9fc]"}`}
                    >
                      <span className="col-span-2 flex items-center gap-3 lg:col-span-1">
                        <span aria-hidden className="text-[20px] leading-none">
                          {flag(m.iso2)}
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[15px] leading-tight font-semibold text-[#0b1f3a]">{m.name}</span>
                          <span className="mt-0.5 block text-[13px] text-muted">{m.region}</span>
                        </span>
                      </span>
                      <Cell label="Utility-Scale">
                        <VerdictDot verdict={m.utility} />
                      </Cell>
                      <Cell label="Commercial & Industrial">
                        <VerdictDot verdict={m.ci} />
                      </Cell>
                      <Cell label="Momentum">
                        <Momentum m={m.momentum} />
                      </Cell>
                      <Cell label="Upcoming" className="lg:order-last lg:items-end">
                        {m.pipe > 0 ? (
                          <span
                            className="inline-flex size-7 items-center justify-center rounded-full border border-dashed border-[#0b5cad] text-[13px] font-semibold text-[#0b5cad]"
                            title={`${m.pipe} upcoming`}
                          >
                            {m.pipe}
                          </span>
                        ) : (
                          <span className="inline-flex h-7 items-center text-[14px] text-muted">None</span>
                        )}
                      </Cell>
                      <span className="col-span-2 min-w-0 lg:col-span-1">
                        {m.latest ? (
                          <>
                            <span className="block text-[12px] text-muted">{when(m.latest.date, m.latest.precision)}</span>
                            <span className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-ink">{m.latest.title}</span>
                          </>
                        ) : (
                          <span className="text-[14px] text-muted">No dated change yet</span>
                        )}
                      </span>
                      <ChevronDown
                        className={`hidden size-5 justify-self-end text-muted transition-transform lg:order-last lg:block ${isOpen ? "rotate-180" : ""}`}
                        aria-hidden
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-line bg-[#fafbfd] px-3 py-6 md:px-6">
                        <CountryTimeline events={m.shown} today={today} />
                        <div className="mt-6">
                          <Link href={`/policy/${m.iso2.toLowerCase()}`} className="text-sm font-medium text-brand-blue hover:underline">
                            Open the full {m.name} review, with ratings, red flags and sources
                          </Link>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            {!sorted.length && <p className="py-8 text-[15px] text-soft">No markets match these filters.</p>}
          </div>
        ) : (
          <div className="space-y-3">
            {view === "pipeline" && (
              <p className="pb-2 text-[15px] text-soft">
                Measures that are upcoming, announced or proposed. Those with a due date come first, soonest at the top. Dashed cards are not yet in effect.
              </p>
            )}
            {feed.slice(0, limit).map(({ e, m }, i) => (
              <EventCard key={`${m.iso2}-${i}`} e={e} today={today} country={{ name: m.name, iso2: m.iso2 }} />
            ))}
            {!feed.length && <p className="text-[15px] text-soft">No policy changes match these filters.</p>}
            {feed.length > limit && (
              <button
                type="button"
                onClick={() => setLimit((n) => n + 30)}
                className="mt-2 rounded-full border border-line bg-white px-5 py-2 text-sm font-medium text-[#0b1f3a] hover:border-brand-blue"
              >
                Show more ({feed.length - limit} left)
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
