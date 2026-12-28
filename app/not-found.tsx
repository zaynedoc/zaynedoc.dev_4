import type { Metadata } from "next";
import { FadePage } from "./components/fade-page";
import { SiteFooter, SiteHeader } from "./components/site-navigation";

export const metadata: Metadata = {
  title: "404",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <FadePage className="portfolio interior not-found">
      <SiteHeader />
      <section className="about-heading fade-group">
        <h1>404</h1>
        <p>Sometimes you gotta close a door to open a window</p>
      </section>
      <SiteFooter />
    </FadePage>
  );
}
