import Link from "next/link";
import { siteConfig } from "../seo";
import { EmailContact } from "./email-contact";
import { ExternalArrow } from "./external-arrow";
import { WaveGame } from "./wave/wave-game";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/">zaynedoc.dev</Link>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <nav className="site-navigation" aria-label="Site navigation">
        <Link href="/">Home</Link>
        <Link href="/roles">Experience</Link>
        <Link href="/works">Projects</Link>
        <Link href="/me">About me</Link>
      </nav>
      <a className="back-to-top" href="#top">Back to top ↑</a>
      <div className="site-contacts">
        <a href={siteConfig.socialLinks.linkedin} rel="noreferrer" target="_blank">
          LinkedIn <ExternalArrow />
        </a>
        <a href={siteConfig.socialLinks.github} rel="noreferrer" target="_blank">
          GitHub <ExternalArrow />
        </a>
      </div>
      <EmailContact className="footer-email" />
      <WaveGame />
    </footer>
  );
}
