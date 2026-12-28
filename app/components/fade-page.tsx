"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function FadePage({ children }: { children: ReactNode }) {
  const page = useRef<HTMLElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!page.current || !motion.matches || !window.IntersectionObserver) return;

    // CSS handles the first paint, including visits without JavaScript.
    // Only defer elements that started outside the viewport.
    const items = page.current.querySelectorAll<HTMLElement>(".fade-group > :not(.fade-group)");
    const observer = new IntersectionObserver((entries) => {
      let order = 0;
      for (const { target, isIntersecting } of entries) {
        if (!(target instanceof HTMLElement)) continue;
        if (!isIntersecting) {
          target.dataset.fade = "waiting";
          continue;
        }
        observer.unobserve(target);
        if (target.dataset.fade === "waiting") {
          target.style.animationDelay = `${Math.min(order++, 4) * 40}ms`;
          delete target.dataset.fade;
        }
      }
    }, { rootMargin: "-32px 0px" }); // Start just inside the fixed edge gradients.
    items.forEach((item) => observer.observe(item));

    function stop() {
      observer.disconnect();
      items.forEach((item) => {
        delete item.dataset.fade;
        item.style.removeProperty("animation-delay");
      });
    }
    motion.addEventListener("change", stop, { once: true });
    return () => {
      motion.removeEventListener("change", stop);
      stop();
    };
  }, []);

  return (
    <main className="portfolio interior fade-page" id="top" ref={page}>
      {children}
    </main>
  );
}
