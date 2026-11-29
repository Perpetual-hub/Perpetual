import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { type ExplorerMarket, isPipeline, momentumLabel } from "@/lib/policy-review/explorer";

const GREEN = "#1f9d55";
const RED = "#d63c2f";
const AMBER = "#e9a23b";
const TREND = [
  { label: "Improving", I: ArrowUpRight, ink: "#167a41", bar: GREEN },
  { label: "Stable", I: ArrowRight, ink: "#56667c", bar: "#9fb0c4" },
  { label: "Worsening", I: ArrowDownRight, ink: "#a8261c", bar: RED },
] as const;

/** Headline numbers for the policy explorer, worked out from the reviewed markets and their dated changes. */
export function SummaryCards({ markets, today }: { markets: ExplorerMarket[]; today: string }) {
  const yearAgo = `${+today.slice(0, 4) - 1}${today.slice(4)}`;
  const recent = markets.flatMap((m) => m.events.filter((e) => !isPipeline(e, today) && e.date >= yearAgo && e.date <= today));
  const pos = recent.filter((e) => e.effect === "positive").length;
  const neg = recent.filter((e) => e.effect === "negative").length;
  const mix = recent.length - pos - neg;
  const pipe = markets.flatMap((m) => m.events.filter((e) => isPipeline(e, today)));
  const pipeMarkets = markets.filter((m) => m.events.some((e) => isPipeline(e, today))).length;
  const mom = markets.map((m) => momentumLabel(m.momentum).label);
  const ready = (k: "utility" | "ci") => markets.filter((m) => m[k] === "ready").length;
  const flagged = markets.filter((m) => m.activeFlags > 0).length;
  const count = (l: string) => mom.filter((x) => x === l).length;
  const pct = (n: number) => (recent.length ? (n / recent.length) * 100 : 0);

  const card = "rounded-[14px] border border-line bg-white p-5 md:p-6";
  const big = "tabular font-display text-[2.6rem] leading-none font-light tracking-[-0.04em] text-[#0b1f3a]";
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div className={card}>
        <p className="text-sm text-muted">Markets Reviewed</p>
        <p className={`mt-3 ${big}`}>{markets.length}</p>
        <p className="mt-3 text-sm text-ink">
          <b className="font-semibold text-[#167a41]">{ready("utility")}</b> Ready for utility-scale, <b className="font-semibold text-[#167a41]">{ready("ci")}</b> for commercial & industrial
        </p>
      </div>
      <div className={card}>
        <p className="text-sm text-muted">Changes in the Last 12 Months</p>
        <p className={`mt-3 ${big}`}>{recent.length}</p>
        <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-[#e9eef4]" role="img" aria-label={`${pos} positive, ${mix} mixed, ${neg} negative`}>
          <span style={{ width: `${pct(pos)}%`, background: GREEN }} />
          <span style={{ width: `${pct(mix)}%`, background: AMBER }} />
          <span style={{ width: `${pct(neg)}%`, background: RED }} />
        </div>
        <p className="mt-2 text-sm text-ink">
          {pos} positive, {mix} mixed, {neg} negative
        </p>
      </div>
      <div className={`${card} border-2 border-dashed border-[#0b5cad]/45 bg-[#f3f7fc]`}>
        <p className="text-sm text-[#0b5cad]">Upcoming</p>
        <p className={`mt-3 ${big}`}>{pipe.length}</p>
        <p className="mt-3 text-sm text-ink">Adopted, announced or proposed measures not yet in effect, across {pipeMarkets} markets</p>
      </div>
      <div className={card}>
        <p className="text-sm text-muted">Where Markets Are Heading</p>
        <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-[#e9eef4]" role="img" aria-label={TREND.map((t) => `${count(t.label)} ${t.label.toLowerCase()}`).join(", ")}>
          {TREND.map((t) => (
            <span key={t.label} style={{ width: `${(count(t.label) / Math.max(markets.length, 1)) * 100}%`, background: t.bar }} />
          ))}
        </div>
        <ul className="mt-4 space-y-2">
          {TREND.map((t) => (
            <li key={t.label} className="flex items-center justify-between gap-3 text-[15px]">
              <span className="inline-flex items-center gap-2 font-medium" style={{ color: t.ink }}>
                <t.I className="size-5" strokeWidth={2} aria-hidden />
                {t.label}
              </span>
              <span className="tabular font-semibold text-[#0b1f3a]">{count(t.label)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">Based on dated changes in the last 24 months. {flagged} markets carry an active red flag.</p>
      </div>
    </div>
  );
}
