import type { Metadata } from "next";
import { SiteHeader, SiteNavigation } from "../components/site-navigation";
import { WorkTimeline } from "../components/work-timeline";
import { experience, extracurricular } from "../data/roles";
import { createPageMetadata } from "../seo";

export const metadata: Metadata = createPageMetadata("roles");

export default function RolesPage() {
  return (
    <main className="portfolio interior" id="top">
      <SiteHeader />
      <h1 className="sr-only">Experience and roles</h1>
      <section className="portfolio-section" aria-labelledby="experience">
        <h2 id="experience">Experience ({experience.length})</h2>
        <WorkTimeline items={experience} />
      </section>
      <section className="portfolio-section" aria-labelledby="extracurricular">
        <h2 id="extracurricular">Extracurricular ({extracurricular.length})</h2>
        <WorkTimeline items={extracurricular} />
      </section>
      <SiteNavigation />
    </main>
  );
}
