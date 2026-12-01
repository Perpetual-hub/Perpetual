"use client";

import { ArrowUpRight, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { SITES, type SiteId } from "./sites";

const EnergyWorld = dynamic(() => import("./EnergyWorld"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 grid place-items-center text-sm text-muted">Loading the energy system</div>,
});

/** The Knowledge world: an isometric energy system. Choose an installation to read about it. */
export function KnowledgeWorld() {
  const [selected, setSelected] = useState<SiteId | null>(null);
  const [hovered, setHovered] = useState<SiteId | null>(null);
  const labels = useRef<Partial<Record<SiteId, HTMLElement | null>>>({});
  const site = SITES.find((s) => s.id === selected);

  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border border-line bg-[#edf4fb] sm:aspect-[16/10] lg:aspect-[16/9]">
        <EnergyWorld selected={selected} highlighted={hovered} onSelect={setSelected} onHover={setHovered} labelsRef={labels} />

        {/* labels that follow each installation */}
        <div className="pointer-events-none absolute inset-0 hidden md:block">
          {SITES.map((s) => {
            const on = s.id === hovered || s.id === selected;
            return (
              <span
                key={s.id}
                ref={(el) => {
                  labels.current[s.id] = el;
                }}
                className={`absolute top-0 left-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium whitespace-nowrap shadow-sm transition-colors ${
                  on ? "border-transparent bg-[#0b1f3a] text-white" : "border-white/80 bg-white/90 text-[#0b1f3a]"
                }`}
              >
                <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
                {s.name}
              </span>
            );
          })}
        </div>

        <p className="pointer-events-none absolute top-4 left-4 rounded-full bg-white/85 px-3 py-1.5 text-[13px] text-[#33475f] shadow-sm">Select an installation to learn how it works</p>

        {site && (
          <aside className="absolute inset-x-3 bottom-3 rounded-[16px] border border-line bg-white/95 p-5 shadow-lg backdrop-blur sm:inset-x-auto sm:top-4 sm:right-4 sm:bottom-auto sm:w-[22rem]" aria-live="polite">
            <div className="flex items-start justify-between gap-3">
              <p className="inline-flex items-center gap-2 text-[13px] font-medium text-muted">
                <span className="size-2.5 rounded-full" style={{ background: site.color }} aria-hidden />
                Knowledge
              </p>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close" className="rounded-full p-1 text-muted hover:bg-surface-2 hover:text-ink">
                <X className="size-4" />
              </button>
            </div>
            <h3 className="mt-2 font-display text-[1.6rem] leading-tight font-light tracking-[-0.02em] text-[#0b1f3a]">{site.name}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink/85">{site.blurb}</p>
            <p className="mt-4 rounded-[10px] bg-[#f3f7fc] px-3.5 py-2.5 text-[13px] text-[#33475f]">A full guide to this technology is coming soon.</p>
            {site.sector && (
              <Link href={`/sectors/${site.sector}`} className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-brand-blue hover:underline">
                See deals and statistics
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            )}
          </aside>
        )}
      </div>

      {/* the same choices as a list, for keyboards, screen readers and small screens */}
      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Installations">
        {SITES.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              aria-pressed={selected === s.id}
              onClick={() => setSelected(selected === s.id ? null : s.id)}
              onMouseEnter={() => setHovered(s.id)}
              onMouseLeave={() => setHovered(null)}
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
