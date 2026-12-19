import type { Metadata } from "next";
import { SiteHeader, SiteNavigation } from "../components/site-navigation";
import { WorkTimeline } from "../components/work-timeline";
import { pages, projects } from "../data/work";
import { createPageMetadata } from "../seo";

export const metadata: Metadata = createPageMetadata("works");

export default function WorksPage() {
  return (
    <main className="portfolio interior" id="top">
      <SiteHeader />
      <h1 className="sr-only">Selected work and projects</h1>
      <section className="portfolio-section" aria-labelledby="projects">
        <h2 id="projects">Projects ({projects.length})</h2>
        <WorkTimeline items={projects} />
      </section>
      <section className="portfolio-section" id="pages" aria-labelledby="pages-heading">
        <header>
          <h2 id="pages-heading">Pages ({pages.length})</h2>
          <p>Some of these older pages work best on desktop.</p>
        </header>
        <WorkTimeline items={pages} />
      </section>
      <SiteNavigation />
    </main>
  );
}
