import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/">zaynedoc.dev</Link>
    </header>
  );
}

export function SiteNavigation() {
  return (
    <nav className="site-navigation" aria-label="Site navigation">
      <Link href="/">Home</Link>
      <Link href="/roles">Experience</Link>
      <Link href="/works">Projects</Link>
      <Link href="/me">About me</Link>
      <a href="#top">Back to top ↑</a>
    </nav>
  );
}
