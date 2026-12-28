"use client";

import { FadeImage } from "./fade-image";
import { useEffect, useState, type KeyboardEvent } from "react";

import { useReducedMotion } from "./use-reduced-motion";
import styles from "./project-carousel.module.css";

export type ProjectCarouselSlide = {
  alt: string;
  src: string;
};

type ProjectCarouselProps = {
  aspectRatio?: string;
  intervalMs?: number;
  keyboardNavigation?: boolean;
  label: string;
  sizes?: string;
  slides: readonly ProjectCarouselSlide[];
};

export function ProjectCarousel({
  aspectRatio,
  intervalMs = 5000,
  keyboardNavigation = false,
  label,
  sizes,
  slides,
}: ProjectCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [focusPaused, setFocusPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const isPaused = focusPaused || reducedMotion;

  function step(direction: number) {
    setActiveIndex((current) => (current + direction + slides.length) % slides.length);
  }

  function navigateSlides(event: KeyboardEvent<HTMLElement>) {
    if (!keyboardNavigation || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || slides.length < 2) return;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (event.key === "Home" || event.key === "End") {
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
      onFocusCapture={() => setFocusPaused(true)}
      onKeyDown={navigateSlides}
      tabIndex={0}
    >
      <div
        aria-live={isPaused ? "polite" : "off"}
        className={styles.viewport}
        style={aspectRatio ? { aspectRatio } : undefined}
      >
        {slides.map((slide, index) => (
          <figure
            aria-hidden={index !== activeIndex}
            className={`${styles.slide}${index === activeIndex ? ` ${styles.slideActive}` : ""}`}
            key={slide.src}
          >
            <FadeImage
              alt={index === activeIndex ? slide.alt : ""}
              className={styles.image}
              height={900}
              loading="lazy"
              sizes={sizes}
              src={slide.src}
              width={1600}
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
