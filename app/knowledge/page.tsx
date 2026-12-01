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
        lede="Explore how each renewable technology makes or stores power and how the grid brings it together. Select any installation to learn more."
      />
      <section aria-label="The energy system" className="bg-white">
        <div className="container-page overflow-x-clip pt-6 pb-12 md:pb-16">
          <KnowledgeWorld />
        </div>
      </section>
    </>
  );
}
