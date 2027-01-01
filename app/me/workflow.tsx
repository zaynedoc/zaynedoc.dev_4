import { ExternalArrow } from "../components/external-arrow";
import styles from "../page.module.css";

const tools = [
  ["Next.js", "https://nextjs.org/"],
  ["Astro", "https://astro.build/"],
  ["Zed", "https://zed.dev/"],
  ["Delta", "https://delta.dev/"],
  ["Figma", "https://www.figma.com/"],
  ["Notion", "https://www.notion.com/"],
  ["Vercel", "https://vercel.com/"],
  ["Cloudflare", "https://www.cloudflare.com/"],
  ["Supabase", "https://supabase.com/"],
  ["Windows 11", "https://www.microsoft.com/windows/windows-11"],
  ["Arch (GNOME)", "https://archlinux.org/"],
];

export function Workflow() {
  return (
    <div className="about-copy">
      <p id="workflow-label">Stuff I use in my usual workflow:</p>
      <div className={styles.brackets}>
        <span aria-hidden="true">[</span>
        <ul className={styles.links} aria-labelledby="workflow-label">
          {tools.map(([name, href], index) => (
            <li key={href}>
              <a href={href} rel="noreferrer" target="_blank">
                {name} <ExternalArrow />
              </a>
              {index === tools.length - 1 && <span aria-hidden="true">]</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
