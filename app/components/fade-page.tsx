"use client";

import { useLayoutEffect, useRef, type ComponentPropsWithoutRef } from "react";

export function FadePage({ children, className = "portfolio interior", ...props }: ComponentPropsWithoutRef<"main">) {
  const page = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!page.current) return;

    const items = page.current.querySelectorAll<HTMLElement>(
      ".fade-group > :not(.fade-group, .sr-only), .fade-item, .site-header, .site-footer",
    );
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

    function enter(batch: HTMLElement[]) {
      const hash = window.location.hash.slice(1);
      const origin = batch.findIndex((item) => item instanceof HTMLDetailsElement && item.id === hash);
      batch.forEach((item, index) => {
        // Timeline links reveal both neighbors together, even across section headings.
        const order = origin < 0 ? index : Math.abs(index - origin);
        item.style.setProperty("--fade-order", String(order));
        item.dataset.fade = "enter";
      });
    }

    // Start the whole visible sequence together, before the first observer callback.
    const visible: HTMLElement[] = [];
    const observer = new IntersectionObserver((entries) => {
      const entering: HTMLElement[] = [];
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue;
        observer.unobserve(target);
        entering.push(target);
      }
      enter(entering);
    });
    for (const item of items) {
      const rect = item.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight && rect.height > 0) visible.push(item);
      else observer.observe(item);
    }
    enter(visible);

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
    <main id="top" {...props} className={`${className} fade-page`} ref={page}>
      {children}
    </main>
  );
}
