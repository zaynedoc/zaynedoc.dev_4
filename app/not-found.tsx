import type { Metadata } from "next";
import { SiteHeader, SiteNavigation } from "./components/site-navigation";

export const metadata: Metadata = {
  title: "404",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <main className="portfolio interior not-found" id="top">
      <SiteHeader />
      <section className="about-heading">
        <h1>404</h1>
        <p>Sometimes you gotta close a door to open a window</p>
      </section>
      <SiteNavigation />
    </main>
  );
}
