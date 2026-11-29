import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FreshnessBadge } from "@/components/policy-review/Badges";
import { ChangeLog, RedFlagList, SourceList, VerdictCards, sourceNumbers } from "@/components/policy-review/Sections";
import { CountryTimeline } from "@/components/policy-review/PolicyExplorer";
import { Pill } from "@/components/home/Landing";
import { DetailSkeleton } from "@/components/ui/DetailSkeleton";
import { DATA_AS_OF, getAllCountryCodes } from "@/lib/data";
import { countryName, formatDate } from "@/lib/format";
import { countryPhoto } from "@/data/geo/country-photo";
import { VERDICT_STYLE } from "@/lib/policy-review/cells";
import { AssessmentMatrix, ResearchGaps, type GapRow, type MatrixRow } from "@/components/policy-review/AssessmentMatrix";
import { GATES, QUESTIONS } from "@/lib/policy-review/types";
import type { ReactNode } from "react";
import { HERO_PHOTOS, type HeroPhoto } from "@/lib/hero-photos";
import { TECH_PHOTOS } from "@/lib/tech-photos";
import { getExplorerMarkets, getReview } from "@/lib/policy-review/data";
import { freshness, segmentVerdict } from "@/lib/policy-review/verdict";
import { VERDICT_LABEL } from "@/lib/policy-review/cells";

export function generateStaticParams() {
  return getAllCountryCodes().map((code) => ({ iso2: code.toLowerCase() }));
}

export async function generateMetadata({ params }: PageProps<"/policy/[iso2]">): Promise<Metadata> {
  const iso = (await params).iso2.toUpperCase();
  const c = getReview(iso);
  const name = countryName(iso);
  if (!c) return { title: `${name} Policy Review`, description: `${name} has not been reviewed yet.` };
  return {
    title: `${name} Policy Review`,
    description: `Utility-Scale ${VERDICT_LABEL[segmentVerdict(c, "utility").verdict]}, Commercial & Industrial ${VERDICT_LABEL[segmentVerdict(c, "ci").verdict]}. ${c.summary ?? ""}`,
  };
}

export default function PolicyCountryPage({ params }: PageProps<"/policy/[iso2]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Content params={params} />
    </Suspense>
  );
}

/** A self-hosted photograph for the header, picked by country so it stays the same between visits. */
const PHOTO_POOL: HeroPhoto[] = [
  ...Object.values(HERO_PHOTOS),
  ...Object.values(TECH_PHOTOS)
    .filter((p) => p?.credit && p.license && p.sourceUrl)
    .map((p) => ({ src: p!.src, credit: p!.credit!, license: p!.license!, licenseUrl: p!.licenseUrl ?? p!.sourceUrl!, sourceUrl: p!.sourceUrl!, position: p!.position })),
];
function photoFor(iso: string): HeroPhoto {
  return PHOTO_POOL[(iso.charCodeAt(0) * 31 + iso.charCodeAt(1)) % PHOTO_POOL.length];
}

/**
 * Full-bleed header with a photograph of the country itself, like the sector pages. The country photo
 * is layered over a self-hosted one, so if the remote image fails the header still has a picture.
 */
function CountryHero({ iso, name, kicker, lede, stats, children }: { iso: string; name: string; kicker: string; lede?: string; stats?: { label: string; value: ReactNode }[]; children?: ReactNode }) {
  const cp = countryPhoto(iso);
  const local = photoFor(iso);
  const layers = [cp && `url("${cp.url.replace(/\/3840px-/, "/1920px-")}")`, `url("${local.src}")`].filter(Boolean).join(", ");
  const credit = cp ? { by: cp.artist, url: cp.page, license: cp.license } : { by: local.credit, url: local.sourceUrl, license: local.license };
  return (
    <header className="on-dark relative isolate overflow-hidden border-b border-line bg-hero">
      <div aria-hidden className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: layers }} />
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(90deg, rgba(6,26,51,0.9) 0%, rgba(6,26,51,0.66) 45%, rgba(6,26,51,0.2) 100%), linear-gradient(0deg, rgba(6,26,51,0.75) 0%, rgba(6,26,51,0) 55%)",
        }}
      />
      <div className="container-page grid min-h-[34rem] grid-cols-[minmax(0,1fr)] content-end gap-10 pt-28 pb-16 md:min-h-[40rem] md:pb-20 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <p className="text-sm text-hero-ink/75">{kicker}</p>
          <h1 className="mt-4 font-display text-[3.2rem] leading-[0.92] font-light tracking-[-0.045em] text-hero-ink sm:text-[4.5rem] lg:text-[6.5rem]">{name}</h1>
          {lede && <p className="mt-6 max-w-[60ch] text-lg leading-relaxed text-hero-ink/85">{lede}</p>}
          {children && <div className="mt-6">{children}</div>}
        </div>
        {stats && (
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[16px] border border-white/15 bg-white/10 backdrop-blur-md">
            {stats.map((s) => (
              <div key={s.label} className="bg-[#083b6e]/60 px-5 py-4">
                <dt className="text-xs text-hero-muted">{s.label}</dt>
                <dd className="mt-1.5 font-display text-2xl font-light tracking-[-0.02em] text-hero-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <p className="absolute right-4 bottom-2 max-w-[70%] truncate text-right text-[10px] text-white/70 md:right-8">
        Photo by{" "}
        <a href={credit.url} target="_blank" rel="noopener" className="underline-offset-2 hover:text-white hover:underline">
          {credit.by}
        </a>
        , {credit.license}
      </p>
    </header>
  );
}

function VerdictValue({ v }: { v: keyof typeof VERDICT_LABEL }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="h-6 w-1.5 rounded-full" style={{ background: VERDICT_STYLE[v].fill }} aria-hidden />
      {VERDICT_LABEL[v]}
    </span>
  );
}

async function Content({ params }: { params: PageProps<"/policy/[iso2]">["params"] }) {
  const raw = (await params).iso2;
  const iso = raw.toUpperCase();
  if (!/^[A-Z]{2}$/.test(iso)) notFound();
  const name = countryName(iso);
  const c = getReview(iso);

  if (!c)
    return (
      <>
        <CountryHero
          iso={iso}
          name={name}
          kicker="Policy Review"
          lede={`${name} has not had a Policy Review yet. Its installed capacity and deals are on its country page. Reviews are added market by market, and each one lists its sources.`}
        >
          <div className="flex flex-wrap gap-3">
            <Pill href={`/countries/${iso}`} tone="dark">Country statistics</Pill>
            <Pill href="/policy" tone="dark">All reviewed markets</Pill>
          </div>
        </CountryHero>
      </>
    );

  const num = sourceNumbers(c);
  const matrix: MatrixRow[] = QUESTIONS.map((q) => {
    const cell = (seg: "utility" | "ci") => {
      const r = c.segments[seg].ratings[q.id];
      return { rating: r.rating, confidence: r.confidence, reason: r.reason, refs: r.sources.map((id) => num.get(id)).filter((n): n is number => n !== undefined) };
    };
    return { id: q.id, n: q.n, name: q.short, ask: q.ask, gate: GATES.includes(q.id), utility: cell("utility"), ci: cell("ci") };
  });
  const gapRows: GapRow[] = matrix
    .filter((r) => r.utility.rating === "not_rated" || r.ci.rating === "not_rated")
    .map((r) => ({
      name: r.name,
      ask: r.ask,
      gate: r.gate,
      scope: r.utility.rating === "not_rated" && r.ci.rating === "not_rated" ? "Both" : r.utility.rating === "not_rated" ? "Utility-Scale" : "Commercial & Industrial",
    }));
  const fr = freshness(c.lastReviewed, DATA_AS_OF);
  return (
    <>
      <CountryHero
        iso={iso}
        name={name}
        kicker={c.status === "draft" ? "Policy Review (draft)" : "Policy Review"}
        lede={c.summary}
        stats={[
          { label: "Utility-Scale", value: <VerdictValue v={segmentVerdict(c, "utility").verdict} /> },
          { label: "Commercial & Industrial", value: <VerdictValue v={segmentVerdict(c, "ci").verdict} /> },
          { label: "Policy Changes Recorded", value: <span className="tabular">{c.events.length}</span> },
          { label: "Last Reviewed", value: formatDate(c.lastReviewed ?? "") },
        ]}
      >
        <p className="flex flex-wrap items-center gap-3 text-sm text-hero-ink/75">
          <FreshnessBadge value={fr} />
          {c.basis === "desk" && <span>Based on published legal guides, official documents and news reports</span>}
        </p>
      </CountryHero>

      <div className="container-page space-y-16 py-14 md:py-20">
        <section aria-labelledby="verdict-h">
          <h2 id="verdict-h" className="mb-6 font-display text-[2rem] leading-tight font-light tracking-[-0.03em] text-[#0b1f3a]">
            Verdicts
          </h2>
          <VerdictCards c={c} num={num} />
        </section>

        <section aria-labelledby="questions-h">
          <h2 id="questions-h" className="font-display text-[2rem] leading-tight font-light tracking-[-0.03em] text-[#0b1f3a]">
            Investment Assessment
          </h2>
          <p className="mt-2 mb-6 max-w-2xl text-[15px] text-soft">
            {name} across six dimensions of renewable investment readiness, rated separately for utility-scale and commercial &amp; industrial. Open a dimension to read the reasoning, confidence and sources.
          </p>
          <AssessmentMatrix
            rows={matrix}
            utility={{ label: "Utility-Scale", verdict: VERDICT_LABEL[segmentVerdict(c, "utility").verdict], verdictColor: VERDICT_STYLE[segmentVerdict(c, "utility").verdict].dot }}
            ci={{ label: "Commercial & Industrial", verdict: VERDICT_LABEL[segmentVerdict(c, "ci").verdict], verdictColor: VERDICT_STYLE[segmentVerdict(c, "ci").verdict].dot }}
          />
        </section>

        {(gapRows.length > 0 || c.gaps) && (
          <section aria-labelledby="gaps-h">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="gaps-h" className="font-display text-[2rem] leading-tight font-light tracking-[-0.03em] text-[#0b1f3a]">
                Research Gaps
              </h2>
              {gapRows.length > 0 && (
                <span className="rounded-full border border-[#c9d6e6] bg-white px-3 py-1 text-[13px] font-medium text-[#33475f]">
                  {gapRows.length} open {gapRows.length === 1 ? "item" : "items"}
                </span>
              )}
            </div>
            <p className="-mt-3 mb-6 max-w-2xl text-[15px] text-soft">Dimensions where the public evidence reviewed is not yet enough to give a rating.</p>
            <ResearchGaps rows={gapRows} note={c.gaps} />
          </section>
        )}

        <section aria-labelledby="timeline-h">
          <h2 id="timeline-h" className="font-display text-[2rem] leading-tight font-light tracking-[-0.03em] text-[#0b1f3a]">
            Policy Timeline and Upcoming Measures
          </h2>
          <p className="mt-2 mb-8 max-w-2xl text-[15px] text-soft">Upcoming measures first, then dated changes year by year, each with its status, effect, scope and source.</p>
          <CountryTimeline events={getExplorerMarkets(() => undefined).find((m) => m.iso2 === iso)?.events ?? []} today={DATA_AS_OF} />
        </section>

        <section aria-labelledby="flags-h">
          <h2 id="flags-h" className="mb-6 font-display text-[1.75rem] leading-tight font-light tracking-[-0.03em] text-[#0b1f3a]">
            Red Flags
          </h2>
          <RedFlagList c={c} num={num} />
        </section>

        <section aria-labelledby="log-h">
          <h2 id="log-h" className="mb-6 font-display text-[1.75rem] leading-tight font-light tracking-[-0.03em] text-[#0b1f3a]">
            Rating Changes
          </h2>
          <ChangeLog c={c} />
        </section>

        <section aria-labelledby="sources-h">
          <h2 id="sources-h" className="mb-6 font-display text-[1.75rem] leading-tight font-light tracking-[-0.03em] text-[#0b1f3a]">
            Sources
          </h2>
          <SourceList c={c} num={num} />
          <div className="mt-10 flex flex-wrap gap-3">
            <Pill href={`/countries/${iso}`}>{name} statistics and deals</Pill>
            <Pill href={`/corrections?record=policy-${iso}`}>Report a correction</Pill>
          </div>
        </section>
      </div>
    </>
  );
}
