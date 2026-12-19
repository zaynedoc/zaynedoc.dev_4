import type { Metadata } from "next";
import Link from "next/link";
import { createPageMetadata } from "./seo";
import styles from "./page.module.css";

export const metadata: Metadata = createPageMetadata("home");

type HomeGroup = {
  label: string;
  links: { label: string; href: string; name?: string }[];
};

const groups: HomeGroup[] = [
  {
    label: "Here’s my journey, so far:",
    links: [
      { label: "BNY", href: "/roles#bny" },
      { label: "Figma", href: "/roles#figma" },
      { label: "Knights Design Interactive", href: "/roles#kdi" },
      { label: "Knight Hacks", href: "/roles#knight-hacks" },
      { label: "more...", href: "/roles", name: "More experience and roles" },
    ],
  },
  {
    label: "Some cool stuff I’ve made recently:",
    links: [
      { label: "WMPL Wrap", href: "/works#wmpl-wrap" },
      { label: "Fleurish", href: "/works#fleurish" },
      { label: "Vigil SIEM", href: "/works#vigil" },
      { label: "Crisis-Net.tech", href: "/works#crisis-net" },
      { label: "more...", href: "/works", name: "More projects and pages" },
    ],
  },
  {
    label: "I prefer emails, but you can also find me at:",
    links: [
      { label: "linkedin.com/in/zaynedoc", href: "https://www.linkedin.com/in/zaynedoc/" },
      { label: "github.com/zaynedoc", href: "https://github.com/zaynedoc" },
      { label: "zayne[at]zaynedoc.dev", href: "mailto:zayne@zaynedoc.dev" },
    ],
  },
];

export default function Home() {
  return (
    <main className={`portfolio ${styles.landing}`}>
      <div className={`home-content ${styles.outline}`}>
        <header className={styles.intro}>
          <h1>
            Hey all, I’m <Link href="/me" aria-label="Zayne Dockery, about me">Zayne Dockery</Link>!
          </h1>
          <p>
            I focus on full-stack engineering and cloud infrastructure. I’m
            currently studying for my bachelor’s in information technology at{" "}
            <a href="https://www.ucf.edu/" rel="noreferrer" target="_blank">
              UCF <span aria-hidden="true">↗</span>
            </a>.
          </p>
        </header>

        {groups.map(({ label, links }) => (
          <nav key={label} aria-label={label} className={styles.group}>
            <p>{label}</p>
            <div className={styles.brackets}>
              <span aria-hidden="true">[</span>
              <ul className={styles.links}>
                {links.map((link, index) => (
                  <li key={link.href}>
                    {link.href.startsWith("/") ? (
                      <Link href={link.href} aria-label={link.name}>
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        rel="noreferrer"
                        target={link.href.startsWith("https:") ? "_blank" : undefined}
                      >
                        {link.label} <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {index === links.length - 1 && <span aria-hidden="true">]</span>}
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        ))}
      </div>
    </main>
  );
}
