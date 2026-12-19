"use client";

import Image from "next/image";
import { useEffect, useState, type KeyboardEvent } from "react";

import { useReducedMotion } from "./use-reduced-motion";
import styles from "./project-carousel.module.css";

export type ProjectCarouselSlide = {
  alt: string;
  src: string;
};

type ProjectCarouselProps = {
  aspectRatio?: string;
  controls?: boolean;
  intervalMs?: number;
  keyboardNavigation?: boolean;
  label: string;
  slides: readonly ProjectCarouselSlide[];
};

export function ProjectCarousel({
  aspectRatio,
  controls = false,
  intervalMs = 5000,
  keyboardNavigation = false,
  label,
  slides,
}: ProjectCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [focusPaused, setFocusPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState<boolean>();
  const isPaused = controls ? (paused ?? reducedMotion) : focusPaused || reducedMotion;

  function step(direction: number) {
    setPaused(true);
    setActiveIndex((current) => (current + direction + slides.length) % slides.length);
  }

  function navigateSlides(event: KeyboardEvent<HTMLElement>) {
    if (!keyboardNavigation || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || slides.length < 2) return;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home" || event.key === "End") {
      setPaused(true);
      setActiveIndex(event.key === "Home" ? 0 : slides.length - 1);
    } else {
      step(event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1);
    }
  }

  useEffect(() => {
    if (isPaused || slides.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % slides.length);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [intervalMs, isPaused, slides.length]);

  if (slides.length === 0) return null;

  return (
    <section
      aria-label={label}
      aria-roledescription="carousel"
      className={styles.carousel}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocusPaused(false);
        }
      }}
      onFocusCapture={(event) => {
        if (!controls) setFocusPaused(true);
        else if (event.target === event.currentTarget) setPaused(true);
      }}
      onKeyDown={navigateSlides}
      tabIndex={0}
    >
      <div className={styles.viewport} style={aspectRatio ? { aspectRatio } : undefined}>
        {slides.map((slide, index) => (
          <figure
            aria-hidden={index !== activeIndex}
            className={`${styles.slide}${index === activeIndex ? ` ${styles.slideActive}` : ""}`}
            key={slide.src}
          >
            <Image
              alt={index === activeIndex ? slide.alt : ""}
              className={styles.image}
              height={900}
              loading="lazy"
              sizes={controls ? "(max-width: 1024px) 90vw, 920px" : undefined}
              src={slide.src}
              width={1600}
            />
          </figure>
        ))}
      </div>
      {controls && slides.length > 1 && (
        <div className={styles.controls}>
          <button type="button" aria-label="Previous slide" onClick={() => step(-1)}>←</button>
          <span aria-live={isPaused ? "polite" : "off"}>{activeIndex + 1} / {slides.length}</span>
          <button type="button" aria-label="Next slide" onClick={() => step(1)}>→</button>
          <button type="button" onClick={() => setPaused(!isPaused)}>
            {isPaused ? "Play" : "Pause"}
          </button>
        </div>
      )}
    </section>
  );
}
