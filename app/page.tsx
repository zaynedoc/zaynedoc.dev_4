import type { Metadata } from "next";
import Link from "next/link";
import { EmailContact } from "./components/email-contact";
import { ExternalArrow } from "./components/external-arrow";
import { FadePage } from "./components/fade-page";
import { HomeLinkList } from "./components/home-link-list";
import { projects } from "./data/work";
import { createPageMetadata, siteConfig } from "./seo";
import styles from "./page.module.css";

export const metadata: Metadata = createPageMetadata("home");

type HomeGroup = {
  label: string;
  singleLine?: boolean;
  links: ({ label: string; href: string; name?: string } | { email: true })[];
};

const groups: HomeGroup[] = [
  {
    label: "Here’s my journey, so far:",
    singleLine: true,
    links: [
      { label: "BNY", href: "/roles#bny-2026" },
      { label: "Figma", href: "/roles#figma" },
      { label: "Knights Design Interactive", href: "/roles#kdi" },
      { label: "Knight Hacks", href: "/roles#knight-hacks" },
      { label: "more...", href: "/roles", name: "More experience and roles" },
    ],
  },
  {
    label: "Some cool stuff I’ve made recently:",
    singleLine: true,
    links: [
      ...projects.slice(0, 4).map(({ id, title }) => ({
        label: title,
        href: `/works#${id}`,
      })),
      { label: "more...", href: "/works", name: "More projects and pages" },
    ],
  },
  {
    label: "I prefer emails, but you can also find me at:",
    links: [
      { label: "linkedin.com/in/zaynedoc", href: siteConfig.socialLinks.linkedin },
      { label: "github.com/zaynedoc", href: siteConfig.socialLinks.github },
      { email: true },
    ],
  },
];

export default function Home() {
  return (
    <FadePage className={`portfolio ${styles.landing}`}>
      <div className={`home-content fade-group ${styles.outline}`}>
        <header className={styles.intro}>
          <h1>
            Hey all, I’m <Link href="/me" aria-label="Zayne Dockery, about me">Zayne Dockery</Link>!
          </h1>
          <p>
            I focus on full-stack engineering and cloud infrastructure. I’m
            currently studying for my bachelor’s in information technology at{" "}
            <a href="https://www.ucf.edu/" rel="noreferrer" target="_blank">
              UCF <ExternalArrow />
            </a>.
          </p>
        </header>

        {groups.map(({ label, links, singleLine }) => (
          <nav key={label} aria-label={label} className={styles.group}>
            <p>{label}</p>
            <div className={styles.brackets}>
              <span aria-hidden="true">[</span>
              <HomeLinkList singleLine={singleLine}>
                {links.map((link, index) => (
                  <li key={"email" in link ? "email" : link.href}>
                    {"email" in link ? (
                      <EmailContact />
                    ) : link.href.startsWith("/") ? (
                      <Link href={link.href} aria-label={link.name}>
                        {link.label}
                      </Link>
                    ) : (
                      <a href={link.href} rel="noreferrer" target="_blank">
                        {link.label} <ExternalArrow />
                      </a>
                    )}
                    {index === links.length - 1 && <span aria-hidden="true">]</span>}
                  </li>
                ))}
              </HomeLinkList>
            </div>
          </nav>
        ))}
      </div>
    </FadePage>
  );
}
