import type { Metadata } from "next";
import { FadePage } from "../components/fade-page";
import { SiteFooter, SiteHeader } from "../components/site-navigation";
import { WorkTimeline } from "../components/work-timeline";
import { experience, extracurricular } from "../data/roles";
import { createPageMetadata } from "../seo";

export const metadata: Metadata = createPageMetadata("roles");

export default function RolesPage() {
  return (
    <FadePage>
      <SiteHeader />
      <h1 className="sr-only">Experience and roles</h1>
      <section className="portfolio-section fade-group" aria-labelledby="experience">
        <h2 id="experience">Experience ({experience.length})</h2>
        <WorkTimeline items={experience} />
      </section>
      <section className="portfolio-section fade-group" aria-labelledby="extracurricular">
        <h2 id="extracurricular">Extracurricular ({extracurricular.length})</h2>
        <WorkTimeline items={extracurricular} />
      </section>
      <SiteFooter />
    </FadePage>
  );
}
