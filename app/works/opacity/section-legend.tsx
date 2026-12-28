"use client";

import { useEffect, useState } from "react";
import styles from "./opacity.module.css";

type Heading = { id: string; label: string };

const sections: (Heading & { children?: Heading[] })[] = [
  { id: "overview", label: "Overview" },
  { id: "context", label: "Initial context" },
  { id: "wrap", label: "WMPL Wrap" },
  { id: "pivot", label: "Opacity" },
  { id: "interface", label: "User experience" },
  {
    id: "engineering",
    label: "Open-source solutions",
    children: [
      { id: "display-titles", label: "Display titles" },
      { id: "missing-files", label: "Missing files" },
      { id: "playlist-additions", label: "Playlist additions" },
    ],
  },
  { id: "reflection", label: "Reflections" },
];

const headings = sections.flatMap((section) => [section, ...(section.children ?? [])]);

export function SectionLegend() {
  const [visible, setVisible] = useState<string[]>([]);

  useEffect(() => {
    const nodes = headings.map(({ id }) => document.getElementById(id));
    const article = document.getElementById("case-study-content");
    let frame = 0;

    const update = () => {
      frame = 0;
      // Use heading-to-heading ranges so nested subsections do not keep their
      // parent highlighted throughout the whole engineering section.
      const top = window.innerHeight * 0.08;
      const bottom = window.innerHeight * 0.92;
      const starts = nodes.map((node) => node?.getBoundingClientRect().top ?? Infinity);
      const end = article?.getBoundingClientRect().bottom ?? Infinity;
      const next = headings
        .filter((_, index) => starts[index] < bottom && (starts[index + 1] ?? end) > top)
        .map(({ id }) => id);
      setVisible((previous) =>
        previous.length === next.length && previous.every((id, index) => id === next[index])
          ? previous
          : next
      );
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    if (article) observer.observe(article);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, []);

  function renderLink({ id, label }: Heading) {
    return (
      <a
        href={`#${id}`}
        data-visible={visible.includes(id)}
        aria-current={visible[0] === id ? "location" : undefined}
      >
        {label}
      </a>
    );
  }

  return (
    <aside className={`${styles.legend} fade-item`}>
      <nav aria-label="Case study sections">
        <ul>
          {sections.map((section) => (
            <li key={section.id}>
              {renderLink(section)}
              {section.children && (
                <ul>
                  {section.children.map((child) => (
                    <li key={child.id}>{renderLink(child)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
