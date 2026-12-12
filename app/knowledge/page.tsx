import type { Metadata } from "next";
import { KnowledgeWorld } from "@/components/knowledge/KnowledgeWorld";
import { PageHero } from "@/components/ui/PageHero";
import { SECTION_PHOTOS } from "@/lib/hero-photos";

export const metadata: Metadata = {
  title: "Knowledge",
  description: "How renewable energy works, from the technologies that generate clean power to the grid that connects them.",
};

export default function KnowledgePage() {
  return (
    <>
      <PageHero
        photo={SECTION_PHOTOS.knowledge}
        eyebrow="Knowledge"
        title="How Renewable Energy Works"
        lede="Scroll to follow clean power from where it is made, through the grid, to the homes, vehicles and industry that use it."
      />
      <section aria-label="The energy system" className="bg-white">
        <KnowledgeWorld />
      </section>
    </>
  );
}
