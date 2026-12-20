"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "../page.module.css";

type HomeLinkListProps = {
  children: ReactNode;
  singleLine?: boolean;
};

export function HomeLinkList({ children, singleLine }: HomeLinkListProps) {
  const listRef = useRef<HTMLUListElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!singleLine || !list) return;

    const items = Array.from(list.querySelectorAll<HTMLLIElement>(":scope > li"));
    const more = items.pop();
    if (!more) return;

    const fitLinks = () => {
      // Measure the full list again so links can return when the row grows.
      for (const item of items) item.hidden = false;
      const gap = parseFloat(getComputedStyle(list).columnGap);
      // The last item includes both “more...” and the closing bracket.
      let space = list.getBoundingClientRect().width - more.getBoundingClientRect().width;
      const overflow = items.findIndex((item) => {
        space -= item.getBoundingClientRect().width + gap;
        return space < 0;
      });
      if (overflow !== -1) {
        for (const item of items.slice(overflow)) item.hidden = true;
      }
    };

    list.dataset.fitted = "";
    fitLinks();
    const observer = new ResizeObserver(fitLinks);
    observer.observe(list);
    // The final link stays visible and resizes when the web font loads.
    observer.observe(more);
    return () => {
      observer.disconnect();
      delete list.dataset.fitted;
      for (const item of items) item.hidden = false;
    };
  }, [children, singleLine]);

  return (
    <ul ref={listRef} className={styles.links} data-single-line={singleLine || undefined}>
      {children}
    </ul>
  );
}
