"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function FadePage({ children }: { children: ReactNode }) {
  const page = useRef<HTMLElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!page.current) return;

    // Observe in reading order across all groups, including partially visible rows.
    const items = page.current.querySelectorAll<HTMLElement>(".fade-group > :not(.fade-group), .site-footer");
    function showAll() {
      items.forEach((item) => {
        item.dataset.fade = "done";
        item.style.removeProperty("--fade-order");
      });
    }
    if (!motion.matches || !window.IntersectionObserver) {
      showAll();
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      let order = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue;
        observer.unobserve(target);
        target.style.setProperty("--fade-order", String(order++));
        target.dataset.fade = "enter";
      }
    });
    items.forEach((item) => observer.observe(item));

    function stop() {
      observer.disconnect();
      showAll();
    }
    motion.addEventListener("change", stop, { once: true });
    return () => {
      motion.removeEventListener("change", stop);
      observer.disconnect();
    };
  }, []);

  return (
    <main className="portfolio interior fade-page" id="top" ref={page}>
      {children}
    </main>
  );
}
