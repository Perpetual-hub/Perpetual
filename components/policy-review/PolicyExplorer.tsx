"use client";

import { ArrowDown, ArrowUp, ChevronDown, ExternalLink, Minus, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  type ExplorerEvent,
  type ExplorerMarket,
  KIND_LABEL,
  SCOPE_LABEL,
  STATUS_LABEL,
  isPipeline,
  momentumLabel,
} from "@/lib/policy-review/explorer";
import { VerdictTag } from "./PolicyOverview";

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
    <span className="inline-flex w-[6.5rem] items-center justify-center gap-1 rounded-[5px] py-1 text-[13px] font-semibold text-white" style={{ background: m.bg }}>
      <m.Icon className="size-3.5" strokeWidth={2.5} aria-hidden />
      {m.label}
    </span>
  );
}

export function StatusChip({ status, pipeline }: { status: ExplorerEvent["status"]; pipeline: boolean }) {
  if (status === "repealed") return <span className="rounded-[5px] bg-[#edf1f6] px-2 py-1 text-[13px] font-medium text-[#56667c] line-through">{STATUS_LABEL[status]}</span>;
  if (!pipeline) return <span className="rounded-[5px] bg-[#0b1f3a] px-2 py-1 text-[13px] font-medium text-white">{STATUS_LABEL[status]}</span>;
  return (
    <span className="rounded-[5px] border border-dashed border-[#0b5cad] bg-white px-2 py-[3px] text-[13px] font-medium text-[#0b5cad]">
      {status === "in_force" ? "Coming" : STATUS_LABEL[status]}
    </span>
  );
}

function ScopeChip({ scope }: { scope: ExplorerEvent["scope"] }) {
  return <span className="rounded-[5px] border border-line bg-white px-2 py-[3px] text-[13px] text-ink">{scope === "both" ? "Utility-Scale and C&I" : SCOPE_LABEL[scope]}</span>;
}

/** Pipeline order: measures with a due date, soonest first, then the rest by most recent announcement. */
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
        {e.expected && <p className="mt-0.5 text-[13px] text-[#0b5cad]">{e.expected > today ? "Due" : "Effective"} {when(e.expected, e.expected.endsWith("-12-31") ? "year" : "day")}</p>}
        {country && (
          <Link href={`/policy/${country.iso2.toLowerCase()}`} className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-brand-blue hover:underline">
            <span aria-hidden>{flag(country.iso2)}</span>
            {country.name}
          </Link>
        )}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusChip status={e.status} pipeline={pipe} />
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
            Pipeline
            <span className="rounded-full border border-dashed border-[#0b5cad] px-2.5 py-0.5 font-sans text-[13px] font-medium text-[#0b5cad]">{pipeline.length}</span>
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

function Momentum({ m }: { m: ExplorerMarket["momentum"] }) {
  const { label } = momentumLabel(m);
  const style = { Positive: { c: "#167a41", I: ArrowUp }, Negative: { c: "#a8261c", I: ArrowDown }, Mixed: { c: "#9a6100", I: Minus }, Quiet: { c: "#56667c", I: Minus } }[label];
  return (
    <span className="inline-flex flex-col">
      <span className="inline-flex items-center gap-1 text-sm font-semibold" style={{ color: style.c }}>
        <style.I className="size-4" strokeWidth={2.5} aria-hidden />
        {label}
      </span>
      <span className="tabular text-xs text-muted">
        {m.positive} up, {m.negative} down{m.mixed ? `, ${m.mixed} mixed` : ""}
      </span>
    </span>
  );
}

/** Five small squares, one per year, coloured by the net effect of that year's changes. */
function YearStrip({ events, years, today }: { events: ExplorerEvent[]; years: number[]; today: string }) {
  return (
    <span className="mt-1.5 flex gap-1" aria-hidden>
      {years.map((y) => {
        const es = events.filter((e) => +e.date.slice(0, 4) === y && !isPipeline(e, today));
        const net = es.filter((e) => e.effect === "positive").length - es.filter((e) => e.effect === "negative").length;
        const bg = !es.length ? "#e9eef4" : net > 0 ? GREEN : net < 0 ? RED : AMBER;
        return <span key={y} title={`${y}`} className="size-2.5 rounded-[2px]" style={{ background: bg }} />;
      })}
    </span>
  );
}

const selectCls = "h-10 rounded-[6px] border border-line bg-white pr-8 pl-3 text-sm text-ink focus:outline-2 focus:outline-brand-blue";

function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, string][]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border border-line bg-white p-1">
      {options.map(([v, l]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={`rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap ${value === v ? "bg-[#0b1f3a] text-white" : "text-muted hover:text-ink"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

/* ---------- Explorer ---------- */

type View = "markets" | "changes" | "pipeline";

export function PolicyExplorer({ markets, today, years }: { markets: ExplorerMarket[]; today: string; years: number[] }) {
  const [view, setView] = useState<View>("markets");
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("all");
  const [scope, setScope] = useState<"all" | "utility" | "ci">("all");
  const [effect, setEffect] = useState<"all" | ExplorerEvent["effect"]>("all");
  const [status, setStatus] = useState<"all" | "in_force" | "pipeline">("all");
  const [sort, setSort] = useState<"latest" | "name" | "momentum" | "pipeline">("latest");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [limit, setLimit] = useState(30);
  const regions = useMemo(() => [...new Set(markets.map((m) => m.region).filter(Boolean) as string[])].sort(), [markets]);

  const keepEvent = (e: ExplorerEvent) =>
    (scope === "all" || e.scope === scope || e.scope === "both") &&
    (effect === "all" || e.effect === effect) &&
    (status === "all" || (status === "pipeline" ? isPipeline(e, today) : !isPipeline(e, today) && e.status !== "repealed"));

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return markets
      .filter((m) => region === "all" || m.region === region)
      .map((m) => ({ ...m, shown: m.events.filter(keepEvent), pipe: m.events.filter((e) => isPipeline(e, today)).length }))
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

  return (
    <div>
      {/* Views */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line">
        <div role="tablist" aria-label="View" className="flex gap-6">
          {(
            [
              ["markets", "Markets"],
              ["changes", "All Changes"],
              ["pipeline", "Pipeline"],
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
      </div>

      {/* Filters */}
      <div className="mt-5 grid gap-3 rounded-[12px] border border-line bg-white p-4 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
        <label className="relative block">
          <span className="sr-only">Search markets or policies</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a market or a policy" className={`${selectCls} w-full pl-9`} />
        </label>
        <select aria-label="Region" value={region} onChange={(e) => setRegion(e.target.value)} className={selectCls}>
          <option value="all">All regions</option>
          {regions.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <select aria-label="Effect" value={effect} onChange={(e) => setEffect(e.target.value as typeof effect)} className={selectCls}>
          <option value="all">Any effect</option>
          <option value="positive">Positive</option>
          <option value="mixed">Mixed</option>
          <option value="negative">Negative</option>
        </select>
        {view === "markets" ? (
          <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className={selectCls}>
            <option value="latest">Latest update first</option>
            <option value="name">Name</option>
            <option value="momentum">Strongest momentum</option>
            <option value="pipeline">Most in pipeline</option>
          </select>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap gap-3 md:col-span-4">
          <Segmented label="Scope" value={scope} onChange={setScope} options={[["all", "All Scopes"], ["utility", "Utility-Scale"], ["ci", "C&I"]]} />
          {view !== "pipeline" && (
            <Segmented label="Status" value={status} onChange={setStatus} options={[["all", "All Statuses"], ["in_force", "In Force"], ["pipeline", "Pipeline"]]} />
          )}
        </div>
      </div>

      {view === "markets" ? (
        <div className="mt-6">
          <div className="hidden grid-cols-[minmax(0,1.3fr)_7.5rem_7.5rem_9rem_minmax(0,2fr)_6rem_2rem] gap-4 px-4 pb-2 text-[13px] font-semibold text-ink lg:grid">
            <span>Market</span>
            <span>Utility-Scale</span>
            <span>C&I</span>
            <span>Momentum</span>
            <span>Latest Update</span>
            <span>Pipeline</span>
            <span />
          </div>
          <ul className="space-y-2">
            {sorted.map((m) => {
              const isOpen = open.has(m.iso2);
              return (
                <li key={m.iso2} className={`overflow-hidden rounded-[12px] border bg-white ${isOpen ? "border-[#0b5cad]/40 shadow-sm" : "border-line"}`}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggle(m.iso2)}
                    className="grid w-full grid-cols-2 gap-x-4 gap-y-3 px-4 py-4 text-left hover:bg-[#f7f9fc] lg:grid-cols-[minmax(0,1.3fr)_7.5rem_7.5rem_9rem_minmax(0,2fr)_6rem_2rem] lg:items-center"
                  >
                    <span className="col-span-2 flex items-center gap-2.5 lg:col-span-1">
                      <span aria-hidden className="text-lg">
                        {flag(m.iso2)}
                      </span>
                      <span>
                        <span className="block font-medium text-[#0b1f3a]">{m.name}</span>
                        <span className="block text-xs text-muted">{m.region}</span>
                      </span>
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="text-xs text-muted lg:hidden">Utility-Scale</span>
                      <VerdictTag verdict={m.utility} />
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="text-xs text-muted lg:hidden">C&I</span>
                      <VerdictTag verdict={m.ci} />
                    </span>
                    <span className="flex flex-col">
                      <Momentum m={m.momentum} />
                      <YearStrip events={m.events} years={years} today={today} />
                    </span>
                    <span className="col-span-2 min-w-0 lg:col-span-1">
                      {m.latest ? (
                        <>
                          <span className="block text-xs text-muted">{when(m.latest.date, m.latest.precision)}</span>
                          <span className="line-clamp-2 text-sm text-ink">{m.latest.title}</span>
                        </>
                      ) : (
                        <span className="text-sm text-muted">No dated change yet</span>
                      )}
                    </span>
                    <span>
                      {m.pipe > 0 ? (
                        <span className="inline-flex items-center rounded-full border border-dashed border-[#0b5cad] px-2.5 py-0.5 text-[13px] font-medium text-[#0b5cad]">{m.pipe} coming</span>
                      ) : (
                        <span className="text-[13px] text-muted">No pipeline</span>
                      )}
                    </span>
                    <ChevronDown className={`hidden size-5 text-muted transition-transform lg:block ${isOpen ? "rotate-180" : ""}`} aria-hidden />
                  </button>
                  {isOpen && (
                    <div className="border-t border-line bg-[#fafbfd] px-4 py-6 md:px-6">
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
          {!sorted.length && <p className="mt-6 text-[15px] text-soft">No markets match these filters.</p>}
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {view === "pipeline" && (
            <p className="text-[15px] text-soft">
              Measures announced, planned, in draft or under consultation, and adopted measures that take effect later. Those with a due date come first, soonest at the top. Dashed cards are not yet in force.
            </p>
          )}
          {feed.slice(0, limit).map(({ e, m }, i) => (
            <EventCard key={`${m.iso2}-${i}`} e={e} today={today} country={{ name: m.name, iso2: m.iso2 }} />
          ))}
          {!feed.length && <p className="text-[15px] text-soft">No policy changes match these filters.</p>}
          {feed.length > limit && (
            <button type="button" onClick={() => setLimit((n) => n + 30)} className="mt-2 rounded-full border border-line bg-white px-5 py-2 text-sm font-medium text-[#0b1f3a] hover:border-brand-blue">
              Show more ({feed.length - limit} left)
            </button>
          )}
        </div>
      )}
    </div>
  );
}
