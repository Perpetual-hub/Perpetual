import type { Metadata } from "next";
import { KnowledgeWorld } from "@/components/knowledge/KnowledgeWorld";

export const metadata: Metadata = {
  title: "Knowledge",
  description: "How renewable energy works, from the technologies that generate clean power to the grid that connects them.",
};

export default function KnowledgePage() {
  return (
    <div className="container-page overflow-x-clip pt-14 pb-12 md:pt-20 md:pb-16">
      <div className="mb-4 grid gap-6 lg:grid-cols-2 lg:items-end">
        <div>
          <p className="text-sm font-medium text-brand-blue">Knowledge</p>
          <h1 className="mt-3 font-display text-[clamp(2.6rem,6vw,4.6rem)] leading-[1] font-light tracking-[-0.045em] text-[#0b1f3a]">
            One Grid,
            <br />
            Many Sources
          </h1>
        </div>
        <p className="max-w-xl text-lg leading-relaxed text-soft lg:justify-self-end">
          Explore how each renewable technology makes or stores power and how the grid brings it together. Select any installation to learn more.
        </p>
      </div>
      <KnowledgeWorld />
    </div>
  );
}
