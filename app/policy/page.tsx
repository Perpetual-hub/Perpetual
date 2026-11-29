import type { Metadata } from "next";
import { Suspense } from "react";
import { Pill } from "@/components/home/Landing";
import { PolicyExplorer } from "@/components/policy-review/PolicyExplorer";
import { SummaryCards } from "@/components/policy-review/SummaryCards";
import { HeroStats, PageHero } from "@/components/ui/PageHero";
import { DATA_AS_OF, countryStats } from "@/lib/data";
import { SECTION_PHOTOS } from "@/lib/hero-photos";
import { getExplorerMarkets, getReviewRows } from "@/lib/policy-review/data";
import { windowStart } from "@/lib/window";

export const metadata: Metadata = {
  title: "Policy Review",
  description:
    "How ready each market is for renewable investment. Every reviewed country gets a verdict for utility-scale and C&I deals, built from six investor questions with reasons and sources.",
};

export default function PolicyPage() {
  const rows = getReviewRows();
  const ready = (s: "utility" | "ci") => rows.filter((r) => r.segments[s].verdict === "ready").length;
  const flagged = rows.filter((r) => r.activeFlags > 0).length;
  const total = countryStats.all().length;
  const markets = getExplorerMarkets((iso) => countryStats.regionOf(iso));
  const first = +windowStart(new Date(DATA_AS_OF)).slice(0, 4) + 1;
  const years = Array.from({ length: +DATA_AS_OF.slice(0, 4) - first + 1 }, (_, i) => first + i);

  return (
    <>
      <PageHero
        photo={SECTION_PHOTOS.policy}
        eyebrow="Policy"
        title="How Ready Each Market Is for Renewable Investment"
        lede="Country assessments of the policy and regulation behind renewable investment. Each reviewed market is rated Ready, Workable or Difficult for utility-scale and C&I deals, with the reasoning and sources behind every rating."
        aside={
          <HeroStats
            stats={[
              { label: "Markets Reviewed", value: String(rows.length) },
              { label: "Ready for Utility-Scale", value: String(ready("utility")) },
              { label: "Ready for C&I", value: String(ready("ci")) },
              { label: "With an Active Red Flag", value: String(flagged) },
            ]}
          />
        }
      >
        <Pill href="/#policy">See the Policy Map</Pill>
      </PageHero>


      <div className="container-page space-y-20 py-16 md:py-24">
        <section aria-labelledby="summary-h">
          <h2 id="summary-h" className="mb-8 font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.02] font-light tracking-[-0.035em] text-[#0b1f3a]">
            Policy at a Glance
          </h2>
          <SummaryCards markets={markets} today={DATA_AS_OF} />
        </section>

        <section aria-labelledby="explorer-h">
          <h2 id="explorer-h" className="font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.02] font-light tracking-[-0.035em] text-[#0b1f3a]">
            Policy Explorer
          </h2>
          <p className="mt-3 mb-8 max-w-2xl text-[15px] text-soft">
            Every reviewed market with its current ratings, recent momentum and what is coming next. Open a market to see its policy timeline.
          </p>
          <Suspense fallback={<div className="skeleton h-96 rounded-[14px]" />}>
            <PolicyExplorer markets={markets} today={DATA_AS_OF} years={years} />
          </Suspense>
          <p className="mt-6 max-w-3xl text-sm text-soft">
            {rows.length} of {total} countries and territories reviewed so far. Changes follow the same five-year window as deals, and announced or planned measures stay visible until they take effect. Every change links to the report or official document it came from.
          </p>
        </section>

        <section aria-labelledby="method-h" className="grid gap-8 border-t border-line pt-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
          <h2 id="method-h" className="font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.02] font-light tracking-[-0.035em] text-[#0b1f3a]">
            How a Verdict Is Reached
          </h2>
          <div>
            <div>
              <Pill href="/policy/method">Read the method</Pill>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
