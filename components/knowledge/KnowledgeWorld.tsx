"use client";

import { ArrowUpRight, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { WorldView } from "./EnergyWorld";
import { SITES, type SiteId } from "./sites";
import { CHAPTERS, STEPS } from "./story";

const EnergyWorld = dynamic(() => import("./EnergyWorld"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-sm text-muted">Loading the energy system</div>,
});

/** The Knowledge world as a scroll story. The scene stays pinned while the steps scroll past and reframe it. */
export function KnowledgeWorld() {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [selected, setSelected] = useState<SiteId | null>(null);
  const [hovered, setHovered] = useState<SiteId | null>(null);
  const labels = useRef<Partial<Record<SiteId, HTMLElement | null>>>({});
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const last = useRef(0);
  const tabs = useRef<HTMLOListElement>(null);
  const site = SITES.find((s) => s.id === selected);
  const current = STEPS[step];

  // the step whose card has reached the middle of the screen is the active one
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const line = window.innerHeight * 0.62;
        let i = 0;
        steps.current.forEach((el, k) => {
          if (el && el.getBoundingClientRect().top < line) i = k;
        });
        if (i !== last.current) {
          // a new step closes any open installation so the story stays in charge
          last.current = i;
          setStep(i);
          setSelected(null);
        }
        const r = wrap.current?.getBoundingClientRect();
        if (r) setProgress(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight))));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // keep the current chapter in view when the tabs overflow on small screens
  useEffect(() => {
    const list = tabs.current;
    const on = list?.querySelector<HTMLElement>("[aria-current]");
    if (list && on) list.scrollTo({ left: on.offsetLeft - 16, behavior: "smooth" });
  }, [step]);

  const view = useMemo<WorldView>(() => ({ focus: current.focus, traffic: current.traffic, panel: true }), [current]);

  const goTo = (i: number) => {
    const el = steps.current[i];
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 64, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div ref={wrap} className="relative">
      {/* the pinned scene */}
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden bg-white">
        <EnergyWorld view={view} selected={selected} highlighted={hovered} onSelect={setSelected} onHover={setHovered} labelsRef={labels} />

        {/* labels that follow each installation */}
        <div className="pointer-events-none absolute inset-0">
          {SITES.filter((s) => s.id !== "hub").map((s) => {
            const on = s.id === hovered || s.id === selected || (current.focus !== "all" && current.focus.includes(s.id));
            return (
              <span
                key={s.id}
                ref={(el) => {
                  labels.current[s.id] = el;
                }}
                className={`absolute top-0 left-0 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#0b1f3a] shadow-md transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`}
              >
                <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
                {s.name}
              </span>
            );
          })}
        </div>

        {/* chapters with a reading progress line */}
        <nav aria-label="Chapters" className="absolute inset-x-0 top-0 z-10 border-b border-line/70 bg-white/85 backdrop-blur">
          <ol ref={tabs} className="container-page flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
            {CHAPTERS.map((c, i) => {
              const next = CHAPTERS[i + 1]?.first ?? STEPS.length;
              const on = step >= c.first && step < next;
              return (
                <li key={c.name} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => goTo(c.first)}
                    aria-current={on ? "step" : undefined}
                    className={`rounded-full px-3 py-1.5 text-[13px] whitespace-nowrap transition-colors ${on ? "bg-[#0b1f3a] text-white" : "text-[#33475f] hover:bg-[#eef3f9]"}`}
                  >
                    {c.name}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="h-[2px] bg-brand-blue transition-[width] duration-150" style={{ width: `${progress * 100}%` }} aria-hidden />
        </nav>

        {site && (
          <aside className="absolute inset-x-3 top-16 z-10 rounded-[16px] border border-line bg-white/95 p-5 shadow-lg backdrop-blur sm:inset-x-auto sm:top-20 sm:right-6 sm:w-[22rem] xl:right-[max(1.5rem,calc((100vw-1440px)/2))]" aria-live="polite">
            <div className="flex items-start justify-between gap-3">
              <h3 className="flex items-center gap-2.5 font-display text-[1.6rem] leading-tight font-light tracking-[-0.02em] text-[#0b1f3a]">
                <span className="size-3 shrink-0 rounded-full" style={{ background: site.color }} aria-hidden />
                {site.name}
              </h3>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="mt-1 rounded-full p-1 text-muted hover:bg-surface-2 hover:text-ink">
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/85">{site.blurb}</p>
            {site.id !== "hub" && site.sector && <p className="mt-4 rounded-[10px] bg-[#f3f7fc] px-3.5 py-2.5 text-[13px] text-[#33475f]">A full guide to this technology is coming soon.</p>}
            {site.sector && (
              <Link href={`/sectors/${site.sector}`} className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-brand-blue hover:underline">
                See Deals and Statistics
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            )}
          </aside>
        )}
      </div>

      {/* the story, scrolling over the scene */}
      <ol className="pointer-events-none relative z-[5] -mt-[calc(100svh-4rem)]">
        {STEPS.map((s, i) => {
          const sites = s.focus === "all" ? [] : SITES.filter((x) => (s.focus as SiteId[]).includes(x.id));
          return (
            <li
              key={i}
              ref={(el) => {
                steps.current[i] = el;
              }}
              className={`flex items-end pb-[12svh] md:items-center md:pb-0 ${i === 0 ? "min-h-[calc(100svh-4rem)]" : "min-h-[105svh]"}`}
            >
              <div className="container-page w-full">
                <div
                  className={`pointer-events-auto max-w-[25rem] rounded-[16px] border border-line/80 bg-white/95 p-6 shadow-[0_10px_30px_-12px_rgba(11,31,58,0.25)] backdrop-blur transition-opacity duration-500 ${
                    i === step ? "opacity-100" : "opacity-40"
                  }`}
                >
                  <p className="text-[13px] font-medium text-brand-blue">{s.chapter}</p>
                  {s.title && <h2 className="mt-1 font-display text-[1.75rem] leading-tight font-light tracking-[-0.02em] text-[#0b1f3a]">{s.title}</h2>}
                  {s.text.map((p) => (
                    <p key={p} className="mt-3 text-[15px] leading-relaxed text-ink/85">
                      {p}
                    </p>
                  ))}
                  {s.hint && <p className="mt-3 text-[13px] text-muted">{s.hint}</p>}
                  {sites.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {sites.map((x) => (
                        <button
                          key={x.id}
                          type="button"
                          onClick={() => setSelected(x.id)}
                          onMouseEnter={() => setHovered(x.id)}
                          onMouseLeave={() => setHovered(null)}
                          className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-[13px] text-ink transition-colors hover:border-brand-blue"
                        >
                          <span className="size-2 rounded-full" style={{ background: x.color }} aria-hidden />
                          {x.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {/* every installation as a list for keyboards and screen readers, shown only when focused */}
      <ul className="sr-only focus-within:not-sr-only focus-within:flex focus-within:px-6 focus-within:flex-wrap focus-within:gap-2 focus-within:py-5" aria-label="Installations">
        {SITES.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              aria-pressed={selected === s.id}
              onClick={() => setSelected(selected === s.id ? null : s.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[14px] transition-colors ${
                selected === s.id ? "border-[#0b1f3a] bg-[#0b1f3a] text-white" : "border-line bg-white text-ink hover:border-brand-blue"
              }`}
            >
              <span className="size-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
              {s.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
